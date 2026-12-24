# Собирает design/product.html: карточка «Комплект из сатина», цвет Forest.
import json, sys, html
sys.stdout.reconfigure(encoding="utf-8")
ROOT = sys.argv[1]
B = "https://zlnwlaubmcmhbwqkchzq.supabase.co/storage/v1/object/public/anver-images/"
d = json.load(open(ROOT + "/.playwright-mcp/catalog.json", encoding="utf-8"))
home = open(ROOT + "/design/home.html", encoding="utf-8").read()
hdr = home[home.index('<header class="hdr">'):home.index("</header>") + 9]
foot = home[home.index('<footer class="foot">'):home.index("</footer>") + 9]
COL = {}
for line in open(ROOT + "/anver-react/lib/colors.ts", encoding="utf-8"):
    line = line.strip()
    if line.startswith('"') and '": "#' in line:
        k, v = line.split('": "'); COL[k.strip('"')] = v.split('"')[0]
def img(x):
    u = x.get("img") if isinstance(x, dict) else x
    return u if u.startswith("http") else B + u
def colors(p):
    g = p["gallery"]; cs = p["json_options"][0]["values"]; per = len(g) // len(cs)
    return [(c, g[i * per:(i + 1) * per]) for i, c in enumerate(cs)]
SAT = 377460312512
p = [x for x in d if x["storepart"] == SAT and x["title"] == "Комплект постельного белья"][0]
C = "Forest"
g = [img(x) for x in dict(colors(p))[C]]
sizes = [(s["label"], round(s["price"])) for s in p["sizeOptions"]]
SZ = {"Полуторный": ("150×225", "150×240"), "Двуспальный": ("180×225", "200×240"), "Евро": ("200×225", "260×240")}
others = {t: [x for x in d if x["storepart"] == SAT and x["title"] == t][0] for t in ("Пододеяльник", "Простынь", "Наволочки")}

sw = "".join(f'<button type="button" class="sw" aria-pressed="{str(c == C).lower()}" aria-label="{c}" title="{c}" style="--c:{COL.get(c, "#ccc")}"></button>' for c, _ in colors(p))
sz = "".join(f'''<button type="button" class="size" aria-pressed="{str(i == 0).lower()}"><b>{l}</b><span>{pr} лей</span><small>Пододеяльник {SZ[l][0]}</small></button>''' for i, (l, pr) in enumerate(sizes))
cur = sizes[0]
add = [("Пододеяльник", others["Пододеяльник"]["price"], g[4], ""), ("Простынь", others["Простынь"]["price"], g[6], ""), ("Наволочки", others["Наволочки"]["price"], g[5], ", 2 шт.")]
addh = "".join(f'''      <a class="mini" href="#"><img src="{u}" alt="{n}, {C}" loading="lazy"><span><b>{n}</b><small>Сатин, {C}{x}</small><em>от {pr} лей</em></span><button type="button" class="mini-add" aria-label="Добавить {n.lower()}">+</button></a>
''' for n, pr, u, x in add)
chk = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
box = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5 21 6.7v10.6L12 21.5 3 17.3V6.7z"/><path d="M3 6.7l9 4.2 9-4.2M12 10.9v10.6"/></svg>'
ret = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 9a8 8 0 0 1 14-2.5M19 3v4h-4M19 15a8 8 0 0 1-14 2.5M5 21v-4h4"/></svg>'

