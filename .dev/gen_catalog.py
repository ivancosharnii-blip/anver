# Собирает design/catalog.html из данных каталога (.playwright-mcp/catalog.json) и общей шапки/подвала home.html.
import json, sys, html
sys.stdout.reconfigure(encoding="utf-8")
ROOT = sys.argv[1]
B = "https://zlnwlaubmcmhbwqkchzq.supabase.co/storage/v1/object/public/anver-images/"
d = json.load(open(ROOT + "/.playwright-mcp/catalog.json", encoding="utf-8"))
home = open(ROOT + "/design/home.html", encoding="utf-8").read()
hdr = home[home.index('<header class="hdr">'):home.index("</header>") + 9]
foot = home[home.index('<footer class="foot">'):home.index("</footer>") + 9]
consult = home[home.index('<section class="sec" id="contacts"'):home.index("</main>")]
COL = {}
for line in open(ROOT + "/anver-react/lib/colors.ts", encoding="utf-8"):
    line = line.strip()
    if line.startswith('"') and '": "#' in line:
        k, v = line.split('": "')
        COL[k.strip('"')] = v.split('"')[0]

def img(x):
    u = x.get("img") if isinstance(x, dict) else x
    return u if u.startswith("http") else B + u

def colors(p):
    g = p["gallery"]; cs = p["json_options"][0]["values"]; per = len(g) // len(cs)
    return [(c, g[i * per:(i + 1) * per]) for i, c in enumerate(cs)]

SAT = 377460312512; RAN = 387894771902
sat_set = [p for p in d if p["storepart"] == SAT and p["title"] == "Комплект постельного белья"][0]
piping = [p for p in d if p["storepart"] == SAT and p["title"] == "Комплект с кантом"][0]
ran_set = [p for p in d if p["storepart"] == RAN and p["title"].startswith("Комплект")][0]
sat_counts = {t: len([p for p in d if p["storepart"] == SAT and p["title"].startswith(t)]) for t in ("Комплект", "Пододеяльник", "Простынь", "Наволочки")}

cards = []
# Новинка с кантом первой
for c, g in colors(piping):
    cards.append((f"Комплект с кантом, {c}", piping["price"], piping.get("priceold"), img(g[0]), img(g[1]), c, True))
# Порядок фото в галерее: 0 стопка, 1 спальня, 2 рука на постели; у Powder иначе (5 спальня, 1 стопка)
PICK = {"Powder": (5, 1)}
for c, g in colors(sat_set):
    a, b = PICK.get(c, (1, 0))
    cards.append((f"Комплект, {c}", sat_set["price"], sat_set.get("priceold"), img(g[a]), img(g[b]), c, False))

def card(name, price, old, a, b, c, new):
    oldh = f"<s>{old} лей</s>" if old else ""
    badge = '<span class="badge">Новинка</span>' if new else ""
    return f'''      <a class="ccard" href="product.html">
        <img src="{a}" alt="{html.escape(name)}, в спальне" loading="lazy">
        <img class="alt" src="{b}" alt="" loading="lazy">
        {badge}<button class="add" type="button" aria-label="В корзину"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8h12l-1 12H7z"/><path d="M9 8a3 3 0 0 1 6 0"/></svg></button>
        <span class="info"><span class="name">{html.escape(name)}</span><span class="price">от {price} лей {oldh}</span></span>
      </a>
'''

grid = "".join(card(*x) for x in cards[:8])
grid += '''      <div class="size-tile">
        <div>
          <h3>Какой размер взять?</h3>
          <p>Сверьте пододеяльник с размером вашего одеяла, а простынь с матрасом. Нужен свой размер, сошьём на заказ.</p>
          <a class="btn-link btn" href="home.html#sizes">Вся таблица размеров</a>
        </div>
        <table>
          <tr><th></th><th>Пододеяльник</th><th>Простынь</th></tr>
          <tr><td>Полуторный</td><td>150×225</td><td>150×240</td></tr>
          <tr><td>Двуспальный</td><td>180×225</td><td>200×240</td></tr>
          <tr><td>Евро</td><td>200×225</td><td>260×240</td></tr>
        </table>
      </div>
'''
grid += "".join(card(*x) for x in cards[8:])

