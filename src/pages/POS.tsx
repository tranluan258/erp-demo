import { useMemo, useState } from 'react';
import { useStore } from '../store';
import { money, orderSubtotal } from '../format';
import type { Order, OrderLine } from '../types';

export default function POS() {
  const { products, customers, createOrder } = useStore();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('Tất cả');
  const [cart, setCart] = useState<OrderLine[]>([]);
  const [customerId, setCustomerId] = useState<string>('');
  const [discount, setDiscount] = useState(0);
  const [paid, setPaid] = useState<number | ''>('');
  const [method, setMethod] = useState<Order['method']>('cash');
  const [receipt, setReceipt] = useState<Order | null>(null);

  const cats = ['Tất cả', ...new Set(products.map((p) => p.category))];
  const list = useMemo(
    () =>
      products.filter(
        (p) =>
          (cat === 'Tất cả' || p.category === cat) &&
          (p.name.toLowerCase().includes(q.toLowerCase()) || p.sku.toLowerCase().includes(q.toLowerCase())),
      ),
    [products, q, cat],
  );

  const stockOf = (id: string) => products.find((p) => p.id === id)?.stock ?? 0;

  const add = (id: string) => {
    const p = products.find((x) => x.id === id)!;
    setCart((c) => {
      const line = c.find((l) => l.productId === id);
      if ((line?.qty ?? 0) >= p.stock) return c;
      return line
        ? c.map((l) => (l.productId === id ? { ...l, qty: l.qty + 1 } : l))
        : [...c, { productId: id, name: p.name, price: p.price, qty: 1 }];
    });
  };

  const setQty = (id: string, qty: number) =>
    setCart((c) =>
      qty <= 0
        ? c.filter((l) => l.productId !== id)
        : c.map((l) => (l.productId === id ? { ...l, qty: Math.min(qty, stockOf(id)) } : l)),
    );

  const subtotal = orderSubtotal(cart);
  const total = Math.max(0, subtotal - discount);
  const paidAmount = paid === '' ? total : paid;
  const change = paidAmount - total;

  const checkout = () => {
    if (!cart.length || paidAmount < total) return;
    const order = createOrder({
      customerId: customerId || null,
      lines: cart,
      discount,
      total,
      paid: paidAmount,
      method,
    });
    setReceipt(order);
    setCart([]);
    setDiscount(0);
    setPaid('');
    setCustomerId('');
  };

  return (
    <div className="pos">
      <div className="pos-products">
        <input className="search" placeholder="Tìm theo tên hoặc mã hàng (F3)" value={q} onChange={(e) => setQ(e.target.value)} autoFocus />
        <div className="chips">
          {cats.map((c) => (
            <button key={c} className={c === cat ? 'chip active' : 'chip'} onClick={() => setCat(c)}>{c}</button>
          ))}
        </div>
        <div className="tiles">
          {list.map((p) => (
            <button key={p.id} className="tile" disabled={p.stock <= 0} onClick={() => add(p.id)}>
              <span className="tile-name">{p.name}</span>
              <span className="tile-price">{money(p.price)}</span>
              <small className={p.stock <= 10 ? 'warn' : 'muted'}>Tồn: {p.stock}</small>
            </button>
          ))}
          {list.length === 0 && <p className="muted">Không tìm thấy hàng hóa.</p>}
        </div>
      </div>

      <aside className="pos-cart">
        <select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
          <option value="">Khách lẻ</option>
          {customers.map((c) => <option key={c.id} value={c.id}>{c.name} – {c.phone}</option>)}
        </select>

        <div className="cart-lines">
          {cart.length === 0 && <p className="muted center">Chọn hàng hóa để thêm vào đơn</p>}
          {cart.map((l) => (
            <div key={l.productId} className="cart-line">
              <div>
                <div>{l.name}</div>
                <small className="muted">{money(l.price)}</small>
              </div>
              <div className="qty">
                <button onClick={() => setQty(l.productId, l.qty - 1)}>−</button>
                <input type="number" value={l.qty} onChange={(e) => setQty(l.productId, Number(e.target.value))} />
                <button onClick={() => setQty(l.productId, l.qty + 1)}>+</button>
              </div>
              <b>{money(l.price * l.qty)}</b>
            </div>
          ))}
        </div>

        <div className="summary">
          <div><span>Tổng tiền hàng</span><b>{money(subtotal)}</b></div>
          <div><span>Giảm giá</span><input type="number" min={0} value={discount || ''} onChange={(e) => setDiscount(Number(e.target.value))} placeholder="0" /></div>
          <div className="total"><span>Khách cần trả</span><b>{money(total)}</b></div>
          <div>
            <span>Thanh toán</span>
            <select value={method} onChange={(e) => setMethod(e.target.value as Order['method'])}>
              <option value="cash">Tiền mặt</option>
              <option value="transfer">Chuyển khoản</option>
              <option value="card">Thẻ</option>
            </select>
          </div>
          <div><span>Khách đưa</span><input type="number" min={0} value={paid} onChange={(e) => setPaid(e.target.value === '' ? '' : Number(e.target.value))} placeholder={String(total)} /></div>
          <div><span>Tiền thừa</span><b className={change < 0 ? 'warn' : ''}>{money(change)}</b></div>
        </div>
        <button className="primary big" disabled={!cart.length || change < 0} onClick={checkout}>Thanh toán</button>
      </aside>

      {receipt && (
        <div className="modal" onClick={() => setReceipt(null)}>
          <div className="modal-body receipt" onClick={(e) => e.stopPropagation()}>
            <h2>✅ Thanh toán thành công</h2>
            <p className="muted">{receipt.code} · {new Date(receipt.createdAt).toLocaleString('vi-VN')}</p>
            <table>
              <tbody>
                {receipt.lines.map((l) => (
                  <tr key={l.productId}><td>{l.name} × {l.qty}</td><td className="num">{money(l.qty * l.price)}</td></tr>
                ))}
                {receipt.discount > 0 && <tr><td>Giảm giá</td><td className="num">−{money(receipt.discount)}</td></tr>}
                <tr className="total"><td>Tổng cộng</td><td className="num">{money(receipt.total)}</td></tr>
                <tr><td>Khách đưa</td><td className="num">{money(receipt.paid)}</td></tr>
                <tr><td>Tiền thừa</td><td className="num">{money(receipt.paid - receipt.total)}</td></tr>
              </tbody>
            </table>
            <div className="row">
              <button onClick={() => window.print()}>In hóa đơn</button>
              <button className="primary" onClick={() => setReceipt(null)}>Đơn mới</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
