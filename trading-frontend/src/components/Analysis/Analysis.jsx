import { useEffect, useMemo, useState } from "react";
import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
  LineChart,
  CartesianGrid,
  YAxis,
  XAxis,
  Line,
} from "recharts";

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

export default function Analysis({ orders, flt, setFlt, panelOpen, setPanelOpen }) {
  // State for selected order
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [historicalData, setHistoricalData] = useState([]);

  // fetch market historical data every 15 minutes
  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch("/api/market/historical-data");
        const json = await res.json();
        setHistoricalData(json);
      } catch (err) {
        console.error("Failed to fetch historical data", err);
      }
    }
    
    // Fetch immediately on mount
    fetchData();
    
    // Set up interval to fetch every 15 minutes (900000 ms)
    const intervalId = setInterval(fetchData, 900000);
    
    // Cleanup interval on unmount
    return () => clearInterval(intervalId);
  }, []);

  // ====== GRID CONFIG ======
  const columnDefs = useMemo(() => [
    { 
      field: 'id', 
      headerName: 'Order ID',
      width: 100
    },
    { 
      field: 'stockTicker', 
      headerName: 'Stock Ticker',
      width: 120
    },
    { 
      field: 'price', 
      headerName: 'Price ($)', 
      valueFormatter: p => `$${Number(p.value).toFixed(2)}`,
      width: 120
    },
    { 
      field: 'volume', 
      headerName: 'Volume',
      width: 100
    },
    { 
      field: 'side', 
      headerName: 'Side',
      width: 80,
      cellStyle: params => ({
        color: params.value === 'BUY' ? '#059669' : '#DC2626',
        fontWeight: 'bold'
      })
    },
    { 
      field: 'statusCode', 
      headerName: 'Status',
      width: 100,
      valueFormatter: p => {
        switch(p.value) {
          case 0: return 'Open';
          case 1: return 'Filled';
          case 2: return 'Cancelled';
          default: return 'Unknown';
        }
      },
      cellStyle: params => ({
        color: params.value === 0 ? '#D97706' : 
               params.value === 1 ? '#059669' : '#DC2626',
        fontWeight: 'bold'
      })
    },
    {
      field: 'totalValue',
      headerName: 'Total Value ($)',
      valueGetter: params => params.data.price * params.data.volume,
      valueFormatter: p => `$${Number(p.value).toFixed(2)}`,
      width: 140
    },
    {
      field: 'createdAt',
      headerName: 'Created At',
      valueFormatter: p => (p.value ? new Date(p.value).toLocaleDateString() : ''),
      width: 120
    },
    {
      field: 'updatedAt',
      headerName: 'Updated At',
      valueFormatter: p => (p.value ? new Date(p.value).toLocaleDateString() : ''),
      width: 120
    }
  ], []);

  const defaultColDef = useMemo(() => ({ 
    sortable: true, 
    filter: true, 
    resizable: true,
    flex: 1
  }), []);

  // ====== PIE DATA ======
  const pieChartData = useMemo(() => {
    const counts = orders.reduce((acc, o) => {
      acc[o.stockTicker] = (acc[o.stockTicker] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [orders]);

  // ====== PORTFOLIO SUMMARY ======
  const portfolioSummary = useMemo(() => {
    const summary = orders.reduce((acc, order) => {
      const ticker = order.stockTicker;
      
      if (!acc[ticker]) {
        acc[ticker] = {
          ticker,
          buyShares: 0,
          sellShares: 0,
          buyValue: 0,
          sellValue: 0,
          buyOrders: 0,
          sellOrders: 0,
          lastPrice: 0,
          totalOrders: 0
        };
      }
      
      if (order.side === 'BUY') {
        acc[ticker].buyShares += order.volume;
        acc[ticker].buyValue += (order.price * order.volume);
        acc[ticker].buyOrders += 1;
      } else {
        acc[ticker].sellShares += order.volume;
        acc[ticker].sellValue += (order.price * order.volume);
        acc[ticker].sellOrders += 1;
      }
      
      acc[ticker].totalOrders += 1;
      acc[ticker].lastPrice = order.price;
      
      // Calculate net position
      acc[ticker].totalShares = acc[ticker].buyShares - acc[ticker].sellShares;
      acc[ticker].totalValue = acc[ticker].buyValue - acc[ticker].sellValue;
      acc[ticker].avgPrice = acc[ticker].totalShares > 0 
        ? acc[ticker].totalValue / acc[ticker].totalShares 
        : 0;
      
      return acc;
    }, {});
    
    // Filter out stocks with zero net position
    return Object.values(summary);
  }, [orders]);

  // Line chart data
  const { chartData, tickers, xTicks } = useMemo(() => {
    if (!historicalData.length) return { chartData: [], tickers: [], xTicks: [] };

    // Get filtered tickers based on current filter
    const filteredTickers = flt.ticker 
      ? [flt.ticker.toUpperCase()]
      : [...new Set(orders
          .filter(order => {
            if (flt.side !== "ANY" && order.side !== flt.side) return false;
            if (flt.status !== "ANY" && order.statusCode.toString() !== flt.status) return false;
            
            const now = new Date();
            const orderDate = new Date(order.createdAt);
            if (flt.range === "24H" && now - orderDate > 24 * 60 * 60 * 1000) return false;
            if (flt.range === "7D" && now - orderDate > 7 * 24 * 60 * 60 * 1000) return false;
            if (flt.range === "30D" && now - orderDate > 30 * 24 * 60 * 60 * 1000) return false;
            
            return true;
          })
          .map(order => order.stockTicker.toUpperCase())
        )];

    // Group data by timestamp
    const grouped = {};
    historicalData.forEach((entry) => {
      const ts = entry.timeStamp; // "20:38:25"
      const symbol = entry.symbol.toUpperCase();
      // Only include data for filtered tickers
      if (filteredTickers.includes(symbol)) {
        if (!grouped[ts]) grouped[ts] = { timeStamp: ts };
        grouped[ts][symbol] = entry.price;
      }
    });

    // Sort by HH:mm:ss
    const sorted = Object.values(grouped).sort((a, b) => {
      const toSeconds = (t) => {
        const [h, m, s] = t.split(":").map(Number);
        return h * 3600 + m * 60 + s;
      };
      return toSeconds(a.timeStamp) - toSeconds(b.timeStamp);
    });

    // Unique ticker list
    const tickers = Array.from(
      new Set(historicalData.map((d) => d.symbol.toUpperCase()))
    );

    // Pick ~20 evenly spaced ticks
    const step = Math.max(1, Math.floor(sorted.length / 20));
    const xTicks = sorted
      .filter((_, i) => i % step === 0)
      .map((d) => d.timeStamp);

    return { chartData: sorted, tickers, xTicks };
  }, [historicalData]);

  return (
    <section className="space-y-5">
      {/* Portfolio Summary Cards - Only Total Portfolio Value */}
      <div className="grid grid-cols-1 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-md">
          <h3 className="text-lg font-bold text-slate-700">Total Portfolio Value</h3>
          <p className="text-2xl font-extrabold text-cyan-600">
            ${portfolioSummary.reduce((sum, stock) => sum + stock.totalValue, 0).toFixed(2)}
          </p>
        </div>
      </div>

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

          {/* Portfolio Holdings */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-md">
            <h2 className="text-2xl font-extrabold">Current Holdings</h2>
            <div className="overflow-x-auto mt-4">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left p-3 font-bold">Stock</th>
                    <th className="text-left p-3 font-bold">Shares</th>
                    <th className="text-left p-3 font-bold">Avg Price</th>
                    <th className="text-left p-3 font-bold">Last Price</th>
                    <th className="text-left p-3 font-bold">Total Value</th>
                    <th className="text-left p-3 font-bold">Orders</th>
                  </tr>
                </thead>
                <tbody>
                  {portfolioSummary.map((stock, index) => (
                    <tr key={stock.ticker} className={index % 2 === 0 ? 'bg-slate-50' : ''}>
                      <td className="p-3 font-semibold text-cyan-600">{stock.ticker.toUpperCase()}</td>
                      <td className="p-3">
                        <span className={stock.totalShares >= 0 ? 'text-green-600' : 'text-red-600'}>
                          {stock.totalShares} 
                          <span className="text-xs text-slate-500 ml-1">
                            ({stock.buyShares}↑ {stock.sellShares}↓)
                          </span>
                        </span>
                      </td>
                      <td className="p-3">${stock.avgPrice.toFixed(2)}</td>
                      <td className="p-3">${stock.lastPrice.toFixed(2)}</td>
                      <td className="p-3 font-semibold">
                        <span className={stock.totalValue >= 0 ? 'text-green-600' : 'text-red-600'}>
                          ${Math.abs(stock.totalValue).toFixed(2)}
                          <span className="text-xs text-slate-500 ml-1">
                            (${stock.buyValue.toFixed(2)}↑ ${stock.sellValue.toFixed(2)}↓)
                          </span>
                        </span>
                      </td>
                      <td className="p-3">
                        {stock.totalOrders}
                        <span className="text-xs text-slate-500 ml-1">
                          ({stock.buyOrders}↑ {stock.sellOrders}↓)
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Line Chart Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-md">
            <h2 className="text-2xl font-extrabold">Price Watch (Past 15min)</h2>
            <div className="w-full" style={{ height: 400 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{ top: 20, right: 30, bottom: 50, left: 50 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="timeStamp"
                    ticks={xTicks}
                    label={{
                      value: "Time",
                      position: "bottom",
                      fontSize: 16,
                    }}
                  />
                  <YAxis
                    label={{
                      value: "Price ($)",
                      angle: -90,
                      position: "left",
                      offset: 10,
                      fontSize: 16,
                    }}
                  />
                  <Tooltip />
                  <Legend verticalAlign="top" align="right" />
                  {tickers.map((ticker, index) => (
                    <Line
                      key={ticker}
                      type="monotone"
                      dataKey={ticker}
                      stroke={COLORS[index % COLORS.length]}
                      dot={false}
                      activeDot={{ r: 5 }}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Selected Order Details */}
          {selectedOrder && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-md">
              <h2 className="text-2xl font-extrabold">Selected Order Details</h2>
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div className="p-3 bg-slate-50 rounded-lg">
                  <strong className="text-slate-600">Order ID:</strong>
                  <p className="text-lg font-semibold">{selectedOrder.id}</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg">
                  <strong className="text-slate-600">Stock Ticker:</strong>
                  <p className="text-lg font-semibold text-cyan-600">{selectedOrder.stockTicker}</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg">
                  <strong className="text-slate-600">Price:</strong>
                  <p className="text-lg font-semibold">${selectedOrder.price}</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg">
                  <strong className="text-slate-600">Volume:</strong>
                  <p className="text-lg font-semibold">{selectedOrder.volume}</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg">
                  <strong className="text-slate-600">Side:</strong>
                  <p className={`text-lg font-semibold ${selectedOrder.side === 'BUY' ? 'text-green-600' : 'text-red-600'}`}>
                    {selectedOrder.side}
                  </p>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg">
                  <strong className="text-slate-600">Status:</strong>
                  <p className={`text-lg font-semibold ${
                    selectedOrder.statusCode === 1 ? 'text-green-600' : 
                    selectedOrder.statusCode === 2 ? 'text-red-600' : 'text-yellow-600'
                  }`}>
                    {selectedOrder.statusCode === 0 ? 'Open' : 
                     selectedOrder.statusCode === 1 ? 'Filled' : 'Cancelled'}
                  </p>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg">
                  <strong className="text-slate-600">Total Value:</strong>
                  <p className="text-lg font-semibold">${(selectedOrder.price * selectedOrder.volume).toFixed(2)}</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg">
                  <strong className="text-slate-600">Created:</strong>
                  <p className="text-lg font-semibold">{new Date(selectedOrder.createdAt).toLocaleString()}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: Filter Panel */}
        {panelOpen && (
          <div className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-md">
            <div className="mb-4">
              <h3 className="text-2xl font-extrabold">Filter</h3>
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
