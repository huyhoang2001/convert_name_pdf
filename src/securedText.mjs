export const RECENT_DAYS = 30;
export const FREQUENT_THRESHOLD = 5;
export const upperText = value => String(value ?? '').toLocaleUpperCase('vi');
export const foldSecuredText = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('vi').replace(/đ/g, 'd').trim().replace(/\s+/g, ' ');
export const validSecuredNumber = value => /^\d+$/.test(String(value)) && Number.isSafeInteger(Number(value)) && Number(value) >= 1 && Number(value) <= 999999;
export const duplicateSecuredNumbers = rows => {
  const counts = new Map();
  for (const row of rows) if (validSecuredNumber(row.number)) counts.set(Number(row.number), (counts.get(Number(row.number)) ?? 0) + 1);
  return new Set([...counts].filter(([, count]) => count > 1).map(([number]) => number));
};
export const insertSecuredRow = (rows, row) => {
  const number = Number(row.number);
  let index = rows.findIndex(item => Number(item.number) > number);
  if (index < 0) index = rows.length;
  return [...rows.slice(0, index), row, ...rows.slice(index)];
};
const dateKey = value => /^\d{4}-\d{2}-\d{2}$/.test(String(value)) ? String(value) : '';
const uniqueByKey = values => {
  const map = new Map();
  for (const value of values) {
    const key = foldSecuredText(value.text);
    if (key && !map.has(key)) map.set(key, { ...value, key });
  }
  return [...map.values()];
};
export const securedContractSuggestions = (sheets, query = '', today = new Date()) => {
  const recentStart = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (RECENT_DAYS - 1));
  const startKey = `${recentStart.getFullYear()}-${String(recentStart.getMonth() + 1).padStart(2, '0')}-${String(recentStart.getDate()).padStart(2, '0')}`;
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const all = sheets.flatMap(sheet => (sheet.rows ?? []).filter(row => row.contractType?.trim()).map((row, order) => ({ text: upperText(row.contractType.trim()), date: dateKey(row.date), order })));
  const distinct = uniqueByKey(all);
  const stats = new Map();
  for (const item of all) {
    if (!item.date || item.date < startKey || item.date > todayKey) continue;
    const current = stats.get(foldSecuredText(item.text)) ?? { count: 0, latest: item.date, text: item.text };
    current.count++;
    if (item.date > current.latest || item.date === current.latest && item.order >= (current.order ?? -1)) { current.latest = item.date; current.text = item.text; current.order = item.order; }
    stats.set(foldSecuredText(item.text), current);
  }
  const frequentKeys = new Set([...stats].filter(([, value]) => value.count >= FREQUENT_THRESHOLD).sort(([ka,a],[kb,b]) => b.count-a.count || b.latest.localeCompare(a.latest) || a.text.localeCompare(b.text,'vi',{sensitivity:'base'})).slice(0,5).map(([key]) => key));
  const compare = (a,b) => a.text.localeCompare(b.text,'vi',{sensitivity:'base'});
  const frequent = distinct.filter(item => frequentKeys.has(item.key)).map(item => ({ ...item, ...(stats.get(item.key) ?? {}) })).sort((a,b) => b.count-a.count || b.latest.localeCompare(a.latest) || compare(a,b));
  const rest = distinct.filter(item => !frequentKeys.has(item.key)).sort(compare);
  const foldedQuery = foldSecuredText(query);
  const filter = list => foldedQuery ? list.filter(item => foldSecuredText(item.text).includes(foldedQuery)) : list;
  return { frequent: filter(frequent.slice(0,5)), all: filter(rest) };
};
export const normalizedNotary = value => upperText(String(value ?? '').trim().replace(/\s+/g, ' '));
