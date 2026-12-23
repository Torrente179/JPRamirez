"""Build the project images that come from other repos' own preview pages.

Turns raw browser captures into the web sizes in public/images/projects/:
1800x1125 screens, phone screens set side by side on a dark field, and the
Efe1:6 covers and open week used by the cover maker. Run ambient.py after it to
refresh the lights.

Run: python3 scripts/project-screens.py <captures-dir> <repo-root>
Captures are never from real accounts: the assistant runs on an invented
conversation, Budget & Expense on its design fixtures, Efe1:6 on a demo name.
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw

captures = Path(sys.argv[1])
site = Path(sys.argv[2])
projects = site / "public/images/projects"
covers = projects / "efe16-covers"
covers.mkdir(parents=True, exist_ok=True)

SCREEN = (1800, 1125)
FIELD = (10, 8, 7)
COVER_WIDTH = 900
PAGE_WIDTH = 760


def load(name: str) -> Image.Image:
    return Image.open(captures / name).convert("RGB")


def screen(name: str, out: str, quality: int = 86) -> Image.Image:
    img = load(name).resize(SCREEN, Image.LANCZOS)
    img.save(projects / out, "JPEG", quality=quality, progressive=True, optimize=True)
    return img


def phones(names: list[str], out: str) -> None:
    """Phone captures (780x1688) next to each other, rounded, on the page field."""
    height = 982
    gap = 66
    shots = []
    for name in names:
        img = load(name)
        width = round(img.width * height / img.height)
        shots.append(img.resize((width, height), Image.LANCZOS))
    total = sum(s.width for s in shots) + gap * (len(shots) - 1)
    sheet = Image.new("RGB", SCREEN, FIELD)
    x = (SCREEN[0] - total) // 2
    y = (SCREEN[1] - height) // 2
    for shot in shots:
        mask = Image.new("L", (shot.width * 2, height * 2), 0)
        ImageDraw.Draw(mask).rounded_rectangle(
            (0, 0, shot.width * 2 - 1, height * 2 - 1), 88, fill=255
        )
        mask = mask.resize(shot.size, Image.LANCZOS)
        rim = Image.new("RGB", (shot.width + 4, height + 4), (58, 54, 50))
        rim_mask = mask.resize(rim.size, Image.LANCZOS)
        sheet.paste(rim, (x - 2, y - 2), rim_mask)
        sheet.paste(shot, (x, y), mask)
        x += shot.width + gap
    sheet.save(projects / out, "JPEG", quality=86, progressive=True, optimize=True)


# Adam Block Studios assistant
screen("abs-d-home.png", "abs-home.jpg", 88)
screen("abs-d-chat.png", "abs-chat.jpg", 88)
phones(["abs-m-home.png", "abs-m-chat.png"], "abs-phone.jpg")

# Efe1:6
screen("efe-demos.png", "efe16-finished.jpg")
screen("efe-mesa.png", "efe16-workbench.jpg")
screen("efe-paginas.png", "efe16-pages.jpg")
screen("v3d.png", "efe16-3d.jpg")
for name in ("horizonte", "cumbre", "olivo", "roseton"):
    # the capture has the app's rounded corners; the page rounds them itself
    img = load(f"{name}-blank.png")
    inset = 6
    img = img.crop((inset, inset, img.width - inset, img.height - inset))
    img = img.resize((COVER_WIDTH, round(COVER_WIDTH * img.height / img.width)), Image.LANCZOS)
    img.save(covers / f"{name}.webp", "WEBP", quality=88, method=6)

# The open week, one page per file. The editor's zoom controls sit on the two
# outer bottom corners of the capture, so those are filled with the paper colour.
spread = load("spread.png")
draw = ImageDraw.Draw(spread)
draw.rectangle((78, 1282, 100, 1320), fill=spread.getpixel((400, 1270)))
draw.rectangle((1600, 1282, 1782, 1320), fill=spread.getpixel((1500, 1270)))
for name, box in (("left", (82, 115, 930, 1316)), ("right", (930, 115, 1778, 1316))):
    page = spread.crop(box)
    page = page.resize((PAGE_WIDTH, round(PAGE_WIDTH * page.height / page.width)), Image.LANCZOS)
    page.save(covers / f"page-{name}.webp", "WEBP", quality=86, method=6)

# Budget & Expense
screen("be-d-home.png", "budget-home.jpg")
screen("be-d-budget.png", "budget-envelopes.jpg")
screen("be-d-insights.png", "budget-insights.jpg")
screen("be-d-wealth.png", "budget-wealth.jpg")
phones(["be-m-home.png", "be-m-budget.png", "be-m-insights.png"], "budget-phone.jpg")