page = f'''<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Anver, карточка товара, редизайн, черновик, 1440</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600&family=Onest:wght@400;500;600&display=swap&subset=cyrillic,latin-ext" rel="stylesheet">
<link rel="stylesheet" href="base.css">
<style>
  .crumbs{{display:flex;gap:10px;font-size:15px;color:var(--soft);padding:20px 0 24px}}
  .crumbs a:hover{{color:var(--accent)}}
  .pdp{{display:grid;grid-template-columns:7fr 5fr;gap:56px;align-items:start;padding-bottom:96px}}
  .gal{{display:grid;grid-template-columns:1fr 1fr;gap:12px}}
  .gal img{{width:100%;aspect-ratio:1;object-fit:cover;border-radius:16px;background:var(--surface)}}
  .gal img:first-child{{grid-column:1/-1;aspect-ratio:4/3}}
  .panel{{position:sticky;top:100px}}
  .panel h1{{font-size:38px;line-height:1.1;letter-spacing:-.02em}}
  .fab{{margin-top:8px;color:var(--soft);font-size:16px}}
  .pr{{margin-top:20px;display:flex;align-items:baseline;gap:12px;font-size:22px;font-weight:500}}
  .pr s{{font-size:17px;color:var(--soft);font-weight:400}}
  .pr .save{{font-size:14px;font-weight:500;color:var(--accent);background:var(--surface);padding:4px 10px;border-radius:8px}}
  .opt{{margin-top:32px}}
  .opt-h{{display:flex;justify-content:space-between;font-size:16px;margin-bottom:12px}}
  .opt-h span{{color:var(--soft)}}
  .opt-h a{{color:var(--accent);text-decoration:underline;text-underline-offset:4px}}
  .sws{{display:flex;flex-wrap:wrap;gap:9px}}
  .sw{{width:32px;height:32px;border-radius:50%;background:var(--c);box-shadow:inset 0 0 0 1px rgba(21,27,46,.12);cursor:pointer;position:relative}}
  .sw::after{{content:"";position:absolute;inset:-5px;border-radius:50%;border:1.5px solid transparent}}
  .sw:hover::after{{border-color:var(--line)}}
  .sw[aria-pressed=true]::after{{border-color:var(--text)}}
  .sizes3{{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}}
  .size{{text-align:left;padding:14px 16px;border-radius:14px;background:var(--white);box-shadow:inset 0 0 0 1.5px var(--line);cursor:pointer;display:grid;gap:2px}}
  .size:hover{{box-shadow:inset 0 0 0 1.5px var(--soft)}}
  .size[aria-pressed=true]{{box-shadow:inset 0 0 0 2px var(--accent);background:#F7F8FC}}
  .size b{{font:500 17px/1.2 var(--display)}}
  .size span{{font-size:15px;white-space:nowrap}}
  .size small{{font-size:13px;color:var(--soft);margin-top:4px}}
  .inset{{margin-top:16px;padding:16px 18px;border-radius:14px;background:var(--surface-2);font-size:15px;color:var(--muted);display:grid;gap:4px}}
  .inset b{{color:var(--text);font-weight:500}}
  .buy{{margin-top:28px;display:flex;gap:10px}}
  .qty{{display:flex;align-items:center;border-radius:var(--r-sm);box-shadow:inset 0 0 0 1.5px var(--line);height:56px}}
  .qty button{{width:48px;height:56px;font-size:22px;cursor:pointer;color:var(--muted)}}
  .qty button:hover{{color:var(--text)}}
  .qty span{{min-width:28px;text-align:center;font-weight:500}}
  .buy .btn{{flex:1;height:56px;font-size:17px}}
  .perks{{margin-top:24px;display:grid;gap:12px;font-size:15px;color:var(--muted)}}
  .perks div{{display:flex;gap:12px;align-items:center}}
  .perks svg{{width:22px;height:22px;color:var(--accent);flex:none}}
  .acc{{margin-top:28px}}
  .acc .qa{{margin-bottom:8px}}
  .acc .qa summary{{font-size:17px;padding:18px 22px}}
  .acc .qa div{{padding:0 22px 20px;font-size:16px}}
  .acc ul{{list-style:none;display:grid;gap:6px}}
  .more{{padding-bottom:96px}}
  .more h2{{font-size:clamp(28px,2.8vw,40px);margin-bottom:28px}}
  .minis{{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}}
  .mini{{display:grid;grid-template-columns:120px 1fr auto;gap:18px;align-items:center;padding:12px;border-radius:18px;background:var(--surface-2)}}
  .mini:hover{{background:var(--surface)}}
  .mini img{{width:120px;height:120px;object-fit:cover;border-radius:12px}}
  .mini span{{display:grid;gap:2px}}
  .mini b{{font:500 18px/1.2 var(--display)}}
  .mini small{{font-size:14px;color:var(--soft)}}
  .mini em{{font-style:normal;margin-top:8px;font-size:16px}}
  .mini-add{{width:44px;height:44px;border-radius:50%;background:var(--white);font-size:22px;line-height:1;cursor:pointer;margin-right:8px;box-shadow:0 1px 3px rgba(21,27,46,.1)}}
  .mini-add:hover{{background:var(--accent);color:var(--on-accent)}}
  @media (max-width:900px){{
    .pdp{{grid-template-columns:1fr;gap:28px;padding-bottom:64px}}
    .gal{{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;margin:0 -20px;padding:0 20px;scrollbar-width:none}}
    .gal img,.gal img:first-child{{flex:none;width:86%;aspect-ratio:1;scroll-snap-align:start}}
    .panel{{position:static}}
    .panel h1{{font-size:30px}}
    .sizes3{{gap:8px}}
    .size{{padding:12px}}
    .size small{{display:none}}
    .size b{{font-size:15px}}
    .size span{{font-size:14px}}
    .minis{{grid-template-columns:1fr;gap:12px}}
    .mini{{grid-template-columns:88px 1fr auto}}
    .mini img{{width:88px;height:88px}}
  }}
</style>
</head>
<body>
{hdr}

<main class="wrap">
  <nav class="crumbs" aria-label="Навигация"><a href="home.html">Главная</a><span aria-hidden="true">/</span><a href="catalog.html">Сатин</a><span aria-hidden="true">/</span><span style="color:var(--text)">Комплект, {C}</span></nav>

  <section class="pdp">
    <div class="gal">
      <img src="{g[1]}" alt="Комплект из сатина {C} на кровати">
      <img src="{g[2]}" alt="Сатин {C}, ладонь на простыни" loading="lazy">
      <img src="{g[0]}" alt="Комплект {C} сложен стопкой" loading="lazy">
      <img src="{g[4]}" alt="Пододеяльник {C}" loading="lazy">
      <img src="{g[5]}" alt="Наволочки {C}" loading="lazy">
    </div>

    <div class="panel">
      <h1>Комплект постельного белья</h1>
      <p class="fab">Сатин, 100% хлопок</p>
      <p class="pr">{cur[1]} лей <s>{1500 if False else ''}</s></p>

      <div class="opt">
        <div class="opt-h">Цвет: {C}<span>{len(colors(p))} цветов</span></div>
        <div class="sws">{sw}</div>
      </div>

      <div class="opt">
        <div class="opt-h">Размер<a href="home.html#sizes">Таблица размеров</a></div>
        <div class="sizes3">{sz}</div>
        <div class="inset"><b>Что входит:</b>Пододеяльник {SZ[cur[0]][0]} см, простынь {SZ[cur[0]][1]} см, две наволочки 50×70 см</div>
      </div>

      <div class="buy">
        <div class="qty"><button type="button" aria-label="Меньше">−</button><span>1</span><button type="button" aria-label="Больше">+</button></div>
        <button class="btn btn-primary" type="button">В корзину, {cur[1]} лей</button>
      </div>

      <div class="perks">
        <div>{box}Бесплатная доставка почтой по Молдове, 1–3 рабочих дня</div>
        <div>{ret}Обмен и возврат в течение 14 дней</div>
      </div>

      <div class="acc">
        <details class="qa" open><summary>О ткани</summary><div><p>Гладкий, мягкий сатин с лёгким шелковистым блеском. Плотное переплетение хлопка держит форму и насыщенность цвета после частых стирок.</p><p>Пододеяльник на молнии от края до края, молния спрятана под аккуратный клапан. Шьём вручную в Чадыр-Лунге.</p><p>Оттенок ткани может немного отличаться из-за освещения и настроек экрана.</p></div></details>
        <details class="qa"><summary>Уход</summary><div><ul><li>Стирка при 30–40 °C, мягкое жидкое средство, без хлора</li><li>Вывернуть и застегнуть, отжим около 800 об/мин</li><li>Сушка на воздухе, гладить по изнанке при 150–170 °C</li></ul></div></details>
        <details class="qa"><summary>Доставка и оплата</summary><div><p>Отправляем почтой Poșta Moldovei бесплатно, посылку забираете в своём отделении. Оплата переводом на карту после подтверждения заказа.</p></div></details>
      </div>
    </div>
  </section>

  <section class="more">
    <h2>Докупить к комплекту</h2>
    <div class="minis">
{addh}    </div>
  </section>
</main>

{foot}
</body>
</html>
'''
page = page.replace('<s></s>', f'<s>{p["priceold"]} лей</s>' if p.get("priceold") else "")
open(ROOT + "/design/product.html", "w", encoding="utf-8").write(page)
print("ok", sizes)
