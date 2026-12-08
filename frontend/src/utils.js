// Статусы в отображении (как на скриншотах ТИУ)
export const STATUS_META = {
  active: { label: 'Активна', tone: 'red' },
  review: { label: 'На проверке', tone: 'yellow' },
  closed: { label: 'Закрыта', tone: 'green' },
};

export const WAITING = { label: 'Ожидает', tone: 'gray' };

// Дата YYYY-MM-DD -> ДД.ММ.ГГГГ
export function formatDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return `${d}.${m}.${y}`;
}

// Сколько дней осталось до дедлайна (отрицательное — просрочен)
export function daysLeft(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const deadline = new Date(y, m - 1, d);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((deadline - today) / 86400000);
}

// Дедлайн «приближается», если осталось не больше 3 дней (включая просроченные)
export function isUrgent(iso) {
  return daysLeft(iso) <= 3;
}

export function pluralDays(n) {
  const abs = Math.abs(n) % 100;
  const last = abs % 10;
  if (abs > 10 && abs < 20) return 'дней';
  if (last === 1) return 'день';
  if (last >= 2 && last <= 4) return 'дня';
  return 'дней';
}

// Список типов задолженностей и работ — из ТЗ
export const DEBT_TYPES = [
  'Не сдан экзамен',
  'Не зачтена лабораторная',
  'Не сдан курсовой проект',
];

export const WORK_TYPES = ['Лабораторная работа', 'Курсовая работа', 'Контрольная работа', 'Экзамен'];
