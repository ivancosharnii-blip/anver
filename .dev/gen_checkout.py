# Собирает design/checkout.html: оформление заказа с доставкой почтой.
import json, sys, re
sys.stdout.reconfigure(encoding="utf-8")
ROOT = sys.argv[1]
B = "https://zlnwlaubmcmhbwqkchzq.supabase.co/storage/v1/object/public/anver-images/"
d = json.load(open(ROOT + "/.playwright-mcp/catalog.json", encoding="utf-8"))
home = open(ROOT + "/design/home.html", encoding="utf-8").read()
hdr = home[home.index('<header class="hdr">'):home.index("</header>") + 9]
foot = home[home.index('<footer class="foot">'):home.index("</footer>") + 9]
raions = re.findall(r'ru: "([^"]+)"', open(ROOT + "/anver-react/lib/moldova.ts", encoding="utf-8").read())
def img(x):
    u = x.get("img") if isinstance(x, dict) else x
    return u if u.startswith("http") else B + u
SAT = 377460312512
p = [x for x in d if x["storepart"] == SAT and x["title"] == "Комплект постельного белья"][0]
cs = p["json_options"][0]["values"]; per = len(p["gallery"]) // len(cs); i = cs.index("Forest")
g = [img(x) for x in p["gallery"][i * per:(i + 1) * per]]
pil = [x for x in d if x["storepart"] == SAT and x["title"] == "Наволочки"][0]
items = [("Комплект постельного белья", "Сатин, Forest, полуторный", p["sizeOptions"][0]["price"], 1, g[0]),
         ("Наволочки", "Сатин, Forest, 2 шт.", pil["price"], 1, g[5])]
