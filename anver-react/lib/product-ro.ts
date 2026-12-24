// Перевод товаров (данных, не UI) на румынский язык (Молдова).
// Ключ записи в productRo — числовой uid товара из lib/products.ts.
// HTML-разметка (div/span/br) и символы ✓ / ⓘ сохранены как в оригинале.
// Названия цветов и бренды (Ranforce, Satin, Anver) не переводятся.

export type ProductRo = { title?: string; text?: string; descr?: string };

// перевод по uid товара
export const productRo: Record<number, ProductRo> = {
  // ── Ранфорс (Ranforce) ────────────────────────────────────────────────
  745921079202: {
    title: "Husă de pilota",
    text:
      "Lenjerie delicată, ușoară și respirabilă din 100% bumbac Ranforce – pentru cei care prețuiesc confortul natural și senzația de prospețime.<br />Țesătura are un ușor foșnet și o suprafață mată, răcoroasă la atingere și plăcută pentru piele. Ea rămâne netedă și curată chiar și după zeci de spălări. Fiecare produs îl coasem manual la Ceadîr-Lunga, cu atenție la detalii, pentru ca așternutul să fie întotdeauna confortabil, durabil și cu adevărat ca acasă.",
    descr:
      '<div style="font-size: 14px;" data-customstyle="yes"><span style="font-weight: 400; color: rgb(128, 128, 128);">Ranforce</span></div>',
  },
  413013353812: {
    title: "Cearșaf",
    text:
      "Lenjerie delicată, ușoară și respirabilă din 100% bumbac Ranforce – pentru cei care prețuiesc confortul natural și senzația de prospețime.<br />Țesătura are un ușor foșnet și o suprafață mată, răcoroasă la atingere și plăcută pentru piele. Ea rămâne netedă și curată chiar și după zeci de spălări. Fiecare produs îl coasem manual la Ceadîr-Lunga, cu atenție la detalii, pentru ca așternutul să fie întotdeauna confortabil, durabil și cu adevărat ca acasă.",
    descr:
      '<div style="font-size: 14px;" data-customstyle="yes"><span style="font-weight: 400; color: rgb(128, 128, 128);">Ranforce</span></div>',
  },
  559109497162: {
    title: "Fețe de pernă",
    text:
      "Lenjerie delicată, ușoară și respirabilă din 100% bumbac Ranforce – pentru cei care prețuiesc confortul natural și senzația de prospețime.<br />Țesătura are un ușor foșnet și o suprafață mată, răcoroasă la atingere și plăcută pentru piele. Ea rămâne netedă și curată chiar și după zeci de spălări. Fiecare produs îl coasem manual la Ceadîr-Lunga, cu atenție la detalii, pentru ca așternutul să fie întotdeauna confortabil, durabil și cu adevărat ca acasă.",
    descr:
      '<div style="font-size: 14px;" data-customstyle="yes"><span style="font-weight: 400; color: rgb(128, 128, 128);">Ranforce</span></div>',
  },
  509058731492: {
    title: "Set de lenjerie de pat din Ranforce",
    text:
      "Lenjeria de pat din 100% bumbac Ranforce – delicată, ușoară și respirabilă, creată pentru cei care prețuiesc confortul natural și senzația de prospețime. Țesătura are un ușor foșnet și o suprafață mată, răcoroasă la atingere și plăcută pentru piele. Ea rămâne netedă și curată chiar și după zeci de spălări, păstrând un aspect îngrijit și moliciunea. Fiecare produs îl coasem manual la Ceadîr-Lunga, cu atenție la detalii, pentru ca așternutul să fie confortabil, durabil și cu adevărat ca acasă.<br /><br />✓ Husa de pilota este prevăzută cu fermoar de la un capăt la altul și cu o clapetă îngrijită care îl ascunde. <br /><br />ⓘ Nuanța țesăturii poate varia ușor din cauza luminii și a setărilor ecranului.",
    descr: '<div style="font-size: 14px;" data-customstyle="yes"></div>',
  },

  // ── Комплект с кантом (2026-12-24, создан в базе мозгом проекта) ──────
  1787848258101: {
    title: "Set de lenjerie cu paspoal",
    text:
      "Set de lenjerie de pat cu paspoal contrastant pe margine: husă de pilotă, cearșaf și două fețe de pernă. 100% bumbac, cusut manual la Ceadîr-Lunga.<br /><br />ⓘ Nuanța țesăturii poate varia ușor din cauza luminii și a setărilor ecranului.",
  },

  // ── Сатин (Satin) ─────────────────────────────────────────────────────
  565706235402: {
    title: "Set de lenjerie de pat",
    text:
      "Lenjeria de pat din 100% bumbac Satin – netedă, moale și cu un luciu nobil. Ea îmbină rezistența cu mătăsositatea, oferind o senzație de confort și de răcoare ușoară. Țesătura satinată, densă, face materialul rezistent la uzură și la spălări frecvente, păstrând forma și intensitatea culorii. Fiecare produs îl coasem manual la Ceadîr-Lunga, cu atenție la detalii, pentru ca așternutul să fie perfect neted, durabil și cu adevărat ca acasă.<br /><br />✓ Husa de pilota este prevăzută cu fermoar de la un capăt la altul și cu o clapetă îngrijită care îl ascunde. <br /><br />ⓘ Nuanța țesăturii poate varia ușor din cauza luminii și a setărilor ecranului.",
    descr:
      '<div style="font-size: 14px;" data-customstyle="yes">Satin</div>',
  },
  442866643102: {
    title: "Cearșaf",
    text:
      "Lenjeria de pat din 100% bumbac Satin – netedă, moale și cu un luciu nobil. Ea îmbină rezistența cu mătăsositatea, oferind o senzație de confort și de răcoare ușoară. Țesătura satinată, densă, face materialul rezistent la uzură și la spălări frecvente, păstrând forma și intensitatea culorii. Fiecare produs îl coasem manual la Ceadîr-Lunga, cu atenție la detalii, pentru ca așternutul să fie perfect neted, durabil și cu adevărat ca acasă.<br /><br />ⓘ Nuanța țesăturii poate varia ușor din cauza luminii și a setărilor ecranului.",
    descr:
      '<div style="font-size: 14px;" data-customstyle="yes">Satin</div>',
  },
  385522014892: {
    title: "Fețe de pernă",
    text:
      "Lenjeria de pat din 100% bumbac Satin – netedă, moale și cu un luciu nobil. Ea îmbină rezistența cu mătăsositatea, oferind o senzație de confort și de răcoare ușoară. Țesătura satinată, densă, face materialul rezistent la uzură și la spălări frecvente, păstrând forma și intensitatea culorii. Fiecare produs îl coasem manual la Ceadîr-Lunga, cu atenție la detalii, pentru ca așternutul să fie perfect neted, durabil și cu adevărat ca acasă.<br /><br />ⓘ Nuanța țesăturii poate varia ușor din cauza luminii și a setărilor ecranului.",
    descr:
      '<div style="font-size: 14px;" data-customstyle="yes">Satin</div>',
  },
  485227950472: {
    title: "Husă de pilota",
    text:
      "Lenjeria de pat din 100% bumbac Satin – netedă, moale și cu un luciu nobil. Ea îmbină rezistența cu mătăsositatea, oferind o senzație de confort și de răcoare ușoară. Țesătura satinată, densă, face materialul rezistent la uzură și la spălări frecvente, păstrând forma și intensitatea culorii. Fiecare produs îl coasem manual la Ceadîr-Lunga, cu atenție la detalii, pentru ca așternutul să fie perfect neted, durabil și cu adevărat ca acasă.<br /><br />✓ Husa de pilota este prevăzută cu fermoar de la un capăt la altul și cu o clapetă îngrijită care îl ascunde. <br /><br />ⓘ Nuanța țesăturii poate varia ușor din cauza luminii și a setărilor ecranului.",
    descr:
      '<div style="font-size: 14px;" data-customstyle="yes">Satin</div>',
  },

  // ── Сатин с принтом (Satin cu imprimeu) ─────────────────────────────
  1787848258002: {
    title: "Husă de pilota",
    text: "Husă de pilota din Satin cu imprimeu: țesătură netedă cu luciu delicat, imprimeu floral mare care își păstrează culoarea după spălări. 100% bumbac, cusută manual la Ceadîr-Lunga.",
  },
  1787848258013: {
    title: "Cearșaf",
    text: "Cearșaf din Satin cu imprimeu. Țesătură netedă, răcoroasă la atingere, imprimeul nu se decolorează. 100% bumbac, cusut manual.",
  },
  1787848258017: {
    title: "Fețe de pernă",
    text: "Fețe de pernă din Satin cu imprimeu, două bucăți în set. Luciu delicat al țesăturii, cusătură îngrijită pe margine. 100% bumbac.",
  },
  1787848258022: {
    title: "Set de lenjerie de pat",
    text: "Set din Satin cu imprimeu: husă de pilota, cearșaf și două fețe de pernă. Țesătură netedă cu luciu delicat, imprimeu floral mare. 100% bumbac, cusut manual la Ceadîr-Lunga.",
  },

  // ── Кухня (Bucătărie — fețe de masă) ────────────────────────────────
  90001: {
    title: "Lavandă",
    text:
      "Față de masă cusută manual din bumbac 100% dens – caldă, plăcută la atingere și rezistentă.<br />Cant frumos finisat, cusătură îngrijită și țesătură naturală, care rezistă la spălări frecvente și își păstrează aspectul mult timp.<br />Fiecare produs îl coasem manual la Ceadîr-Lunga, cu atenție la detalii, pentru ca masa dumneavoastră să arate mereu îngrijită și primitoare.<br />Disponibilă în mai multe dimensiuni – alegeți-o pe cea potrivită pentru masa dumneavoastră.",
  },
  90002: {
    title: "Provence",
    text:
      "Față de masă cusută manual din bumbac 100% dens – caldă, plăcută la atingere și rezistentă.<br />Cant frumos finisat, cusătură îngrijită și țesătură naturală, care rezistă la spălări frecvente și își păstrează aspectul mult timp.<br />Fiecare produs îl coasem manual la Ceadîr-Lunga, cu atenție la detalii, pentru ca masa dumneavoastră să arate mereu îngrijită și primitoare.<br />Disponibilă în mai multe dimensiuni – alegeți-o pe cea potrivită pentru masa dumneavoastră.",
  },
  90003: {
    title: "Château",
    text:
      "Față de masă cusută manual din bumbac 100% dens – caldă, plăcută la atingere și rezistentă.<br />Cant frumos finisat, cusătură îngrijită și țesătură naturală, care rezistă la spălări frecvente și își păstrează aspectul mult timp.<br />Fiecare produs îl coasem manual la Ceadîr-Lunga, cu atenție la detalii, pentru ca masa dumneavoastră să arate mereu îngrijită și primitoare.<br />Disponibilă în mai multe dimensiuni – alegeți-o pe cea potrivită pentru masa dumneavoastră.",
  },
  90004: {
    title: "Grădina de Lămâi",
    text:
      "Față de masă cusută manual din bumbac 100% dens – caldă, plăcută la atingere și rezistentă.<br />Cant frumos finisat, cusătură îngrijită și țesătură naturală, care rezistă la spălări frecvente și își păstrează aspectul mult timp.<br />Fiecare produs îl coasem manual la Ceadîr-Lunga, cu atenție la detalii, pentru ca masa dumneavoastră să arate mereu îngrijită și primitoare.<br />Disponibilă în mai multe dimensiuni – alegeți-o pe cea potrivită pentru masa dumneavoastră.",
  },
  // ── Фартуки (Șorțuri) ──────────────────────────────────────────────
  90011: {
    title: "Lavandă",
    text:
      "Șorț cusut manual din bumbac 100% dens – natural, respirabil și plăcut la atingere.<br />" +
      "Cusătură îngrijită, croială comodă și țesătură rezistentă, care suportă spălări frecvente și își păstrează aspectul mult timp.<br />" +
      "Fiecare produs îl coasem manual la Ceadîr-Lunga, cu atenție la detalii.<br />" +
      "Disponibil în mai multe dimensiuni – alegeți-l pe cel potrivit.<br />" +
      "De asemenea, putem coase la comandă în orice dimensiuni!",
  },
  90012: {
    title: "Provence",
    text:
      "Șorț cusut manual din bumbac 100% dens – natural, respirabil și plăcut la atingere.<br />" +
      "Cusătură îngrijită, croială comodă și țesătură rezistentă, care suportă spălări frecvente și își păstrează aspectul mult timp.<br />" +
      "Fiecare produs îl coasem manual la Ceadîr-Lunga, cu atenție la detalii.<br />" +
      "Disponibil în mai multe dimensiuni – alegeți-l pe cel potrivit.<br />" +
      "De asemenea, putem coase la comandă în orice dimensiuni!",
  },
  90013: {
    title: "Château",
    text:
      "Șorț cusut manual din bumbac 100% dens – natural, respirabil și plăcut la atingere.<br />" +
      "Cusătură îngrijită, croială comodă și țesătură rezistentă, care suportă spălări frecvente și își păstrează aspectul mult timp.<br />" +
      "Fiecare produs îl coasem manual la Ceadîr-Lunga, cu atenție la detalii.<br />" +
      "Disponibil în mai multe dimensiuni – alegeți-l pe cel potrivit.<br />" +
      "De asemenea, putem coase la comandă în orice dimensiuni!",
  },
  90014: {
    title: "Grădina de Lămâi",
    text:
      "Șorț cusut manual din bumbac 100% dens – natural, respirabil și plăcut la atingere.<br />" +
      "Cusătură îngrijită, croială comodă și țesătură rezistentă, care suportă spălări frecvente și își păstrează aspectul mult timp.<br />" +
      "Fiecare produs îl coasem manual la Ceadîr-Lunga, cu atenție la detalii.<br />" +
      "Disponibil în mai multe dimensiuni – alegeți-l pe cel potrivit.<br />" +
      "De asemenea, putem coase la comandă în orice dimensiuni!",
  },
};

// перевод бейджей скидок
export const productMarkRo: Record<string, string> = {
  "Выгода 10%": "Reducere 10%",
  "Выгода 20%": "Reducere 20%",
  "Не промокаемая": "Impermeabilă",
};

// перевод названий опций
export const optionTitleRo: Record<string, string> = {
  Цвет: "Culoare",
  Размер: "Dimensiune",
};

// перевод названий расцветок (printed sateen)
export const colorNameRo: Record<string, string> = {
  "Магнолия": "Magnolia",
  "Эвкалипт": "Eucalipt",
  "Шалфей": "Salvie",
  "Крем": "Crem",
  "Камелия": "Camelie",
};
