# Trading Portfolio Frontend

A React app for managing and viewing stock trading orders.

## Getting Started

1. **Install dependencies:**
   ```sh
   npm install
   ```

2. **Set up environment:**
   - Copy `.env.example` to `.env` and set your backend API URL if needed.

3. **Run the app in development:**
   ```sh
   npm run dev
   ```
   Open [http://localhost:5173](http://localhost:5173) in your browser.

## Main Components

- **App.jsx** — Main application logic and state.
- **components/NavBar/Header.jsx** — Top navigation bar with logo.
- **components/Orders/Order.jsx** — Main order table, create, and filter panel.
- **components/Orders/OrderTableRow.jsx** — Displays each order row.
- **components/Orders/StatusBadge.jsx** — Shows order status.

---

Built with React, Vite, and