sw = "".join(f'<button type="button" class="sw" aria-label="{c}" title="{c}" style="--c:{COL.get(c, "#ccc")}"></button>' for c, _ in colors(sat_set))
sat_close = "../content/photos/7845.webp"
ran_close = img(dict(colors(ran_set))["Olive"][1])

page = f'''<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Anver, каталог Сатин, редизайн, черновик, 1440</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600&family=Onest:wght@400;500;600&display=swap&subset=cyrillic,latin-ext" rel="stylesheet">
<link rel="stylesheet" href="base.css">
<style>
  /* Шапка категории */
  .crumbs{{display:flex;gap:10px;font-size:15px;color:var(--soft);padding:20px 0 0}}
  .crumbs a:hover{{color:var(--accent)}}
  .cat-head{{display:grid;grid-template-columns:5fr 7fr;gap:56px;align-items:stretch;padding:24px 0 56px}}
  .cat-head h1{{font-size:clamp(48px,5vw,72px);line-height:1;letter-spacing:-.025em}}
  .cat-lead{{margin-top:20px;font-size:19px;color:var(--muted);max-width:36ch}}
  .cat-facts{{margin-top:32px;list-style:none;display:grid;gap:14px;font-size:16px}}
  .cat-facts li{{display:flex;gap:12px;align-items:start}}
  .cat-facts svg{{flex:none;width:22px;height:22px;color:var(--accent);margin-top:1px}}
  .cat-photo{{border-radius:24px;overflow:hidden;min-height:440px;position:relative}}
  .cat-photo img{{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 60%}}
  .other{{margin-top:32px;font-size:16px;color:var(--soft)}}
  .other a{{color:var(--accent);font-weight:500;text-decoration:underline;text-underline-offset:4px}}
  .other a:hover{{color:var(--accent-dark)}}
  .cat-txt{{display:flex;flex-direction:column;justify-content:center}}

  /* Панель */
  .bar{{position:sticky;top:76px;z-index:5;background:rgba(251,251,249,.94);backdrop-filter:blur(12px);padding:14px 0}}
  .bar .wrap{{display:flex;align-items:center;gap:24px;flex-wrap:wrap}}
  .chips{{display:flex;gap:8px;flex-wrap:wrap}}
  .chip{{height:44px;padding:0 18px;border-radius:22px;display:inline-flex;align-items:center;gap:8px;font:500 15px/1 var(--body);background:var(--surface-2);color:var(--muted);cursor:pointer;white-space:nowrap}}
  .chip:hover{{color:var(--text);background:var(--surface)}}
  .chip[aria-pressed=true]{{background:var(--text);color:var(--white)}}
  .chip small{{font-size:13px;opacity:.7}}
  .swatch-row{{margin-left:auto;display:flex;align-items:center;gap:6px}}
  .swatch-row span{{font-size:15px;color:var(--soft);margin-right:6px}}
  .sw{{width:28px;height:28px;border-radius:50%;background:var(--c);box-shadow:inset 0 0 0 1px rgba(21,27,46,.12);cursor:pointer;position:relative}}
  .sw::after{{content:"";position:absolute;inset:-4px;border-radius:50%;border:1.5px solid transparent}}
  .sw:hover::after{{border-color:var(--line)}}
  .sw[aria-pressed=true]::after{{border-color:var(--text)}}
  .tabs a.tab{{text-decoration:none}}

  /* Сетка */
  .grid{{display:grid;grid-template-columns:repeat(4,1fr);gap:24px;padding:24px 0 96px}}
  .ccard{{position:relative;display:block;aspect-ratio:4/5;border-radius:18px;overflow:hidden;background:var(--surface);color:#fff;isolation:isolate}}
  .ccard img{{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2;transition:opacity .35s ease-out}}
  .ccard img.alt{{opacity:0;background:#fff}}
  .ccard:hover img.alt{{opacity:1}}
  .ccard::before{{content:"";position:absolute;inset:auto 0 0 0;height:42%;background:linear-gradient(transparent,rgba(16,24,50,.72));z-index:-1;backdrop-filter:blur(3px);mask:linear-gradient(transparent,#000 45%)}}
  .ccard .info{{position:absolute;inset:auto 0 0 0;padding:18px 20px;display:grid;gap:4px}}
  .ccard .name{{font:500 18px/1.25 var(--display)}}
  .ccard .price{{font-size:15px}}
  .ccard .price s{{margin-left:6px;opacity:.7;font-size:14px}}
  .ccard .add{{position:absolute;right:14px;top:14px;width:44px;height:44px;border-radius:50%;background:var(--white);color:var(--text);display:grid;place-items:center;box-shadow:0 2px 8px rgba(21,27,46,.12);cursor:pointer;transition:background-color .15s,color .15s}}
  .ccard .add:hover{{background:var(--accent);color:var(--on-accent)}}
  .ccard .add svg{{width:20px;height:20px}}
  .badge{{position:absolute;left:14px;top:14px;height:30px;padding:0 12px;border-radius:15px;background:var(--white);color:var(--accent);font:500 13px/30px var(--body)}}
  .size-tile{{grid-column:span 3;border-radius:18px;background:var(--surface-2);padding:36px 40px;display:grid;grid-template-columns:5fr 6fr;gap:36px;align-items:center}}
  .size-tile h3{{font-size:28px;line-height:1.1}}
  .size-tile p{{margin-top:12px;color:var(--muted);font-size:16px}}
  .size-tile .btn{{margin-top:20px}}
  .size-tile table{{width:100%;border-collapse:collapse;font-size:16px;font-variant-numeric:tabular-nums}}
  .size-tile th{{text-align:left;font-weight:500;font-size:14px;color:var(--soft);padding:0 12px 10px}}
  .size-tile td{{padding:12px;background:var(--white)}}
  .size-tile tr td:first-child{{border-radius:10px 0 0 10px;font:500 17px/1.2 var(--display)}}
  .size-tile tr td:last-child{{border-radius:0 10px 10px 0}}
  .size-tile table{{border-collapse:separate;border-spacing:0 6px}}

  /* Сатин или ранфорс */
  .vs{{display:grid;grid-template-columns:1fr 1fr;gap:24px}}
  .vs-card{{border-radius:24px;background:var(--surface-2);overflow:hidden;display:grid;grid-template-rows:280px auto}}
  .vs-card img{{width:100%;height:100%;object-fit:cover}}
  .vs-body{{padding:32px 36px 36px}}
  .vs-body h3{{font-size:30px}}
  .vs-body .tag{{display:inline-block;margin-top:8px;font-size:15px;color:var(--soft)}}
  .vs-body ul{{margin-top:20px;list-style:none;display:grid;gap:10px}}
  .vs-body li{{padding-left:22px;position:relative;color:var(--muted)}}
  .vs-body li::before{{content:"";position:absolute;left:0;top:.7em;width:8px;height:8px;border-radius:50%;background:var(--accent)}}
  .vs-body .btn-link{{margin-top:24px}}
  .vs-card.cur{{background:var(--white);box-shadow:inset 0 0 0 1.5px var(--line)}}

  @media (max-width:900px){{
    .cat-head{{grid-template-columns:1fr;gap:24px;padding-bottom:32px}}
    .cat-photo{{min-height:260px;order:-1}}
    .cat-head h1{{font-size:44px}}
    .bar{{top:76px;padding:10px 0}}
    .bar .wrap{{gap:10px;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}}
    .chips{{flex-wrap:nowrap}}
    .swatch-row{{display:none}}
    .grid{{grid-template-columns:1fr 1fr;gap:14px;padding-bottom:64px}}
    .ccard{{aspect-ratio:3/4}}
    .ccard .info{{padding:12px 14px}}
    .ccard .name{{font-size:15px}}
    .ccard .price{{font-size:14px}}
    .ccard .price s{{display:none}}
    .ccard .add{{width:38px;height:38px;right:10px;top:10px}}
    .badge{{left:10px;top:10px;height:26px;line-height:26px;font-size:12px;padding:0 10px}}
    .size-tile{{grid-column:1/-1;grid-template-columns:1fr;padding:28px 20px;gap:24px}}
    .size-tile table{{font-size:14px}}
    .size-tile td{{padding:10px 8px}}
    .vs{{grid-template-columns:1fr}}
    .vs-card{{grid-template-rows:200px auto}}
    .vs-body{{padding:24px 20px 28px}}
  }}
</style>
</head>
<body>
{hdr}

<main>
<div class="wrap">
  <nav class="crumbs" aria-label="Навигация"><a href="home.html">Главная</a><span aria-hidden="true">/</span><span>Постельное бельё</span><span aria-hidden="true">/</span><span style="color:var(--text)">Сатин</span></nav>
  <section class="cat-head">
    <div class="cat-txt">
      <h1>Сатин</h1>
      <p class="cat-lead">Гладкий и мягкий, с лёгким шелковистым блеском. Плотное переплетение хлопка держит форму и цвет после частых стирок.</p>
      <ul class="cat-facts">
        <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>100% хлопок, шьём вручную в Чадыр-Лунге</li>
        <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Пододеяльник на молнии от края до края, молния спрятана под клапан</li>
        <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>{len(colors(sat_set))} однотонных расцветок и новинка с кантом</li>
      </ul>
      <p class="other">Другие ткани: <a href="#">Ранфорс</a>, <a href="#">Сатин с принтом</a></p>
    </div>
    <div class="cat-photo"><img src="../content/photos/7839.webp" alt="Кровать с сатиновым бельём цвета крем"></div>
  </section>
</div>

<div class="bar">
  <div class="wrap">
    <div class="chips">
      <button class="chip" aria-pressed="true">Комплекты <small>{len(cards)}</small></button>
      <button class="chip" aria-pressed="false">Пододеяльники</button>
      <button class="chip" aria-pressed="false">Простыни</button>
      <button class="chip" aria-pressed="false">Наволочки</button>
    </div>
    <div class="swatch-row"><span>Цвет</span>{sw}</div>
  </div>
</div>

<div class="wrap">
  <section class="grid" aria-label="Комплекты из сатина">
{grid}  </section>

  <section style="padding-bottom:96px">
    <div class="sec-head"><h2 style="font-size:clamp(32px,3.2vw,46px);line-height:1.08">Сатин или ранфорс?</h2><p style="color:var(--muted);max-width:44ch">Обе ткани из 100% хлопка и одинаковых размеров. Разница в ощущении и виде.</p></div>
    <div class="vs">
      <div class="vs-card cur">
        <img src="{sat_close}" alt="Сатин крупным планом" loading="lazy">
        <div class="vs-body">
          <h3>Сатин</h3><span class="tag">Вы смотрите эту ткань, комплект от {sat_set["price"]} лей</span>
          <ul><li>Гладкий, шелковистый, с мягким блеском</li><li>Плотный, держит цвет после частых стирок</li><li>Стирка при 30–40 °C, глажка по изнанке</li></ul>
        </div>
      </div>
      <div class="vs-card">
        <img src="{ran_close}" alt="Ранфорс крупным планом" loading="lazy">
        <div class="vs-body">
          <h3>Ранфорс</h3><span class="tag">Комплект от {ran_set["price"]} лей</span>
          <ul><li>Матовый, с лёгким хрустом, прохладный на ощупь</li><li>Лёгкий и дышащий, остаётся гладким после десятков стирок</li><li>Стирка при 40 °C, белый можно при 60 °C</li></ul>
          <a class="btn btn-link" href="#">Смотреть ранфорс</a>
        </div>
      </div>
    </div>
  </section>
</div>

{consult}</main>

{foot}
</body>
</html>
'''
open(ROOT + "/design/catalog.html", "w", encoding="utf-8").write(page)
print("cards", len(cards), "counts", sat_counts)
