/**
 * Телефон Молдовы: +373 и 8 цифр (мобильные начинаются с 6 или 7, городские с 2 или 3).
 * Принимает «+373 60 123 456», «060123456», «60123456». Возвращает номер в виде
 * «+373 60 123 456» или null, если номер не похож на молдавский.
 */
export function normalizeMdPhone(value: string): string | null {
  const d = value.replace(/\D/g, "");
  let local: string | null = null;
  if (d.length === 11 && d.startsWith("373")) local = d.slice(3);
  else if (d.length === 9 && d.startsWith("0")) local = d.slice(1);
  else if (d.length === 8) local = d;
  if (!local || !/^[2-7]\d{7}$/.test(local)) return null;
  return `+373 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5)}`;
}
