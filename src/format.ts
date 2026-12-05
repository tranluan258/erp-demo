const vnd = new Intl.NumberFormat('vi-VN');

export const money = (n: number) => `${vnd.format(Math.round(n))}₫`;

export const dateTime = (iso: string) =>
  new Date(iso).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });

export const uid = () => Math.random().toString(36).slice(2, 10);

export const isToday = (iso: string) => new Date(iso).toDateString() === new Date().toDateString();

export const orderSubtotal = (lines: { price: number; qty: number }[]) =>
  lines.reduce((s, l) => s + l.price * l.qty, 0);
