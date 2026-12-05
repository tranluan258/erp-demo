import { Fragment, useState } from 'react';
import { useStore } from '../store';
import { dateTime, money } from '../format';

const methodLabel = { cash: 'Tiền mặt', transfer: 'Chuyển khoản', card: 'Thẻ' };

export default function Orders() {
  const { orders, customers, cancelOrder } = useStore();
  const [open, setOpen] = useState<string | null>(null);
  const name = (id: string | null) => customers.find((c) => c.id === id)?.name ?? 'Khách lẻ';
  const total = orders.reduce((s, o) => s + o.total, 0);

  return (
    <div className="page">
      <div className="page-head">
        <h1>Hóa đơn</h1>
        <span className="muted">{orders.length} hóa đơn · Tổng: <b>{money(total)}</b></span>
      </div>
      <div className="card">
        {orders.length === 0 ? (
          <p className="muted">Chưa có hóa đơn nào.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Mã HĐ</th><th>Thời gian</th><th>Khách hàng</th><th>Thanh toán</th><th className="num">Tổng tiền</th><th /></tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <Fragment key={o.id}>
                  <tr className="clickable" onClick={() => setOpen(open === o.id ? null : o.id)}>
                    <td>{o.code}</td>
                    <td>{dateTime(o.createdAt)}</td>
                    <td>{name(o.customerId)}</td>
                    <td>{methodLabel[o.method]}</td>
                    <td className="num">{money(o.total)}</td>
                    <td className="actions">
                      <button
                        className="danger"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm(`Hủy hóa đơn ${o.code}? Tồn kho sẽ được hoàn lại.`)) cancelOrder(o.id);
                        }}
                      >Hủy</button>
                    </td>
                  </tr>
                  {open === o.id && (
                    <tr className="detail">
                      <td colSpan={6}>
                        {o.lines.map((l) => (
                          <div key={l.productId} className="detail-line">
                            <span>{l.name} × {l.qty}</span><span>{money(l.price * l.qty)}</span>
                          </div>
                        ))}
                        {o.discount > 0 && <div className="detail-line"><span>Giảm giá</span><span>−{money(o.discount)}</span></div>}
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
