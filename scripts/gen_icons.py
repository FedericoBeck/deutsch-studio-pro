from pathlib import Path
from PIL import Image, ImageDraw

OUT_DIR = Path('/Users/federico/.gemini/antigravity/scratch/deutsch-studio-pro/icons')
OUT_DIR.mkdir(parents=True, exist_ok=True)

def render_otto_icon(size: int) -> Image.Image:
    scale = 4
    S = size * scale
    img = Image.new('RGBA', (S, S), (29, 78, 137, 255))  # #1d4e89 Prussian blue
    d = ImageDraw.Draw(img)

    # Subtle outer concentric rings for depth
    d.ellipse([S * 0.08, S * 0.08, S * 0.92, S * 0.92], outline=(111, 163, 239, 95), width=max(2, int(S * 0.015)))
    d.ellipse([S * 0.14, S * 0.14, S * 0.86, S * 0.86], fill=(23, 63, 112, 255))

    # Ear tufts
    d.polygon([(S * 0.27, S * 0.36), (S * 0.31, S * 0.17), (S * 0.44, S * 0.29)], fill=(237, 240, 245, 255))
    d.polygon([(S * 0.73, S * 0.36), (S * 0.69, S * 0.17), (S * 0.56, S * 0.29)], fill=(237, 240, 245, 255))
    d.polygon([(S * 0.31, S * 0.34), (S * 0.33, S * 0.22), (S * 0.41, S * 0.30)], fill=(245, 158, 11, 255))
    d.polygon([(S * 0.69, S * 0.34), (S * 0.67, S * 0.22), (S * 0.59, S * 0.30)], fill=(245, 158, 11, 255))

    # Owl body / head
    d.ellipse([S * 0.21, S * 0.25, S * 0.79, S * 0.84], fill=(246, 245, 240, 255), outline=(111, 163, 239, 255), width=max(3, int(S * 0.022)))

    # Soft wings on sides
    d.arc([S * 0.16, S * 0.46, S * 0.38, S * 0.78], start=100, end=250, fill=(29, 78, 137, 255), width=max(3, int(S * 0.025)))
    d.arc([S * 0.62, S * 0.46, S * 0.84, S * 0.78], start=290, end=80, fill=(29, 78, 137, 255), width=max(3, int(S * 0.025)))

    # Cream belly patch
    d.ellipse([S * 0.32, S * 0.57, S * 0.68, S * 0.81], fill=(255, 255, 255, 255))

    # Large expressive owl eyes
    d.ellipse([S * 0.29, S * 0.36, S * 0.49, S * 0.56], fill=(255, 255, 255, 255), outline=(29, 78, 137, 255), width=max(3, int(S * 0.018)))
    d.ellipse([S * 0.51, S * 0.36, S * 0.71, S * 0.56], fill=(255, 255, 255, 255), outline=(29, 78, 137, 255), width=max(3, int(S * 0.018)))

    # Pupils + specular highlights
    d.ellipse([S * 0.355, S * 0.415, S * 0.445, S * 0.505], fill=(27, 34, 44, 255))
    d.ellipse([S * 0.555, S * 0.415, S * 0.645, S * 0.505], fill=(27, 34, 44, 255))
    d.ellipse([S * 0.395, S * 0.425, S * 0.425, S * 0.455], fill=(255, 255, 255, 255))
    d.ellipse([S * 0.595, S * 0.425, S * 0.625, S * 0.455], fill=(255, 255, 255, 255))

    # Amber beak
    d.polygon([(S * 0.50, S * 0.49), (S * 0.44, S * 0.57), (S * 0.56, S * 0.57)], fill=(217, 119, 6, 255))

    # Feet accents
    foot_w = max(3, int(S * 0.025))
    d.line([(S * 0.41, S * 0.83), (S * 0.38, S * 0.88)], fill=(245, 158, 11, 255), width=foot_w)
    d.line([(S * 0.44, S * 0.83), (S * 0.44, S * 0.885)], fill=(245, 158, 11, 255), width=foot_w)
    d.line([(S * 0.56, S * 0.83), (S * 0.56, S * 0.885)], fill=(245, 158, 11, 255), width=foot_w)
    d.line([(S * 0.59, S * 0.83), (S * 0.62, S * 0.88)], fill=(245, 158, 11, 255), width=foot_w)

    return img.resize((size, size), Image.Resampling.LANCZOS).convert('RGB')

for name, sz in [('icon-512.png', 512), ('icon-192.png', 192), ('apple-touch-icon.png', 180)]:
    out = OUT_DIR / name
    render_otto_icon(sz).save(out, 'PNG', optimize=True)
    print(f"Saved {out} ({out.stat().st_size} bytes)")
