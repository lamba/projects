import re, pathlib

src = pathlib.Path("index.html").read_text(encoding="utf-8")
# Remove only plain HTML comments; keep MSO + AJO comment-directives
pattern = re.compile(r'<!--(?!\[if|\s*{{).*?-->', flags=re.IGNORECASE | re.DOTALL)
safe = re.sub(pattern, '', src)
safe = safe.replace('\r','').replace('\n','')  # strip newlines only
pathlib.Path("index.safe-min.html").write_text(safe, encoding="utf-8")
