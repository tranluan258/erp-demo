import { useState } from 'react';
import { useStore } from '../store';
import { money, uid } from '../format';
import type { Customer } from '../types';

export default function Customers() {
  const { customers, orders, saveCustomer, deleteCustomer } = useStore();
  const [editing, setEditing] = useState<Customer | null>(null);

  const stats = (id: string) => {
    const mine = orders.filter((o) => o.customerId === id);
    return { count: mine.length, spent: mine.reduce((s, o) => s + o.total, 0) };
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    saveCustomer({ ...editing, id: editing.id || uid() });
    setEditing(null);
  };

  return (
    <div className="page">
      <div className="page-head">
        <h1>Khách hàng</h1>
        <button className="primary" onClick={() => setEditing({ id: '', name: '', phone: '' })}>+ Thêm khách hàng</button>
      </div>
      <div className="card">
        <table>
          <thead><tr><th>Tên khách hàng</th><th>Điện thoại</th><th className="num">Số đơn</th><th className="num">Tổng chi tiêu</th><th /></tr></thead>
          <tbody>
            {customers.map((c) => {
              const s = stats(c.id);
              return (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td>{c.phone}</td>
                  <td className="num">{s.count}</td>
                  <td className="num">{money(s.spent)}</td>
                  <td className="actions">
                    <button onClick={() => setEditing(c)}>Sửa</button>
                    <button className="danger" onClick={() => confirm(`Xóa "${c.name}"?`) && deleteCustomer(c.id)}>Xóa</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="modal" onClick={() => setEditing(null)}>
          <form className="modal-body form" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
            <h2>{editing.id ? 'Sửa khách hàng' : 'Thêm khách hàng'}</h2>
            <label>Tên khách hàng *<input required value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></label>
            <label>Điện thoại<input value={editing.phone} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} /></label>
            <div className="row end">
              <button type="button" onClick={() => setEditing(null)}>Hủy</button>
              <button className="primary" type="submit">Lưu</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
