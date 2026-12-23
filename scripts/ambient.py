"""Build the ambient lights: ~40px pre-blurred pictures that <Ambient> scales up.

Each light comes from one of JP's photos or from a project's own screen, and is
graded so text can sit on top of it. Colour is pushed a little so the light
isn't grey, the warm photos are graded towards the evening light of the home
hero (WARM_RAMP), and brightness is capped (MAX_LUMINANCE) so a pale sky or a
white logo can't wash out a page title.

hero.webp is made by process-images.py and is left alone. The lights in
CAP_ONLY have no source in this repo; they are capped in place, which changes
nothing the second time.

Run: python3 scripts/ambient.py   (from the repo root)
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

PUBLIC = Path("public/images")
OUT = PUBLIC / "ambient"

# Relative luminance. At the 0.5 opacity the pages use, this keeps secondary
# text above 4.5:1 on the brightest part of the light.
MAX_LUMINANCE = 0.16

# Cool to warm, in sRGB: night blue, plum, ember, amber.
WARM_RAMP = [(26, 24, 46), (104, 40, 66), (196, 66, 50), (232, 112, 52)]

FULL = (0, 0, 1, 1)
# name: (source, crop as fractions left/top/right/bottom, colour boost)
PHOTOS = {
    "clouds": ("about/clouds.jpg", FULL, 3.2),
    "motorcycle": ("about/motorcycle.jpg", FULL, 2.6),
    "hilltop": ("about/hilltop.jpg", FULL, 1.1),
    "budget": ("projects/budget-home.jpg", (0.12, 0, 0.75, 0.5), 1.1),
    "abs": ("projects/abs-home.jpg", (0.2, 0, 0.8, 0.75), 1.8),
}
# name: (source, crop, what the ramp follows)
WARM = {
    "sunset": ("about/sunset.jpg", (0, 0.05, 1, 0.8), "warmth"),
    "dusk": ("about/sunset.jpg", (0, 0.0, 1, 0.42), "warmth"),
    "stone": ("about/pantheon.jpg", (0, 0.1, 1, 0.75), "warmth"),
    "efe16": ("projects/efe16-covers/horizonte.webp", (0, 0.05, 1, 0.75), "brightness"),
}
CAP_ONLY = ("qbank", "giseugc", "jptracker")


def to_linear(srgb: np.ndarray) -> np.ndarray:
    return np.where(srgb <= 0.04045, srgb / 12.92, ((srgb + 0.055) / 1.055) ** 2.4)


def to_srgb(linear: np.ndarray) -> np.ndarray:
    return np.where(linear <= 0.0031308, linear * 12.92, 1.055 * linear ** (1 / 2.4) - 0.055)


def luminance(linear: np.ndarray) -> np.ndarray:
    return (linear @ np.array([0.2126, 0.7152, 0.0722]))[..., None]


def blurred(source: str, crop: tuple[float, float, float, float]) -> np.ndarray:
    img = Image.open(PUBLIC / source).convert("RGB")
    left, top, right, bottom = crop
    img = img.crop(
        (int(left * img.width), int(top * img.height), int(right * img.width), int(bottom * img.height))
    )
    img = img.resize((160, max(60, round(160 * img.height / img.width))), Image.LANCZOS)
    img = img.filter(ImageFilter.GaussianBlur(14))
    img.thumbnail((40, 40), Image.LANCZOS)
    return np.asarray(img).astype(np.float64) / 255


def boost_colour(srgb: np.ndarray, amount: float) -> np.ndarray:
    linear = to_linear(srgb)
    grey = luminance(linear)
    return to_srgb(np.clip(grey + (linear - grey) * amount, 0, 1))


def warm(srgb: np.ndarray, follow: str) -> np.ndarray:
    """Place each pixel on WARM_RAMP by how warm (or how bright) the photo is there."""
    value = srgb[..., 0] - srgb[..., 2] if follow == "warmth" else srgb.mean(axis=2)
    low, high = np.percentile(value, [3, 97])
    place = np.clip((value - low) / max(high - low, 1e-4), 0, 1) * (len(WARM_RAMP) - 1)
    ramp = np.array(WARM_RAMP) / 255
    return np.stack([np.interp(place, range(len(ramp)), ramp[:, c]) for c in range(3)], axis=2)


def cap(srgb: np.ndarray) -> Image.Image:
    linear = to_linear(srgb)
    now = np.maximum(luminance(linear), 1e-6)
    linear = linear * np.minimum(1, MAX_LUMINANCE / now)
    return Image.fromarray((to_srgb(linear) * 255).round().astype(np.uint8))


def save(name: str, srgb: np.ndarray) -> None:
    cap(srgb).save(OUT / f"{name}.webp", "WEBP", quality=90)


for name, (source, crop, amount) in PHOTOS.items():
    save(name, boost_colour(blurred(source, crop), amount))
for name, (source, crop, follow) in WARM.items():
    save(name, warm(blurred(source, crop), follow))
for name in CAP_ONLY:
    current = np.asarray(Image.open(OUT / f"{name}.webp").convert("RGB")).astype(np.float64) / 255
    if luminance(to_linear(current)).max() > MAX_LUMINANCE * 1.03:
        save(name, current)
