#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Финальная сборка карточки: чистый фон, единый масштаб, одинаковая тень.

Делает три вещи, из-за которых карточки в каталоге выглядят разнородно:

  1. вычищает фон — всё, что не сам товар, заливается одним цветом
     (снимает бледные призраки от генерации);
  2. масштабирует товар до заданной доли ширины кадра и сажает низ
     на общую базовую линию;
  3. рисует одинаковую мягкую тень под товаром.

    python finish.py aligned/*.png --out final --width 78 --baseline 90

--width     доля ширины кадра под товар, в процентах
--baseline  где низ товара, в процентах высоты кадра
--bg        цвет фона, hex (по умолчанию #F0F0F0 — как в старом каталоге)
--shadow    сила тени, 0 — без тени

Прогонять по одному типу товара за раз: у простыни и комплекта разные цифры.
"""

import argparse
import os
import sys
from glob import glob

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")


def hex_rgb(value):
    v = value.lstrip("#")
    return tuple(int(v[i:i + 2], 16) for i in (0, 2, 4))


def object_mask(img, tolerance):
    """
    Маска товара по насыщенности цвета.

    Фон в студийном кадре нейтрально-серый: R≈G≈B, насыщенность около нуля.
    Печатная ткань цветная — зелень, охра, беж. Поэтому товар отделяется от фона
    надёжнее по насыщенности, чем по яркости: яркость подводит, когда белая ткань
    светлее серого фона, а виньетка по углам даёт ложную «тень».

    Дальше: закрыть дыры (белые лепестки внутри рисунка), выбросить всё, что
    связано с рамкой кадра, и оставить самый большой связный кусок — сам товар.
    Бледные пятна-призраки от генерации так отсекаются целиком.
    """
    a = np.asarray(img.convert("RGB"), dtype=np.float32) / 255.0
    h, w = a.shape[:2]
    sat = a.max(axis=2) - a.min(axis=2)

    # второй признак — мелкая деталь: у ткани есть рисунок и складки, у фона нет.
    # Нужен для бледных расцветок, где одной насыщенности не хватает.
    lum = a.mean(axis=2)
    blurred = np.asarray(
        Image.fromarray((lum * 255).astype(np.uint8), mode="L").filter(ImageFilter.GaussianBlur(10)),
        dtype=np.float32,
    ) / 255.0
    detail = np.abs(lum - blurred)

    # Порог детали подбирается по самому кадру: у одних исходников фон гладкий,
    # у других шумит на уровне 0.014, и фиксированное число тянет в маску куски
    # подложки — они потом торчат серыми ступеньками по краю силуэта.
    b = max(4, int(min(w, h) * 0.01))
    edge = np.concatenate([
        detail[:b].ravel(), detail[-b:].ravel(),
        detail[:, :b].ravel(), detail[:, -b:].ravel(),
    ])
    detail_thr = max(0.012, float(np.percentile(edge, 99)) * 1.8)

    raw = ((sat > tolerance) | (detail > detail_thr)).astype(np.uint8) * 255

    m = Image.fromarray(raw, mode="L")
    m = m.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(9))

    # дыры внутри товара: заливаем фон от рамки, всё незалитое — товар
    holes = m.copy()
    for pt in ((0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)):
        ImageDraw.floodfill(holes, pt, 128, thresh=10)
    filled = np.where(np.asarray(holes) == 128, 0, 255).astype(np.uint8)

    # самый большой связный кусок: заливка из середины самой «широкой» строки
    counts = (filled > 0).sum(axis=1)
    if counts.max() == 0:
        return np.zeros((h, w), dtype=np.float32)
    y = int(counts.argmax())
    xs = np.where(filled[y] > 0)[0]
    seed = (int(np.median(xs)), y)

    # .copy() обязателен: изображение из numpy-массива делит с ним буфер и
    # floodfill в него молча не пишет
    blob = Image.fromarray(filled, mode="L").copy()
    ImageDraw.floodfill(blob, seed, 200, thresh=10)
    solid = Image.fromarray(((np.asarray(blob) == 200) * 255).astype(np.uint8), mode="L")

    # Смыкание: расширить и сжать обратно. Заглаживает рваный край там, где белая
    # ткань лежит на светлом фоне и маска местами не срабатывает. Заливкой строк и
    # столбцов это делать нельзя — единственный случайный пиксель сбоку вытягивает
    # силуэт в прямоугольную ступеньку.
    for _ in range(4):
        solid = solid.filter(ImageFilter.MaxFilter(9))
    for _ in range(4):
        solid = solid.filter(ImageFilter.MinFilter(9))

    return (np.asarray(solid) > 127).astype(np.float32)


def finish(path, out_dir, width_pct, baseline_pct, bg_hex, shadow, tolerance, area_pct=None, max_width_pct=88.0, height_pct=None):
    img = Image.open(path).convert("RGB")
    W, H = img.size
    mask = object_mask(img, tolerance)

    cols = np.where(mask.max(axis=0) > 0.5)[0]
    rows = np.where(mask.max(axis=1) > 0.5)[0]
    if cols.size == 0:
        print("пропуск (товар не найден): %s" % path)
        return
    x0, x1 = int(cols.min()), int(cols.max()) + 1
    y0, y1 = int(rows.min()), int(rows.max()) + 1

    # вырезаем товар вместе с альфой, чтобы фон под ним не тащился
    cut = img.crop((x0, y0, x1, y1))
    alpha = Image.fromarray((mask[y0:y1, x0:x1] * 255).astype(np.uint8), mode="L")
    # сжать силуэт на пару пикселей — иначе по краю тащится кайма старого фона
    alpha = alpha.filter(ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(1.6))
    cut.putalpha(alpha)

    if height_pct:
        # Выравнивание по высоте силуэта. Именно высоту глаз читает как «размер»:
        # четырёхъярусный комплект при той же ширине выглядит заметно крупнее
        # трёхъярусного. Ширина при этом ограничена потолком, чтобы товар не упёрся
        # в края кадра.
        scale = (H * height_pct / 100.0) / float(y1 - y0)
        max_scale = (W * max_width_pct / 100.0) / float(x1 - x0)
        scale = min(scale, max_scale)
    elif area_pct:
        # Выравнивание по площади силуэта, а не по ширине. Ширина обманывает:
        # четырёхъярусный комплект и трёхъярусный при одной ширине занимают разную
        # долю кадра, и высокий читается заметно крупнее соседнего.
        cur = 100.0 * float(mask.sum()) / (W * H)
        scale = (area_pct / cur) ** 0.5 if cur > 0 else 1.0
        max_scale = (W * max_width_pct / 100.0) / float(x1 - x0)
        scale = min(scale, max_scale)
    else:
        scale = (W * width_pct / 100.0) / float(x1 - x0)
    nw, nh = max(1, int(round((x1 - x0) * scale))), max(1, int(round((y1 - y0) * scale)))
    cut = cut.resize((nw, nh), Image.LANCZOS)

    canvas = Image.new("RGB", (W, H), hex_rgb(bg_hex))
    px = (W - nw) // 2
    py = int(round(H * baseline_pct / 100.0)) - nh

    if shadow > 0:
        sh = Image.new("L", (W, H), 0)
        d = ImageDraw.Draw(sh)
        cy = py + nh
        rx, ry = int(nw * 0.46), max(6, int(H * 0.016))
        d.ellipse([W // 2 - rx, cy - ry, W // 2 + rx, cy + ry], fill=int(255 * shadow))
        sh = sh.filter(ImageFilter.GaussianBlur(H * 0.018))
        dark = Image.new("RGB", (W, H), (120, 120, 120))
        canvas = Image.composite(dark, canvas, sh)

    canvas.paste(cut, (px, py), cut)

    os.makedirs(out_dir, exist_ok=True)
    name = os.path.splitext(os.path.basename(path))[0].split("-")[0]
    dest = os.path.join(out_dir, "%s.png" % name)
    canvas.save(dest)
    print("готово: %s (было %dx%d, масштаб %.2f)" % (dest, x1 - x0, y1 - y0, scale))


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("images", nargs="+")
    p.add_argument("--out", default="final")
    p.add_argument("--width", type=float, default=80.0, help="доля ширины кадра под товар, %%")
    p.add_argument("--height", type=float, default=None, help="доля высоты кадра под товар, %% — самый надёжный признак «одного размера»")
    p.add_argument("--area", type=float, default=None, help="доля площади кадра под товар, %% — приоритетнее ширины")
    p.add_argument("--max-width", dest="max_width", type=float, default=88.0, help="потолок ширины при выравнивании по площади, %%")
    p.add_argument("--baseline", type=float, default=90.0, help="низ товара, %% высоты кадра")
    p.add_argument("--bg", default="#F0F0F0")
    p.add_argument("--shadow", type=float, default=0.22, help="сила тени, 0 — выключить")
    p.add_argument("--tolerance", type=float, default=0.03)
    args = p.parse_args()

    files = []
    for item in args.images:
        files.extend(sorted(glob(item)) or ([item] if os.path.isfile(item) else []))
    if not files:
        raise SystemExit("Файлы не найдены")
    for f in files:
        finish(f, args.out, args.width, args.baseline, args.bg, args.shadow, args.tolerance, args.area, args.max_width, args.height)


if __name__ == "__main__":
    sys.exit(main())
