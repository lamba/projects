#!/usr/bin/env python3
"""
minify-html-v2.py

Author: Puneet Lamba

Purpose
-------
Minify HTML for email **without** breaking Outlook/MSO fallbacks or AJO/templating
directives that are hidden in HTML comments.

What it does
------------
1) Removes ONLY "plain" HTML comments: <!-- ... -->
   - A comment is considered "plain" if it does NOT contain:
       - AJO/templating tokens: '{{', '}}', '{%', '%}'
       - MSO conditional markers (starts with "[if" after the opening <!--)
2) Removes CR/LF line breaks (does not collapse spaces)
3) Leaves everything else untouched:
   - Handlebars comments: {{!-- ... --}}  (not HTML comments, so unaffected)
   - Tag/attribute whitespace
   - CSS/JS as-is (email HTML generally shouldn't have JS anyway)

Why this is safe
----------------
- Many teams hide AJO directives like datasetLookup in HTML comments:
    <!-- {{datasetLookup ...}} -->   or   <!-- {% let ... %} -->
  We whitelist any comment containing '{{' or '{%' (and their closers) to preserve them.
- Outlook/MSO conditional comments:
    <!--[if mso]> ... <![endif]-->
  We preserve **any** HTML comment whose content starts with "[if" (case-insensitive).

Usage
-----
python safe_minify_email_html.py input.html output.html

Exit with non-zero status on I/O errors.

"""

import re
import sys
from pathlib import Path

# Regex to match ANY HTML comment block (non-greedy, across lines)
HTML_COMMENT_RE = re.compile(r"<!--(.*?)-->", re.DOTALL | re.IGNORECASE)

# Tokens that indicate the comment is functional (should be preserved)
# - '{{', '}}' : Handlebars / AJO mustache
# - '{%', '%}' : AJO / templating (your {% let ... %} snippet)
PRESERVE_TOKENS = ("{{", "}}", "{%", "%}")

def should_preserve_comment(comment_body: str) -> bool:
    """
    Return True if the HTML comment body should be preserved.

    We preserve when:
      1) MSO conditional: comment body starts with '[if' (ignoring leading whitespace)
      2) Contains any templating token in PRESERVE_TOKENS
    """
    body_stripped = comment_body.lstrip().lower()

    # 1) Outlook / MSO conditionals
    if body_stripped.startswith("[if"):
        return True
    # (Not strictly required, but harmless to keep [endif] blocks too)
    if body_stripped.startswith("[endif"):
        return True

    # 2) AJO / templating markers inside the comment
    for tok in PRESERVE_TOKENS:
        if tok in comment_body:
            return True

    return False  # Plain, non-functional comment → safe to remove


def strip_plain_html_comments(html: str) -> str:
    """
    Remove only plain HTML comments. Preserve MSO and AJO/templating comments.
    """

    def _replace(match: re.Match) -> str:
        inner = match.group(1)  # content between <!-- and -->
        return match.group(0) if should_preserve_comment(inner) else ""  # keep or drop whole comment

    return HTML_COMMENT_RE.sub(_replace, html)


def safe_minify(html: str) -> str:
    """
    Perform a conservative minification:
      - strip plain HTML comments
      - remove CR/LF (no other whitespace collapsing)
    """
    no_plain_comments = strip_plain_html_comments(html)
    # Remove only newlines; keep spaces as-is to avoid preheader/layout shifts
    return no_plain_comments.replace("\r", "").replace("\n", "")


def main():
    if len(sys.argv) != 3:
        print("Usage: python safe_minify_email_html.py input.html output.html", file=sys.stderr)
        sys.exit(2)

    src_path = Path(sys.argv[1])
    dst_path = Path(sys.argv[2])

    try:
        html = src_path.read_text(encoding="utf-8")
    except Exception as e:
        print(f"ERROR: reading {src_path}: {e}", file=sys.stderr)
        sys.exit(1)

    minified = safe_minify(html)

    try:
        dst_path.write_text(minified, encoding="utf-8")
    except Exception as e:
        print(f"ERROR: writing {dst_path}: {e}", file=sys.stderr)
        sys.exit(1)

    # Handy size log
    src_bytes = len(html.encode("utf-8"))
    out_bytes = len(minified.encode("utf-8"))
    print(f"Original: {src_bytes} bytes")
    print(f"Minified: {out_bytes} bytes")
    print(f"Saved:    {src_bytes - out_bytes} bytes")


if __name__ == "__main__":
    main()
