import { useState } from 'react';
import { useStore } from '../store';
import { money, uid } from '../format';
import type { Product } from '../types';

const empty = (): Product => ({ id: '', sku: '', name: '', category: '', price: 0, cost: 0, stock: 0 });

export default function Products() {
  const { products, saveProduct, deleteProduct } = useStore();
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<Product | null>(null);

  const list = products.filter((p) => `${p.sku} ${p.name} ${p.category}`.toLowerCase().includes(q.toLowerCase()));
  const stockValue = products.reduce((s, p) => s + p.cost * p.stock, 0);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const id = editing.id || uid();
    const sku = editing.sku || `SP${String(products.length + 1).padStart(3, '0')}`;
    saveProduct({ ...editing, id, sku });
    setEditing(null);
  };

  const field = (k: keyof Product, label: string, type = 'text') => (
    <label>
      {label}
      <input
        type={type}
        required={k === 'name'}
        value={editing![k] as string | number}
        onChange={(e) => setEditing({ ...editing!, [k]: type === 'number' ? Number(e.target.value) : e.target.value })}
      />
    </label>
  );

  return (
    <div className="page">
      <div className="page-head">
        <h1>Hàng hóa</h1>
        <button className="primary" onClick={() => setEditing(empty())}>+ Thêm hàng hóa</button>
      </div>
      <div className="toolbar">
        <input className="search" placeholder="Tìm hàng hóa..." value={q} onChange={(e) => setQ(e.target.value)} />
        <span className="muted">{products.length} mặt hàng · Giá trị tồn: <b>{money(stockValue)}</b></span>
      </div>
      <div className="card">
        <table>
          <thead>
            <tr><th>Mã</th><th>Tên hàng</th><th>Nhóm</th><th className="num">Giá vốn</th><th className="num">Giá bán</th><th className="num">Tồn kho</th><th /></tr>
          </thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id}>
                <td>{p.sku}</td>
                <td>{p.name}</td>
                <td>{p.category}</td>
                <td className="num">{money(p.cost)}</td>
                <td className="num">{money(p.price)}</td>
                <td className={`num ${p.stock <= 10 ? 'warn' : ''}`}>{p.stock}</td>
                <td className="actions">
                  <button onClick={() => setEditing(p)}>Sửa</button>
                  <button className="danger" onClick={() => confirm(`Xóa "${p.name}"?`) && deleteProduct(p.id)}>Xóa</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="modal" onClick={() => setEditing(null)}>
          <form className="modal-body form" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
            <h2>{editing.id ? 'Sửa hàng hóa' : 'Thêm hàng hóa'}</h2>
            {field('sku', 'Mã hàng (tự sinh nếu bỏ trống)')}
            {field('name', 'Tên hàng *')}
            {field('category', 'Nhóm hàng')}
            <div className="row">
              {field('cost', 'Giá vốn', 'number')}
              {field('price', 'Giá bán', 'number')}
              {field('stock', 'Tồn kho', 'number')}
            </div>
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
