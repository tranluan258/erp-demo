import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { seedCustomers, seedProducts } from './seed';
import type { Customer, Order, Product } from './types';
import { uid } from './format';

interface Data {
  products: Product[];
  customers: Customer[];
  orders: Order[];
}

interface Store extends Data {
  saveProduct: (p: Product) => void;
  deleteProduct: (id: string) => void;
  saveCustomer: (c: Customer) => void;
  deleteCustomer: (id: string) => void;
  createOrder: (o: Omit<Order, 'id' | 'code' | 'createdAt'>) => Order;
  cancelOrder: (id: string) => void;
  resetData: () => void;
}

const KEY = 'shopmini-data-v1';
const initial = (): Data => ({ products: seedProducts, customers: seedCustomers, orders: [] });

function load(): Data {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as Data;
  } catch {
    /* ignore corrupt data */
  }
  return initial();
}

const Ctx = createContext<Store | null>(null);

const upsert = <T extends { id: string }>(list: T[], item: T) =>
  list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item];

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Data>(load);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(data));
  }, [data]);

  const store: Store = {
    ...data,
    saveProduct: (p) => setData((d) => ({ ...d, products: upsert(d.products, p) })),
    deleteProduct: (id) => setData((d) => ({ ...d, products: d.products.filter((p) => p.id !== id) })),
    saveCustomer: (c) => setData((d) => ({ ...d, customers: upsert(d.customers, c) })),
    deleteCustomer: (id) => setData((d) => ({ ...d, customers: d.customers.filter((c) => c.id !== id) })),
    createOrder: (o) => {
      const order: Order = {
        ...o,
        id: uid(),
        code: `HD${String(data.orders.length + 1).padStart(5, '0')}`,
        createdAt: new Date().toISOString(),
      };
      setData((d) => ({
        ...d,
        orders: [order, ...d.orders],
        products: d.products.map((p) => {
          const line = order.lines.find((l) => l.productId === p.id);
          return line ? { ...p, stock: p.stock - line.qty } : p;
        }),
      }));
      return order;
    },
    cancelOrder: (id) =>
      setData((d) => {
        const order = d.orders.find((o) => o.id === id);
        if (!order) return d;
        return {
          ...d,
          orders: d.orders.filter((o) => o.id !== id),
          products: d.products.map((p) => {
            const line = order.lines.find((l) => l.productId === p.id);
            return line ? { ...p, stock: p.stock + line.qty } : p;
          }),
        };
      }),
    resetData: () => setData(initial()),
  };

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside StoreProvider');
  return s;
}
