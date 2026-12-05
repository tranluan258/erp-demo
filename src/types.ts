export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  cost: number;
  stock: number;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
}

export interface OrderLine {
  productId: string;
  name: string;
  price: number;
  qty: number;
}

export interface Order {
  id: string;
  code: string;
  createdAt: string;
  customerId: string | null;
  lines: OrderLine[];
  discount: number;
  total: number;
  paid: number;
  method: 'cash' | 'transfer' | 'card';
}
