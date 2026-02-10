import re

text = """Citations:
[1] https://learn.microsoft.com/en-us/cpp/windows/creating-an-icon-or-other-image-image-editor-for-icons?view=msvc-170
[2] https://adobe.design/stories/leading-design/how-to-design-effective-icons-part-2
[3] https://www.reddit.com/r/graphic_design/comments/14gz6w8/how_to_create_an_image_that_will_appear_on_a_huge/
[4] https://www.canva.com/create/icons/
[5] https://graphicdesign.stackexchange.com/questions/7526/best-workflow-for-icon-design-start-big-or-start-small
[6] https://graphicdesign.stackexchange.com/questions/17257/creating-an-ico-file-with-multiple-sizes-web-application
[7] https://redketchup.io/icon-converter
[8] https://www.photoshopgurus.com/forum/threads/making-an-icon.797/

Answer from Perplexity: pplx.ai/share"""

cleaned = re.sub(
    r'Citations:\n',
    '',
    text
)

print("part 1:\n"+cleaned)

# Explanation
# escaped [
# 1 or more digits
# escaped ]
# 1 or more spaces
# literal https
# 0 or more non-line-feed chars
# optional line-feed at the end

cleaned = re.sub(
    r'\[\d+\]\s+https[^\r\n]*\n?',
    '',
    text
)

print("part 2:\n"+cleaned)

cleaned = re.sub(
    r'Answer from Perplexity:.*',
    '',
    text
)

print("part 3:\n"+cleaned)

cleaned = re.sub(
    r'Citations:\n\[\d+\]\s+https[^\r\n]*\n?Answer from Perplexity:.*',
    '',
    text
)

print("all:\n"+cleaned)

