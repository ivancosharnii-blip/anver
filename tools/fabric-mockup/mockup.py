#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Наложение расцветки ткани на реальное фото товара.

Кадр, форма стопки, складки и тени берутся с настоящей фотографии — меняется
только рисунок ткани. Масштаб рисунка задаётся в сантиметрах, поэтому на всех
расцветках он одинаковый и совпадает с реальной тканью.

Два шага:

  1) один раз готовим маску товара
     python mockup.py mask --base sheet.jpg --out mask.png

  2) прогоняем расцветки (сколько угодно, маска та же)
     python mockup.py render --base sheet.jpg --mask mask.png \
         --patterns patterns --out out --sheet-cm 65 --pattern-cm 100

Маску после шага 1 стоит один раз открыть в любом редакторе и подчистить края:
белое — ткань, чёрное — фон. Дальше она не меняется.
"""

import argparse
import os
import sys
from glob import glob

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

IMAGE_EXT = (".jpg", ".jpeg", ".png", ".webp", ".bmp", ".tif", ".tiff")

# консоль Windows по умолчанию cp866 — без этого русский вывод превращается в кракозябры
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")


# ---------------------------------------------------------------- утилиты

def load_rgb(path):
    return Image.open(path).convert("RGB")


def to_float(img):
    """PIL → numpy float в диапазоне 0..1."""
    return np.asarray(img, dtype=np.float32) / 255.0


def to_image(arr):
    """numpy float 0..1 → PIL."""
    return Image.fromarray(np.clip(arr * 255.0, 0, 255).astype(np.uint8))


def luminance(rgb):
    """Яркость по Rec. 709 — по ней строятся и складки, и карта смещения."""
    return rgb[..., 0] * 0.2126 + rgb[..., 1] * 0.7152 + rgb[..., 2] * 0.0722


def blur(arr2d, radius):
    """Размытие по Гауссу для одноканального массива."""
    if radius <= 0:
        return arr2d
    img = Image.fromarray(np.clip(arr2d * 255.0, 0, 255).astype(np.uint8), mode="L")
    return np.asarray(img.filter(ImageFilter.GaussianBlur(radius)), dtype=np.float32) / 255.0


# ---------------------------------------------------------------- маска

def build_mask(base_img, tolerance, feather):
    """
    Черновая маска товара: фон определяется по цвету рамки кадра.

    Работает, когда товар снят на ровном фоне (как в карточках Anver).
    Результат — стартовая точка, край всё равно стоит подчистить руками.
    """
    w, h = base_img.size
    rgb = to_float(base_img)

    # цвет фона — медиана по рамке шириной 2% кадра
    b = max(2, int(min(w, h) * 0.02))
    border = np.concatenate([
        rgb[:b, :, :].reshape(-1, 3),
        rgb[-b:, :, :].reshape(-1, 3),
        rgb[:, :b, :].reshape(-1, 3),
        rgb[:, -b:, :].reshape(-1, 3),
    ])
    bg = np.median(border, axis=0)

    # расстояние до цвета фона
    dist = np.sqrt(((rgb - bg) ** 2).sum(axis=2))
    fg = (dist > tolerance).astype(np.uint8) * 255

    # закрываем дыры в ткани: расширить, затем сжать обратно
    m = Image.fromarray(fg, mode="L")
    m = m.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5))

    # всё, что связано с рамкой кадра, — это фон, даже если по цвету похоже на ткань
    flood = m.copy()
    ImageDraw.floodfill(flood, (0, 0), 128, thresh=10)
    ImageDraw.floodfill(flood, (w - 1, 0), 128, thresh=10)
    ImageDraw.floodfill(flood, (0, h - 1), 128, thresh=10)
    ImageDraw.floodfill(flood, (w - 1, h - 1), 128, thresh=10)
    arr = np.asarray(flood)
    mask = np.where(arr == 128, 0, 255).astype(np.uint8)

    out = Image.fromarray(mask, mode="L")
    if feather > 0:
        out = out.filter(ImageFilter.GaussianBlur(feather))
    return out


# ---------------------------------------------------------------- рисунок

def tile_pattern(pattern_img, target_px_width, canvas_size, offset):
    """
    Масштабирует рисунок так, чтобы его ширина равнялась target_px_width,
    и замащивает им весь кадр.
    """
    pw, ph = pattern_img.size
    scale = target_px_width / float(pw)
    new_size = (max(1, int(round(pw * scale))), max(1, int(round(ph * scale))))
    tile = pattern_img.resize(new_size, Image.LANCZOS)

    cw, ch = canvas_size
    tw, th = tile.size
    cols = int(np.ceil(cw / tw)) + 2
    rows = int(np.ceil(ch / th)) + 2

    sheet = Image.new("RGB", (cols * tw, rows * th))
    for r in range(rows):
        for c in range(cols):
            sheet.paste(tile, (c * tw, r * th))

    ox = int(offset[0]) % tw
    oy = int(offset[1]) % th
    return sheet.crop((ox, oy, ox + cw, oy + ch))


def displace(rgb, dmap, amount):
    """
    Смещение по карте — аналог Filter → Distort → Displace.
    Значение карты 0.5 = без смещения, 0 и 1 — максимум в обе стороны.
    Интерполяция билинейная, иначе на складках появляется лесенка.
    """
    if amount <= 0:
        return rgb

    h, w = dmap.shape
    shift = (dmap - 0.5) * 2.0 * amount

    ys, xs = np.mgrid[0:h, 0:w].astype(np.float32)
    sx = np.clip(xs + shift, 0, w - 1)
    sy = np.clip(ys + shift, 0, h - 1)

    x0 = np.floor(sx).astype(np.int32)
    y0 = np.floor(sy).astype(np.int32)
    x1 = np.clip(x0 + 1, 0, w - 1)
    y1 = np.clip(y0 + 1, 0, h - 1)
    fx = (sx - x0)[..., None]
    fy = (sy - y0)[..., None]

    top = rgb[y0, x0] * (1 - fx) + rgb[y0, x1] * fx
    bot = rgb[y1, x0] * (1 - fx) + rgb[y1, x1] * fx
    return top * (1 - fy) + bot * fy


# ---------------------------------------------------------------- сборка

def render_one(base_rgb, mask, pattern_img, args):
    h, w = mask.shape
    lum = luminance(base_rgb)

    # ширина товара в кадре — по маске, а не по всему кадру
    cols = np.where(mask.max(axis=0) > 0.5)[0]
    if cols.size == 0:
        raise SystemExit("Маска пустая: ни одного пикселя товара. Проверь mask.png.")
    object_px = float(cols.max() - cols.min() + 1)

    # сколько пикселей в сантиметре — отсюда честный масштаб рисунка
    px_per_cm = object_px / args.sheet_cm
    pattern_px = args.pattern_cm * px_per_cm

    tile = tile_pattern(pattern_img, pattern_px, (w, h), (args.offset_x, args.offset_y))
    pat = to_float(tile)

    # карта складок: сглаженная яркость оригинала
    dmap = blur(lum, args.blur)
    pat = displace(pat, dmap, args.displace)

    # затенение: во сколько раз пиксель темнее «ровно освещённой» ткани.
    # опорное значение берём по перцентилю внутри маски, а не по среднему —
    # среднее утягивают глубокие тени под стопкой.
    inside = lum[mask > 0.5]
    ref = float(np.percentile(inside, args.reference_percentile))
    if ref <= 1e-4:
        ref = 1e-4
    shade = lum / ref
    shade = 1.0 + (shade - 1.0) * args.contrast
    shade = np.clip(shade, args.shade_min, args.shade_max)

    shaded = pat * shade[..., None]

    # фактура переплетения: высокая частота оригинала поверх рисунка
    if args.weave > 0:
        detail = lum - blur(lum, args.weave_radius)
        shaded = shaded + detail[..., None] * args.weave

    shaded = np.clip(shaded, 0.0, 1.0)

    if args.opacity < 1.0:
        shaded = shaded * args.opacity + base_rgb * (1.0 - args.opacity)

    m = mask[..., None]
    return base_rgb * (1.0 - m) + shaded * m


def cmd_render(args):
    base_img = load_rgb(args.base)
    base_rgb = to_float(base_img)

    mask_img = Image.open(args.mask).convert("L")
    if mask_img.size != base_img.size:
        mask_img = mask_img.resize(base_img.size, Image.LANCZOS)
    mask = np.asarray(mask_img, dtype=np.float32) / 255.0

    patterns = []
    if os.path.isdir(args.patterns):
        for name in sorted(os.listdir(args.patterns)):
            if name.lower().endswith(IMAGE_EXT):
                patterns.append(os.path.join(args.patterns, name))
    else:
        patterns = sorted(glob(args.patterns))

    if not patterns:
        raise SystemExit("Не найдено ни одного файла расцветки в %s" % args.patterns)

    os.makedirs(args.out, exist_ok=True)
    base_name = os.path.splitext(os.path.basename(args.base))[0]

    for path in patterns:
        name = os.path.splitext(os.path.basename(path))[0]
        result = render_one(base_rgb, mask, load_rgb(path), args)
        dest = os.path.join(args.out, "%s--%s.jpg" % (base_name, name))
        to_image(result).save(dest, quality=95, subsampling=0)
        print("готово: %s" % dest)


def cmd_mask(args):
    base_img = load_rgb(args.base)
    mask = build_mask(base_img, args.tolerance, args.feather)
    mask.save(args.out)
    covered = np.asarray(mask, dtype=np.float32).mean() / 255.0
    print("маска сохранена: %s (товар занимает %.0f%% кадра)" % (args.out, covered * 100))
    print("открой её и подчисти край: белое — ткань, чёрное — фон")


# ---------------------------------------------------------------- CLI

def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="cmd", required=True)

    m = sub.add_parser("mask", help="черновая маска товара по фону")
    m.add_argument("--base", required=True, help="фото товара")
    m.add_argument("--out", default="mask.png")
    m.add_argument("--tolerance", type=float, default=0.06,
                   help="насколько цвет должен отличаться от фона, чтобы считаться тканью (0..1)")
    m.add_argument("--feather", type=float, default=1.0, help="растушёвка края в пикселях")
    m.set_defaults(func=cmd_mask)

    r = sub.add_parser("render", help="наложить расцветки на фото")
    r.add_argument("--base", required=True, help="фото товара")
    r.add_argument("--mask", required=True, help="маска товара (белое — ткань)")
    r.add_argument("--patterns", required=True, help="папка с расцветками или маска пути")
    r.add_argument("--out", default="out", help="куда складывать результат")

    r.add_argument("--sheet-cm", type=float, required=True,
                   help="реальная ширина товара в кадре, см (замерь линейкой сложенную стопку)")
    r.add_argument("--pattern-cm", type=float, required=True,
                   help="реальная ширина куска ткани на фото расцветки, см")

    r.add_argument("--displace", type=float, default=9.0, help="сила смещения по складкам, px")
    r.add_argument("--blur", type=float, default=4.0, help="размытие карты складок, px")
    r.add_argument("--contrast", type=float, default=1.0, help="сила теней и бликов")
    r.add_argument("--shade-min", type=float, default=0.25)
    r.add_argument("--shade-max", type=float, default=1.6)
    r.add_argument("--reference-percentile", type=float, default=65.0,
                   help="какой перцентиль яркости считать ровно освещённой тканью")
    r.add_argument("--weave", type=float, default=0.35, help="сила фактуры переплетения (0 — выключить)")
    r.add_argument("--weave-radius", type=float, default=1.5)
    r.add_argument("--opacity", type=float, default=1.0, help="прозрачность рисунка поверх оригинала")
    r.add_argument("--offset-x", type=float, default=0.0, help="сдвиг раппорта по горизонтали, px")
    r.add_argument("--offset-y", type=float, default=0.0, help="сдвиг раппорта по вертикали, px")
    r.set_defaults(func=cmd_render)

    args = p.parse_args()
    args.func(args)


if __name__ == "__main__":
    sys.exit(main())