total = sum(pr * q for _, _, pr, q, _ in items)
rows = "".join(f'''        <div class="line"><img src="{u}" alt="" loading="lazy"><div><b>{n}</b><small>{s}</small><div class="q"><button type="button" aria-label="Меньше">−</button><span>{q}</span><button type="button" aria-label="Больше">+</button></div></div><em>{pr} лей</em></div>
''' for n, s, pr, q, u in items)
opts = "".join(f"<option>{r}</option>" for r in raions)
tg = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.4 3.6 2.9 10.7c-1.3.5-1.2 1.2-.2 1.5l4.7 1.5 1.8 5.6c.2.6.4.8.9.8.4 0 .6-.2.9-.4l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.9-1.4-1.5Z"/></svg>'
page = f'''<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Anver, оформление заказа, редизайн, черновик, 1440</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600&family=Onest:wght@400;500;600&display=swap&subset=cyrillic,latin-ext" rel="stylesheet">
<link rel="stylesheet" href="base.css">
<style>
  .co{{display:grid;grid-template-columns:7fr 5fr;gap:56px;align-items:start;padding:40px 0 96px}}
  .co h1{{font-size:clamp(36px,3.6vw,52px);line-height:1.05;letter-spacing:-.02em}}
  .co-lead{{margin-top:12px;color:var(--muted)}}
  fieldset{{border:0;margin-top:40px}}
  legend{{font:500 22px/1.2 var(--display);margin-bottom:18px}}
  .f2{{display:grid;grid-template-columns:1fr 1fr;gap:16px}}
  .fld{{display:grid;gap:8px;margin-bottom:16px;align-content:start}}
  .fld label{{font-size:15px;font-weight:500}}
  .fld label small{{font-weight:400;color:var(--soft)}}
  .fld input,.fld select,.fld textarea{{font:16px/1.4 var(--body);color:var(--text);height:54px;padding:0 16px;border-radius:12px;border:0;background:var(--white);box-shadow:inset 0 0 0 1.5px var(--line);width:100%}}
  .fld textarea{{height:96px;padding:14px 16px;resize:vertical}}
  .fld input:hover,.fld select:hover,.fld textarea:hover{{box-shadow:inset 0 0 0 1.5px var(--soft)}}
  .fld input:focus,.fld select:focus,.fld textarea:focus{{outline:0;box-shadow:inset 0 0 0 2px var(--accent)}}
  .fld input::placeholder,.fld textarea::placeholder{{color:#8A90A6}}
  .fld .hint{{font-size:14px;color:var(--soft)}}
  .fld.err input{{box-shadow:inset 0 0 0 2px #C0392B}}
  .fld.err .hint{{color:#C0392B}}
  .half{{max-width:calc(50% - 8px)}}
  .chips{{display:flex;gap:8px;flex-wrap:wrap}}
  .chip{{height:44px;padding:0 18px;border-radius:22px;display:inline-flex;align-items:center;gap:8px;font:500 15px/1 var(--body);background:var(--surface-2);color:var(--muted);cursor:pointer}}
  .chip:hover{{color:var(--text);background:var(--surface)}}
  .chip[aria-pressed=true]{{background:var(--text);color:var(--white)}}
  .chip svg{{width:18px;height:18px}}
  .ship{{display:grid;grid-template-columns:auto 1fr;gap:16px;padding:20px 22px;border-radius:16px;background:var(--surface-2);margin-bottom:20px}}
  .ship svg{{width:28px;height:28px;color:var(--accent)}}
  .ship b{{display:block;font:500 18px/1.3 var(--display)}}
  .ship p{{font-size:15px;color:var(--muted);margin-top:2px}}
  .pay{{padding:20px 22px;border-radius:16px;box-shadow:inset 0 0 0 1.5px var(--line);display:grid;gap:6px}}
  .pay b{{font:500 18px/1.3 var(--display)}}
  .pay p{{font-size:15px;color:var(--muted)}}
  .sum{{position:sticky;top:100px;border-radius:24px;background:var(--surface-2);padding:32px}}
  .sum h2{{font-size:24px;margin-bottom:20px}}
  .line{{display:grid;grid-template-columns:80px 1fr auto;gap:16px;align-items:start;padding:14px 0}}
  .line+.line{{box-shadow:0 -1px 0 var(--line)}}
  .line img{{width:80px;height:80px;border-radius:12px;object-fit:cover;background:var(--white)}}
  .line b{{display:block;font:500 16px/1.3 var(--display)}}
  .line small{{display:block;font-size:14px;color:var(--soft);margin-top:2px}}
  .line em{{font-style:normal;font-weight:500;white-space:nowrap}}
  .q{{margin-top:10px;display:inline-flex;align-items:center;border-radius:10px;background:var(--white);box-shadow:inset 0 0 0 1.5px var(--line)}}
  .q button{{width:36px;height:36px;font-size:18px;cursor:pointer;color:var(--muted)}}
  .q button:hover{{color:var(--text)}}
  .q span{{min-width:20px;text-align:center;font-size:15px}}
  .tot{{margin-top:20px;display:grid;gap:10px;font-size:16px}}
  .tot div{{display:flex;justify-content:space-between}}
  .tot .free{{color:#2E6B3E;font-weight:500}}
  .tot .all{{margin-top:8px;padding-top:16px;box-shadow:0 -1px 0 var(--line);font:500 22px/1.2 var(--display)}}
  .sum .btn{{width:100%;height:58px;margin-top:24px;font-size:17px}}
  .sum .note{{margin-top:14px;font-size:14px;color:var(--soft);text-align:center}}
  @media (max-width:900px){{
    .co{{grid-template-columns:1fr;gap:32px;padding:24px 0 64px}}
    .f2{{grid-template-columns:1fr;gap:0}}
    .sum{{position:static;padding:24px 20px}}
    fieldset{{margin-top:32px}}
    .half{{max-width:none}}
  }}
</style>
</head>
<body>
{hdr}

<main class="wrap">
  <div class="co">
    <form onsubmit="return false">
      <h1>Оформление заказа</h1>
      <p class="co-lead">Заполните контакты и адрес почты. Вера напишет вам, подтвердит наличие и пришлёт реквизиты для оплаты.</p>

      <fieldset>
        <legend>Контакты</legend>
        <div class="f2">
          <div class="fld"><label for="n">Имя и фамилия</label><input id="n" autocomplete="name" placeholder="Мария Иванова" value="Мария Иванова"></div>
          <div class="fld err"><label for="ph">Телефон</label><input id="ph" type="tel" autocomplete="tel" value="+373 60 12"><span class="hint">Номер короткий, проверьте цифры</span></div>
        </div>
        <div class="fld"><label>Где удобнее ответить</label>
          <div class="chips"><button type="button" class="chip" aria-pressed="true">{tg}Telegram</button><button type="button" class="chip" aria-pressed="false">WhatsApp</button><button type="button" class="chip" aria-pressed="false">Viber</button><button type="button" class="chip" aria-pressed="false">Звонок</button></div>
        </div>
      </fieldset>

      <fieldset>
        <legend>Доставка</legend>
        <div class="ship"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5 21 6.7v10.6L12 21.5 3 17.3V6.7z"/><path d="M3 6.7l9 4.2 9-4.2M12 10.9v10.6"/></svg><div><b>Почта Молдовы, бесплатно</b><p>Посылка идёт 1–3 рабочих дня, забираете в своём почтовом отделении.</p></div></div>
        <div class="f2">
          <div class="fld"><label for="r">Район</label><select id="r"><option>Выберите район</option>{opts}</select></div>
          <div class="fld"><label for="c">Город или село</label><input id="c" placeholder="Например, Чадыр-Лунга"></div>
        </div>
        <div class="fld half"><label for="z">Почтовый индекс <small>если знаете</small></label><input id="z" inputmode="numeric" placeholder="MD-6100"><span class="hint">Не знаете, оставьте пустым, Вера уточнит</span></div>
        <div class="fld"><label for="m">Комментарий <small>необязательно</small></label><textarea id="m" placeholder="Например, нужен на подарок к субботе"></textarea></div>
      </fieldset>

      <fieldset>
        <legend>Оплата</legend>
        <div class="pay"><b>Переводом на карту</b><p>Сначала подтверждаем заказ, потом вы оплачиваете, и мы отправляем посылку. До подтверждения платить ничего не нужно.</p></div>
      </fieldset>
    </form>

    <aside class="sum" aria-label="Ваш заказ">
      <h2>Ваш заказ</h2>
{rows}      <div class="tot">
        <div><span>Товары</span><span>{total} лей</span></div>
        <div><span>Доставка почтой</span><span class="free">Бесплатно</span></div>
        <div class="all"><span>Итого</span><span>{total} лей</span></div>
      </div>
      <button class="btn btn-primary" type="submit">Оформить заказ</button>
      <p class="note">Отвечаем каждый день с 12:00 до 20:00</p>
    </aside>
  </div>
</main>

{foot}
</body>
</html>
'''
open(ROOT + "/design/checkout.html", "w", encoding="utf-8").write(page)
print("ok", total, len(raions))
