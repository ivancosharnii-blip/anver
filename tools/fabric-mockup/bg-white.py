#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Серый фон → белый, тень под товаром сохраняется.

Просто осветлить всю картинку нельзя: ткань белая, она выгорит. Скрипт находит
товар по яркости, а всё остальное пересчитывает так, чтобы ровный фон стал ровно
белым, а тень осталась мягкой серой на белом.

    python bg-white.py sheet.png
    python bg-white.py in/*.png --out out

Если по краю товара остался серый ореол — подними --edge.
Если фон местами не добелился — подними --tolerance.
"""

import argparse
import os
import sys
from glob import glob

import numpy as np
from PIL import Image, ImageFilter

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")


def luminance(rgb):
    return rgb[..., 0] * 0.2126 + rgb[..., 1] * 0.7152 + rgb[..., 2] * 0.0722


def whiten(path, out_dir, tolerance, edge, keep_shadow):
    img = Image.open(path).convert("RGB")
    rgb = np.asarray(img, dtype=np.float32) / 255.0
    lum = luminance(rgb)
    h, w = lum.shape

    # цвет фона — медиана по рамке кадра
    b = max(2, int(min(w, h) * 0.02))
    border = np.concatenate([
        rgb[:b, :, :].reshape(-1, 3),
        rgb[-b:, :, :].reshape(-1, 3),
        rgb[:, :b, :].reshape(-1, 3),
        rgb[:, -b:, :].reshape(-1, 3),
    ])
    bg = np.median(border, axis=0)
    bg_lum = float(luminance(bg[None, None, :])[0, 0])

    if bg_lum >= 0.985:
        print("пропуск (фон уже белый): %s" % path)
        return

    # товар — то, что заметно светлее фона; тень темнее фона и в товар не попадает
    obj = (lum > bg_lum + tolerance).astype(np.float32)
    obj_img = Image.fromarray((obj * 255).astype(np.uint8), mode="L")
    obj_img = obj_img.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))
    if edge > 0:
        obj_img = obj_img.filter(ImageFilter.GaussianBlur(edge))
    obj = np.asarray(obj_img, dtype=np.float32) / 255.0

    # фон растягиваем так, чтобы его собственная яркость стала ровно белой
    gain = 1.0 / max(bg_lum, 1e-4)
    lifted = np.clip(rgb * gain, 0.0, 1.0)

    if not keep_shadow:
        lifted = np.ones_like(rgb)

    m = obj[..., None]
    out = rgb * m + lifted * (1.0 - m)

    os.makedirs(out_dir, exist_ok=True)
    name = os.path.splitext(os.path.basename(path))[0]
    dest = os.path.join(out_dir, "%s-white.png" % name)
    Image.fromarray(np.clip(out * 255, 0, 255).astype(np.uint8)).save(dest)
    print("готово: %s (фон был %.2f)" % (dest, bg_lum))


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("images", nargs="+", help="файлы или маска пути")
    p.add_argument("--out", default="white", help="куда складывать результат")
    p.add_argument("--tolerance", type=float, default=0.05,
                   help="насколько товар светлее фона, чтобы его отличить (0..1)")
    p.add_argument("--edge", type=float, default=1.0, help="растушёвка края товара, px")
    p.add_argument("--no-shadow", action="store_true", help="убрать тень совсем, залить чистым белым")
    args = p.parse_args()

    files = []
    for item in args.images:
        if os.path.isdir(item):
            files.extend(sorted(glob(os.path.join(item, "*"))))
        else:
            files.extend(sorted(glob(item)) or [item])

    for f in files:
        if os.path.isfile(f):
            whiten(f, args.out, args.tolerance, args.edge, not args.no_shadow)


if __name__ == "__main__":
    sys.exit(main())
