# Shop Mini – Quản lý bán hàng

A simple point-of-sale / retail management web app inspired by Vietnamese POS tools.
Built with React + TypeScript + Vite. All data is stored in the browser (localStorage).

## Features
- **Tổng quan (Dashboard)** – today's revenue, orders, gross profit, 7-day revenue chart, best sellers, low-stock alerts
- **Bán hàng (POS)** – search/filter products, cart with quantities, discount, payment method, change calculation, printable receipt; stock is deducted automatically
- **Hàng hóa (Products)** – add / edit / delete products, cost & sale price, stock levels, inventory value
- **Hóa đơn (Orders)** – order history with line details; cancelling an order restores stock
- **Khách hàng (Customers)** – customer list with order count and total spend

## Run locally
```bash
npm install
npm run dev
```

## Deploy
Deployed on Vercel (`vercel.json` rewrites all routes to `index.html` for client-side routing).
