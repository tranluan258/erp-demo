import type { Customer, Product } from './types';

export const seedProducts: Product[] = [
  { id: 'p1', sku: 'SP001', name: 'Cà phê sữa đá', category: 'Đồ uống', price: 29000, cost: 12000, stock: 120 },
  { id: 'p2', sku: 'SP002', name: 'Trà đào cam sả', category: 'Đồ uống', price: 39000, cost: 15000, stock: 80 },
  { id: 'p3', sku: 'SP003', name: 'Bạc xỉu', category: 'Đồ uống', price: 32000, cost: 13000, stock: 60 },
  { id: 'p4', sku: 'SP004', name: 'Nước suối 500ml', category: 'Đồ uống', price: 10000, cost: 4000, stock: 200 },
  { id: 'p5', sku: 'SP005', name: 'Bánh mì thịt', category: 'Đồ ăn', price: 25000, cost: 11000, stock: 40 },
  { id: 'p6', sku: 'SP006', name: 'Bánh croissant', category: 'Đồ ăn', price: 35000, cost: 16000, stock: 8 },
  { id: 'p7', sku: 'SP007', name: 'Bánh flan', category: 'Tráng miệng', price: 18000, cost: 7000, stock: 30 },
  { id: 'p8', sku: 'SP008', name: 'Sữa chua nếp cẩm', category: 'Tráng miệng', price: 22000, cost: 9000, stock: 5 },
];

export const seedCustomers: Customer[] = [
  { id: 'c1', name: 'Nguyễn Văn An', phone: '0901234567' },
  { id: 'c2', name: 'Trần Thị Bình', phone: '0912345678' },
];
