#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Выравнивание карточек одного типа между расцветками.

Товар на всех фото должен быть одного размера в кадре и стоять на одной линии,
иначе в сетке каталога карточки «прыгают». Скрипт находит товар по контрасту с
белым фоном, масштабирует его до заданной доли ширины кадра и сажает на общую
базовую линию.

    python align.py norm/*.png --out aligned --width 0.72 --baseline 0.88

--width    доля ширины кадра, которую занимает товар
--baseline где стоит низ товара, доля высоты кадра

Прогонять по одному типу товара за раз: все простыни вместе, все наволочки
вместе и так далее. Разные типы имеют разную высоту, общий масштаб им не нужен.
"""

import argparse
import os
import sys
from glob import glob

import numpy as np
from PIL import Image

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")


def object_bbox(img, threshold):
    """Рамка товара: пиксели, заметно отличающиеся от белого фона."""
    a = np.asarray(img.convert("RGB"), dtype=np.float32) / 255.0
    diff = 1.0 - a.min(axis=2)          # насколько пиксель темнее белого
    mask = diff > threshold
    cols = np.where(mask.any(axis=0))[0]
    rows = np.where(mask.any(axis=1))[0]
    if cols.size == 0 or rows.size == 0:
        return None
    return int(cols.min()), int(rows.min()), int(cols.max()) + 1, int(rows.max()) + 1


def align(path, out_dir, width_frac, baseline_frac, threshold):
    img = Image.open(path).convert("RGB")
    W, H = img.size
    box = object_bbox(img, threshold)
    if box is None:
        print("пропуск (товар не найден): %s" % path)
        return
    x0, y0, x1, y1 = box
    ow, oh = x1 - x0, y1 - y0

    scale = (W * width_frac) / float(ow)
    new = img.resize((max(1, int(round(W * scale))), max(1, int(round(H * scale)))), Image.LANCZOS)

    # где оказался товар после масштабирования
    sx0, sy1 = x0 * scale, y1 * scale
    scw = ow * scale

    canvas = Image.new("RGB", (W, H), (255, 255, 255))
    # по горизонтали — по центру кадра, по вертикали — низом на базовую линию
    dx = int(round((W - scw) / 2.0 - sx0))
    dy = int(round(H * baseline_frac - sy1))
    canvas.paste(new, (dx, dy))

    os.makedirs(out_dir, exist_ok=True)
    name = os.path.splitext(os.path.basename(path))[0].replace("-white", "")
    dest = os.path.join(out_dir, "%s-aligned.png" % name)
    canvas.save(dest)
    print("готово: %s (товар был %dx%d, масштаб %.2f)" % (dest, ow, oh, scale))


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("images", nargs="+")
    p.add_argument("--out", default="aligned")
    p.add_argument("--width", type=float, default=0.72, help="доля ширины кадра под товар")
    p.add_argument("--baseline", type=float, default=0.88, help="доля высоты кадра до низа товара")
    p.add_argument("--threshold", type=float, default=0.06, help="порог отличия от белого фона")
    args = p.parse_args()

    files = []
    for item in args.images:
        files.extend(sorted(glob(item)) or ([item] if os.path.isfile(item) else []))
    if not files:
        raise SystemExit("Файлы не найдены: %s" % " ".join(args.images))

    for f in files:
        align(f, args.out, args.width, args.baseline, args.threshold)


if __name__ == "__main__":
    sys.exit(main())
