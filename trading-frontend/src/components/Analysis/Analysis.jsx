import { useMemo } from 'react';
import { AgGridReact } from 'ag-grid-react';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
  LineChart, CartesianGrid, YAxis, XAxis, Line
} from 'recharts';

export default function Analysis({ orders, flt, setFlt, panelOpen, setPanelOpen }) {
  // ====== GRID CONFIG ======
  const columnDefs = useMemo(() => [
    { field: 'stockTicker', headerName: 'Stock' },
    { field: 'price', headerName: 'Price', valueFormatter: p => Number(p.value).toFixed(2) },
    { field: 'volume', headerName: 'Volume' },
    { field: 'side', headerName: 'Side' },
    { field: 'statusCode', headerName: 'Status' },
    {
      field: 'createdAt',
      headerName: 'Created At',
      valueFormatter: p => (p.value ? new Date(p.value).toLocaleString() : '')
    }
  ], []);

  const defaultColDef = useMemo(() => ({ sortable: true, filter: true, resizable: true }), []);

  // ====== PIE DATA ======
  const pieChartData = useMemo(() => {
    const counts = orders.reduce((acc, o) => {
      acc[o.stockTicker] = (acc[o.stockTicker] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [orders]);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

  // ====== DUMMY LINE DATA (replace with your series if you have it) ======
  const lineChartData = [
    { name: 'Page A', uv: 4000, pv: 2400 },
    { name: 'Page B', uv: 3000, pv: 1398 },
    { name: 'Page C', uv: 2000, pv: 9800 },
    { name: 'Page D', uv: 2780, pv: 3908 },
    { name: 'Page E', uv: 1890, pv: 4800 },
    { name: 'Page F', uv: 2390, pv: 3800 },
    { name: 'Page G', uv: 3490, pv: 4300 },
  ];

  return (
    <section className="space-y-5">
      {/* main grid: charts/table + right filter panel */}
      <div className={`grid gap-6 ${panelOpen ? "grid-cols-[1fr_360px]" : "grid-cols-1"}`}>

        {/* LEFT: Charts + Grid */}
        <div className="flex flex-col gap-4">
          {/* Pie Chart Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-md">
            <h2 className="text-2xl font-extrabold">Stock Distribution</h2>
            <div className="w-full" style={{ height: 400 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={150}
                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                  >
                    {pieChartData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Line Chart Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-md">
            <h2 className="text-2xl font-extrabold">Price Trends</h2>
            <div className="w-full" style={{ height: 400 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={lineChartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="pv" stroke="#8884d8" activeDot={{ r: 8 }} />
                  <Line type="monotone" dataKey="uv" stroke="#82ca9d" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Grid Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-md">
            <h2 className="text-2xl font-extrabold">Order Details</h2>
            <div className="ag-theme-alpine w-full h-[500px]">
              <AgGridReact
                rowData={orders}
                columnDefs={columnDefs}
                defaultColDef={defaultColDef}
                animateRows
                enableRangeSelection
                pagination
              />
            </div>
          </div>
        </div>

        {/* RIGHT: Filter Panel (same UI as Orders → Filter) */}
        {panelOpen && (
          <div className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-md">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-2xl font-extrabold">Filter</h3>
              <button
                type="button"
                onClick={() => setPanelOpen(false)}
                className="text-xl leading-none text-slate-400 hover:text-slate-600"
                title="Close"
              >
                ×
              </button>
            </div>

            <form className="grid gap-3" onSubmit={(e) => e.preventDefault()}>
              <label className="grid gap-1">
                <span className="text-xs text-slate-500">Stock Ticker</span>
                <input
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-cyan-200"
                  value={flt.ticker}
                  onChange={(e) => setFlt(s => ({ ...s, ticker: e.target.value }))}
                  placeholder="e.g. AAPL"
                />
              </label>

              <label className="grid gap-1">
                <span className="text-xs text-slate-500">Side</span>
                <select
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-cyan-200"
                  value={flt.side}
                  onChange={(e) => setFlt(s => ({ ...s, side: e.target.value }))}
                >
                  <option value="ANY">Any</option>
                  <option value="BUY">BUY</option>
                  <option value="SELL">SELL</option>
                </select>
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="grid gap-1">
                  <span className="text-xs text-slate-500">Quantity</span>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      className="rounded-xl border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-cyan-200"
                      value={flt.qtyOp}
                      onChange={(e) => setFlt(s => ({ ...s, qtyOp: e.target.value }))}
                    >
                      <option>{"<"}</option><option>{"<="}</option><option>{"="}</option>
                      <option>{">="}</option><option>{">"}</option>
                    </select>
                    <input
                      type="number"
                      min="0"
                      className="rounded-xl border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-cyan-200"
                      value={flt.qty}
                      onChange={(e) => setFlt(s => ({ ...s, qty: e.target.value }))}
                    />
                  </div>
                </label>

                <label className="grid gap-1">
                  <span className="text-xs text-slate-500">Price</span>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      className="rounded-xl border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-cyan-200"
                      value={flt.priceOp}
                      onChange={(e) => setFlt(s => ({ ...s, priceOp: e.target.value }))}
                    >
                      <option>{"<"}</option><option>{"<="}</option><option>{"="}</option>
                      <option>{">="}</option><option>{">"}</option>
                    </select>
                    <input
                      type="number"
                      min="0" step="0.01"
                      className="rounded-xl border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-cyan-200"
                      value={flt.price}
                      onChange={(e) => setFlt(s => ({ ...s, price: e.target.value }))}
                    />
                  </div>
                </label>
              </div>

              <label className="grid gap-1">
                <span className="text-xs text-slate-500">Status</span>
                <select
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-cyan-200"
                  value={flt.status}
                  onChange={(e) => setFlt(s => ({ ...s, status: e.target.value }))}
                >
                  <option value="ANY">Any</option>
                  <option value="0">Open</option>
                  <option value="1">Filled</option>
                  <option value="2">Cancelled</option>
                </select>
              </label>

              <label className="grid gap-1">
                <span className="text-xs text-slate-500">Time Range</span>
                <select
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-cyan-200"
                  value={flt.range}
                  onChange={(e) => setFlt(s => ({ ...s, range: e.target.value }))}
                >
                  <option value="ALL">All</option>
                  <option value="24H">Last 24 hours</option>
                  <option value="7D">Last 7 days</option>
                  <option value="30D">Last 30 days</option>
                </select>
              </label>

              <button
                type="button"
                onClick={() => setFlt({ ticker:"", side:"ANY", qtyOp:">=", qty:"", priceOp:">=", price:"", status:"ANY", range:"ALL" })}
                className="rounded-xl border border-slate-300 px-4 py-2 font-semibold text-slate-800 hover:bg-slate-50"
              >
                Reset Filters
              </button>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
import { useNavigate, Routes, Route, Navigate } from 'react-router-dom';