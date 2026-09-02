/**
 * Районы Молдовы для формы заказа.
 *
 * FAN Courier требует район и населённый пункт обязательно — без них курьерская
 * заявка не создаётся, и менеджеру приходится перезванивать клиенту. Улица
 * обязательна только там, где она есть: в сёлах достаточно района и села.
 *
 * Значение `id` — то, что уходит в заказ и в уведомление. Оно написано латиницей
 * без диакритики намеренно: в кабинете FAN Courier диакритика запрещена
 * («NU UTILIZAȚI DIACRITICE ÎN APLICAȚIE»), а так строку можно копировать в
 * панель как есть.
 *
 * `ru` и `ro` — то, что видит покупатель в своём языке.
 */

export type Raion = {
  /** Латиница без диакритики — для копирования в панель FAN Courier. */
  id: string;
  ru: string;
  ro: string;
};

export const RAIONS: Raion[] = [
  { id: "Chisinau", ru: "Кишинёв (муниципий)", ro: "Chișinău (municipiu)" },
  { id: "Balti", ru: "Бельцы (муниципий)", ro: "Bălți (municipiu)" },
  { id: "UTA Gagauzia", ru: "Гагаузия (АТО)", ro: "UTA Găgăuzia" },
  { id: "Anenii Noi", ru: "Анений Ной", ro: "Anenii Noi" },
  { id: "Basarabeasca", ru: "Басарабяска", ro: "Basarabeasca" },
  { id: "Briceni", ru: "Бричаны", ro: "Briceni" },
  { id: "Cahul", ru: "Кагул", ro: "Cahul" },
  { id: "Calarasi", ru: "Кэлэраши", ro: "Călărași" },
  { id: "Cantemir", ru: "Кантемир", ro: "Cantemir" },
  { id: "Causeni", ru: "Каушаны", ro: "Căușeni" },
  { id: "Cimislia", ru: "Чимишлия", ro: "Cimișlia" },
  { id: "Criuleni", ru: "Криуляны", ro: "Criuleni" },
  { id: "Donduseni", ru: "Дондюшаны", ro: "Dondușeni" },
  { id: "Drochia", ru: "Дрокия", ro: "Drochia" },
  { id: "Dubasari", ru: "Дубоссары", ro: "Dubăsari" },
  { id: "Edinet", ru: "Единец", ro: "Edineț" },
  { id: "Falesti", ru: "Фалешты", ro: "Fălești" },
  { id: "Floresti", ru: "Флорешты", ro: "Florești" },
  { id: "Glodeni", ru: "Глодяны", ro: "Glodeni" },
  { id: "Hincesti", ru: "Хынчешты", ro: "Hîncești" },
  { id: "Ialoveni", ru: "Яловены", ro: "Ialoveni" },
  { id: "Leova", ru: "Леова", ro: "Leova" },
  { id: "Nisporeni", ru: "Ниспорены", ro: "Nisporeni" },
  { id: "Ocnita", ru: "Окница", ro: "Ocnița" },
  { id: "Orhei", ru: "Орхей", ro: "Orhei" },
  { id: "Rezina", ru: "Резина", ro: "Rezina" },
  { id: "Riscani", ru: "Рышканы", ro: "Rîșcani" },
  { id: "Singerei", ru: "Сынжерей", ro: "Sîngerei" },
  { id: "Soroca", ru: "Сорока", ro: "Soroca" },
  { id: "Straseni", ru: "Стрэшены", ro: "Strășeni" },
  { id: "Soldanesti", ru: "Шолданешты", ro: "Șoldănești" },
  { id: "Stefan Voda", ru: "Штефан-Водэ", ro: "Ștefan Vodă" },
  { id: "Taraclia", ru: "Тараклия", ro: "Taraclia" },
  { id: "Telenesti", ru: "Теленешты", ro: "Telenești" },
  { id: "Ungheni", ru: "Унгены", ro: "Ungheni" },
];

/** Подпись района на нужном языке; на неизвестном id возвращает сам id. */
export function raionLabel(id: string, lang: "ru" | "ro"): string {
  const found = RAIONS.find((r) => r.id === id);
  if (!found) return id;
  return lang === "ro" ? found.ro : found.ru;
}
