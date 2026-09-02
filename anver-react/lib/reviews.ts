/**
 * Отзывы — скриншоты реальных переписок с клиентами.
 *
 * Формат выбран сознательно: не пересказ своими словами, а сам разговор. Такое
 * не подделаешь «красиво», и читается оно как чужое мнение, а не как реклама.
 *
 * Что важно помнить при добавлении нового отзыва:
 *
 * 1. Клиент должен дать разрешение. Люди писали в личной переписке, а не для
 *    публикации. Разрешение на эти пять получено владельцем.
 * 2. Скриншот обрезается: снимается шапка мессенджера с аватаркой, фамилией и
 *    статусом «был в сети», снимается строка ввода снизу, снимается всё, что не
 *    относится к отзыву — в одном из исходников выше по переписке обсуждались
 *    закупочные цены.
 * 3. Имя в подписи — только имя, без фамилии. Оно берётся отсюда, а не с картинки.
 * 4. Рейтинга нет и быть не должно: никто из клиентов оценку не ставил, пять
 *    звёзд у всех читались бы как выдумка.
 *
 * `alt` описывает содержимое скриншота для тех, кто картинку не увидит, и
 * заодно даёт поисковику текст отзыва. `textRu`/`textRo` — та же цитата обычным
 * текстом: она нужна для JSON-LD и как запасной вариант, если картинка не
 * загрузится.
 *
 * Скрипты обрезки — в `../../tools/fabric-mockup/`, готовые файлы лежат в
 * Supabase Storage, `uploads/reviews/`.
 */

export type Review = {
  id: string;
  /** Только имя, без фамилии. Пустая строка — подпись не выводится. */
  name: string;
  /** Имя латиницей для румынской версии. Без него на RO подпись остаётся кириллицей. */
  nameRo?: string;
  city?: string;
  /** Скриншот переписки, обрезанный от персональных данных. */
  image: string;
  /** Цитата обычным текстом — для JSON-LD и как подпись к картинке. */
  textRu: string;
  textRo: string;
  /** Альтернативный текст картинки. */
  altRu: string;
  altRo: string;
  date?: string;
};

const BASE =
  "https://zlnwlaubmcmhbwqkchzq.supabase.co/storage/v1/object/public/anver-images/uploads/reviews/";

export const reviews: Review[] = [
  {
    id: "natalia",
    name: "Наталья",
    nameRo: "Natalia",
    image: `${BASE}natalia.jpg`,
    textRu: "Вера, прелесть, нет слов! Очень нежный цвет!",
    textRo: "Vera, e o frumusețe, nu am cuvinte! O culoare foarte delicată!",
    altRu:
      "Скриншот переписки: фотография застеленной кровати и сообщение «Вера прелесть, нет слов!!! Очень нежный цвет!!!»",
    altRo:
      "Captură din conversație: fotografia patului aranjat și mesajul „Vera, e o frumusețe, nu am cuvinte! O culoare foarte delicată!”",
  },
  {
    id: "anisoara",
    name: "Анишоара",
    nameRo: "Anișoara",
    image: `${BASE}anisoara.jpg`,
    textRu: "Спасибо большое! Всё красиво",
    textRo: "Mulțumesc mult! Totul e frumos",
    altRu:
      "Скриншот переписки: три фотографии застеленной кровати и сообщение «Спасибо большое! Все красиво»",
    altRo:
      "Captură din conversație: trei fotografii ale patului aranjat și mesajul „Mulțumesc mult! Totul e frumos”",
  },
  {
    id: "diana",
    name: "Диана",
    nameRo: "Diana",
    image: `${BASE}diana.jpg`,
    textRu: "Вот так получилось. Спасибо",
    textRo: "Uite cum a ieșit. Mulțumesc",
    altRu:
      "Скриншот переписки: фотографии детской двухъярусной кровати и сообщение «Вот так получилось. Спасибо»",
    altRo:
      "Captură din conversație: fotografii ale patului supraetajat pentru copii și mesajul „Uite cum a ieșit. Mulțumesc”",
  },
  {
    id: "anonim",
    // TODO: владелец подставит имя — на скриншоте его не видно
    name: "",
    image: `${BASE}anonim.jpg`,
    textRu: "Спасибо большое за такую красоту",
    textRo: "Mulțumesc mult pentru atâta frumusețe",
    altRu:
      "Скриншот переписки: фотография застеленной кровати и сообщение «Спасибо большое за такую красоту»",
    altRo:
      "Captură din conversație: fotografia patului aranjat și mesajul „Mulțumesc mult pentru atâta frumusețe”",
  },
  {
    id: "expo",
    // TODO: владелец подставит имя клиентки с выставки
    name: "",
    image: `${BASE}expo.jpg`,
    textRu: "Не выдержала, приехала, простирала и постелила",
    textRo: "Nu am mai rezistat: am venit, am spălat și am aranjat patul",
    altRu:
      "Скриншот переписки: фотографии застеленных кроватей и сообщение «Не выдержала приехала простирала и постелила»",
    altRo:
      "Captură din conversație: fotografii ale paturilor aranjate și mesajul „Nu am mai rezistat: am venit, am spălat și am aranjat patul”",
  },
];
