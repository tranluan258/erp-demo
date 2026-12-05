import { Link } from 'react-router-dom';
import { useStore } from '../store';
import { isToday, money } from '../format';

export default function Dashboard() {
  const { orders, products } = useStore();
  const today = orders.filter((o) => isToday(o.createdAt));
  const revenue = today.reduce((s, o) => s + o.total, 0);
  const costMap = new Map(products.map((p) => [p.id, p.cost]));
  const profit = today.reduce(
    (s, o) => s + o.total - o.lines.reduce((c, l) => c + (costMap.get(l.productId) ?? 0) * l.qty, 0),
    0,
  );
  const lowStock = products.filter((p) => p.stock <= 10);

  const sold = new Map<string, { name: string; qty: number }>();
  for (const o of orders)
    for (const l of o.lines) {
      const cur = sold.get(l.productId) ?? { name: l.name, qty: 0 };
      sold.set(l.productId, { name: l.name, qty: cur.qty + l.qty });
    }
  const top = [...sold.values()].sort((a, b) => b.qty - a.qty).slice(0, 5);
  const maxQty = top[0]?.qty ?? 1;

  // revenue last 7 days
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = d.toDateString();
    return {
      label: d.toLocaleDateString('vi-VN', { weekday: 'short', day: '2-digit' }),
      value: orders.filter((o) => new Date(o.createdAt).toDateString() === key).reduce((s, o) => s + o.total, 0),
    };
  });
  const maxDay = Math.max(1, ...days.map((d) => d.value));

  return (
    <div className="page">
      <h1>Tổng quan hôm nay</h1>
      <div className="stats">
        <div className="stat"><span>Doanh thu</span><strong>{money(revenue)}</strong></div>
        <div className="stat"><span>Đơn hàng</span><strong>{today.length}</strong></div>
        <div className="stat"><span>Lợi nhuận gộp</span><strong>{money(profit)}</strong></div>
        <div className="stat"><span>Sắp hết hàng</span><strong className={lowStock.length ? 'warn' : ''}>{lowStock.length}</strong></div>
      </div>

      <div className="grid2">
        <section className="card">
          <h2>Doanh thu 7 ngày</h2>
          <div className="bars">
            {days.map((d) => (
              <div key={d.label} className="bar-col" title={money(d.value)}>
                <div className="bar" style={{ height: `${(d.value / maxDay) * 100}%` }} />
                <small>{d.label}</small>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <h2>Bán chạy nhất</h2>
          {top.length === 0 && <p className="muted">Chưa có đơn hàng. <Link to="/pos">Bán hàng ngay →</Link></p>}
          {top.map((t) => (
            <div key={t.name} className="hbar">
              <span>{t.name}</span>
              <div><div style={{ width: `${(t.qty / maxQty) * 100}%` }} /></div>
              <b>{t.qty}</b>
            </div>
          ))}
        </section>
      </div>

      {lowStock.length > 0 && (
        <section className="card">
          <h2>Cảnh báo tồn kho</h2>
          <table>
            <thead><tr><th>Mã</th><th>Tên hàng</th><th className="num">Tồn</th></tr></thead>
            <tbody>
              {lowStock.map((p) => (
                <tr key={p.id}><td>{p.sku}</td><td>{p.name}</td><td className="num warn">{p.stock}</td></tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
