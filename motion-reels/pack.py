"""Pack a PNG sequence into one horizontal WebP sprite strip: pack.py <frames-dir> <out.webp> <size>"""
import sys, glob
from PIL import Image
src, out, size = sys.argv[1], sys.argv[2], int(sys.argv[3])
frames = sorted(glob.glob(f"{src}/*.png"))
strip = Image.new("RGBA", (size * len(frames), size))
for i, f in enumerate(frames):
    strip.paste(Image.open(f).convert("RGBA").resize((size, size), Image.LANCZOS), (i * size, 0))
strip.save(out, quality=82, alpha_quality=90, method=6)
print(out, len(frames), "frames")
