import { NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { useStore } from './store';
import Dashboard from './pages/Dashboard';
import POS from './pages/POS';
import Products from './pages/Products';
import Orders from './pages/Orders';
import Customers from './pages/Customers';

const nav = [
  { to: '/', label: 'Tổng quan', icon: '📊' },
  { to: '/pos', label: 'Bán hàng', icon: '🛒' },
  { to: '/products', label: 'Hàng hóa', icon: '📦' },
  { to: '/orders', label: 'Hóa đơn', icon: '🧾' },
  { to: '/customers', label: 'Khách hàng', icon: '👥' },
];

export default function App() {
  const { resetData } = useStore();
  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">🏪 Shop Mini</div>
        <nav>
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === '/'}>
              <span>{n.icon}</span> {n.label}
            </NavLink>
          ))}
        </nav>
        <button
          className="ghost"
          onClick={() => confirm('Xóa toàn bộ dữ liệu và khôi phục dữ liệu mẫu?') && resetData()}
        >Dữ liệu mẫu</button>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/pos" element={<POS />} />
          <Route path="/products" element={<Products />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
}
