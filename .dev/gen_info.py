# Собирает design/info.html: доставка и оплата, обмен и возврат, уход, контакты.
import sys
sys.stdout.reconfigure(encoding="utf-8")
ROOT = sys.argv[1]
home = open(ROOT + "/design/home.html", encoding="utf-8").read()
hdr = home[home.index('<header class="hdr">'):home.index("</header>") + 9]
foot = home[home.index('<footer class="foot">'):home.index("</footer>") + 9]
consult = home[home.index('<div class="consult">'):home.index('</section>', home.index('<div class="consult">'))]
consult = consult[:consult.rindex('</div>')]  # без внешней .wrap
page = f'''<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Anver, покупателям, редизайн, черновик, 1440</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600&family=Onest:wght@400;500;600&display=swap&subset=cyrillic,latin-ext" rel="stylesheet">
<link rel="stylesheet" href="base.css">
<style>
  .info{{display:grid;grid-template-columns:3fr 9fr;gap:64px;align-items:start;padding:40px 0 96px}}
  .side{{position:sticky;top:100px;display:grid;gap:4px}}
  .side a{{padding:12px 16px;border-radius:12px;color:var(--muted);font-weight:500}}
  .side a:hover{{background:var(--surface-2);color:var(--text)}}
  .side a[aria-current=true]{{background:var(--surface);color:var(--text)}}
  .info h1{{font-size:clamp(40px,4vw,56px);line-height:1.05;letter-spacing:-.02em}}
  .info-lead{{margin-top:14px;color:var(--muted);font-size:18px;max-width:52ch}}
  .blk{{margin-top:72px;scroll-margin-top:100px}}
  .blk:first-of-type{{margin-top:48px}}
  .blk h2{{font-size:clamp(28px,2.6vw,38px);line-height:1.1}}
  .blk > p{{margin-top:14px;color:var(--muted);max-width:68ch}}
  .facts{{margin-top:28px;display:grid;grid-template-columns:repeat(3,1fr);gap:16px}}
  .fact{{padding:24px;border-radius:18px;background:var(--surface-2)}}
  .fact svg{{width:28px;height:28px;color:var(--accent)}}
  .fact b{{display:block;margin-top:16px;font:500 20px/1.25 var(--display)}}
  .fact p{{margin-top:6px;font-size:15px;color:var(--muted)}}
  .steps{{margin-top:16px;display:grid;grid-template-columns:repeat(3,1fr);gap:16px;list-style:none}}
  .steps li{{padding:22px 24px;border-radius:16px;box-shadow:inset 0 0 0 1.5px var(--line)}}
  .steps b{{display:block;font:500 18px/1.3 var(--display)}}
  .steps p{{margin-top:6px;font-size:15px;color:var(--muted)}}
  .cols{{margin-top:28px;display:grid;grid-template-columns:1fr 1fr;gap:16px}}
  .col{{padding:26px;border-radius:18px;box-shadow:inset 0 0 0 1.5px var(--line)}}
  .col h3{{font-size:21px}}
  .col ul{{margin-top:14px;list-style:none;display:grid;gap:10px}}
  .col li{{padding-left:20px;position:relative;color:var(--muted);font-size:16px}}
  .col li::before{{content:"";position:absolute;left:0;top:.65em;width:7px;height:7px;border-radius:50%;background:var(--accent)}}
  .note{{margin-top:20px;padding:20px 22px;border-radius:16px;background:#EEF4EF;color:#2E4A35;font-size:16px;max-width:76ch}}
  .care{{margin-top:28px;display:grid;grid-template-columns:repeat(3,1fr);gap:16px}}
  .care .col li{{font-size:15px}}
  .contacts{{margin-top:28px;display:grid;grid-template-columns:repeat(3,1fr);gap:16px}}
  .contacts .fact a{{color:var(--accent)}}
  .info .consult{{margin-top:28px;grid-template-columns:1fr;padding:40px;gap:28px}}
  .info .consult h2{{font-size:32px;max-width:none}}
  .info .msgs{{grid-template-columns:repeat(4,1fr)}}
  @media (max-width:900px){{
    .info{{grid-template-columns:1fr;gap:24px;padding:24px 0 64px}}
    .side{{position:static;display:flex;overflow-x:auto;scrollbar-width:none;gap:6px;margin:0 -20px;padding:0 20px}}
    .side a{{white-space:nowrap;background:var(--surface-2)}}
    .facts,.cols,.care,.contacts,.steps{{grid-template-columns:1fr}}
    .blk{{margin-top:56px}}
    .info .consult{{padding:28px 20px}}
    .info .msgs{{grid-template-columns:1fr 1fr}}
  }}
</style>
</head>
<body>
{hdr}

<main class="wrap">
  <div class="info">
    <nav class="side" aria-label="Разделы">
      <a href="#delivery" aria-current="true">Доставка и оплата</a>
      <a href="#returns">Обмен и возврат</a>
      <a href="#care">Уход за бельём</a>
      <a href="#contacts">Контакты</a>
    </nav>

    <div>
      <h1>Покупателям</h1>
      <p class="info-lead">Как мы отправляем заказы, как оплатить, вернуть или обменять комплект и как за ним ухаживать.</p>

      <section class="blk" id="delivery">
        <h2>Доставка и оплата</h2>
        <p>Отправляем заказы почтой Poșta Moldovei в любой город и село Молдовы. Посылку вы забираете в своём почтовом отделении.</p>
        <div class="facts">
          <div class="fact"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5 21 6.7v10.6L12 21.5 3 17.3V6.7z"/><path d="M3 6.7l9 4.2 9-4.2M12 10.9v10.6"/></svg><b>Бесплатно</b><p>Доставку почтой оплачиваем мы, при любой сумме заказа</p></div>
          <div class="fact"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><b>1–3 рабочих дня</b><p>Столько идёт посылка по Молдове, в праздники возможны задержки</p></div>
          <div class="fact"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h3"/></svg><b>Переводом на карту</b><p>Вера подтвердит заказ и пришлёт реквизиты, после оплаты отправляем посылку</p></div>
        </div>
        <div class="cols">
          <div class="col"><h3>Отмена заказа</h3><ul><li>В течение первого дня после оформления</li><li>Если заказали после 17:00, отменить можно весь следующий день</li><li>Просто позвоните или напишите нам</li></ul></div>
          <div class="col"><h3>Нужно что-то исправить?</h3><ul><li>Ошиблись в адресе, размере или телефоне, сообщите как можно скорее</li><li>Пока посылка не отправлена, всё поправим</li></ul></div>
        </div>
      </section>

      <section class="blk" id="returns">
        <h2>Обмен и возврат</h2>
        <p>Хотим, чтобы каждая вещь Anver радовала с первого прикосновения. Если что-то не так с размером, оттенком или качеством, мы всё исправим.</p>
        <div class="cols">
          <div class="col"><h3>Передумали</h3><ul><li>Обмен или возврат в течение 14 дней с получения</li><li>Изделие не использовалось, в оригинальной упаковке, с ярлыками</li><li>Пересылку обратно оплачивает покупатель</li><li>Деньги вернём тем же способом, которым вы платили</li></ul></div>
          <div class="col"><h3>Пришёл брак</h3><ul><li>Заменим изделие на новое или вернём полную стоимость</li><li>Пришлите номер заказа и фото дефекта</li><li>Ответим в течение 24 часов</li><li>Все расходы на пересылку берём на себя</li></ul></div>
        </div>
        <p>Изделия, сшитые на заказ (свой размер, вышивка), и товары из распродажи возвращаются только при браке.</p>
        <p class="note">Всё, что возвращается по программе качества, мы не перепродаём и не выбрасываем: передаём в детские дома и социальные центры Молдовы.</p>
      </section>

      <section class="blk" id="care">
        <h2>Уход за бельём</h2>
        <p>Перед стиркой выверните наволочки и пододеяльник, застегните молнии, не перегружайте барабан. Средство без хлора.</p>
        <div class="care">
          <div class="col"><h3>Ранфорс</h3><ul><li>Стирка при 40 °C, белый при 60 °C</li><li>Отжим 800–1000 об/мин</li><li>Сушка на воздухе или на низкой температуре</li><li>Глажка по изнанке при 180–200 °C</li></ul></div>
          <div class="col"><h3>Сатин</h3><ul><li>Стирка при 30–40 °C, мягкое жидкое средство</li><li>Кондиционер лучше не добавлять</li><li>Отжим около 800 об/мин</li><li>Глажка по изнанке при 150–170 °C</li></ul></div>
          <div class="col"><h3>Сатин с принтом</h3><ul><li>Стирка при 30–40 °C</li><li>Можно кислородный отбеливатель</li><li>Отжим 800–1000 об/мин</li><li>Глажка по изнанке при 150–170 °C</li></ul></div>
        </div>
        <p>Пятна замочите в прохладной воде с мягким средством или кислородным отбеливателем, потом обычная стирка.</p>
      </section>

      <section class="blk" id="contacts">
        <h2>Контакты</h2>
        <div class="contacts">
          <div class="fact"><b>Телефон</b><p><a href="tel:+37379476327">+373 794 76 327</a><br>Вера, каждый день с 12:00 до 20:00</p></div>
          <div class="fact"><b>Почта</b><p><a href="mailto:anvertextil@gmail.com">anvertextil@gmail.com</a></p></div>
          <div class="fact"><b>Цех</b><p>mun. Ceadîr-Lunga, str. Cecanov 4B</p></div>
        </div>
        {consult}
      </section>
    </div>
  </div>
</main>

{foot}
</body>
</html>
'''
open(ROOT + "/design/info.html", "w", encoding="utf-8").write(page)
print("ok")
