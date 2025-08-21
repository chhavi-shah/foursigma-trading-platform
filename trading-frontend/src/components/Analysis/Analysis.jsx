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

const COLORS = [
  "#0088FE",
  "#00C49F",
  "#FFBB28",
  "#FF8042",
  "#8884D8",
  "#82CA9D",
  "#A4DE6C",
];

export default function Analysis({ orders }) {
  const [historicalData, setHistoricalData] = useState([]);

  // fetch market historical data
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
    fetchData();
  }, []);

  // AG Grid columns
  const columnDefs = useMemo(
    () => [
      {
        field: "stockTicker",
        headerName: "Stock",
        valueFormatter: (params) => params.value.toUpperCase(),
      },
      {
        field: "price",
        headerName: "Price",
        valueFormatter: (params) => Number(params.value).toFixed(2),
      },
      { field: "volume", headerName: "Volume" },
      { field: "side", headerName: "Side" },
      { field: "statusCode", headerName: "Status" },
      {
        field: "createdAt",
        headerName: "Created At",
        valueFormatter: (params) =>
          new Date(params.value).toLocaleString(),
      },
    ],
    []
  );

  const defaultColDef = useMemo(
    () => ({
      sortable: true,
      filter: true,
      resizable: true,
    }),
    []
  );

  // Pie chart data
  const pieChartData = useMemo(() => {
    const stockCounts = orders.reduce((acc, order) => {
      const ticker = order.stockTicker.toUpperCase();
      acc[ticker] = (acc[ticker] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(stockCounts).map(([name, value]) => ({
      name,
      value,
    }));
  }, [orders]);

  // Line chart data
  const { chartData, tickers, xTicks } = useMemo(() => {
    if (!historicalData.length) return { chartData: [], tickers: [], xTicks: [] };

    // Group data by timestamp
    const grouped = {};
    historicalData.forEach((entry) => {
      const ts = entry.timeStamp; // "20:38:25"
      const symbol = entry.symbol.toUpperCase();
      if (!grouped[ts]) grouped[ts] = { timeStamp: ts };
      grouped[ts][symbol] = entry.price;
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

  if (!orders.length && !historicalData.length) {
    return (
      <div className="card p-8 text-center text-sm text-zinc-500">
        No orders yet. Create one on the right →
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Pie Chart Card */}
      <div className="card p-4">
        <h2 className="text-2xl font-extrabold">Stock Distribution</h2>
        <div className="w-full" style={{ height: "400px" }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieChartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={150}
                label={({ name, percent }) =>
                  `${name} (${(percent * 100).toFixed(0)}%)`
                }
              >
                {pieChartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Grid Card */}
      <div className="card p-4">
        <h2 className="text-2xl font-extrabold">Order Details</h2>
        <div className="ag-theme-alpine w-full h-[500px]">
          <AgGridReact
            rowData={orders}
            columnDefs={columnDefs}
            defaultColDef={defaultColDef}
            animateRows={true}
            enableRangeSelection={true}
            pagination={true}
          />
        </div>
      </div>

      {/* Line Chart Card */}
      <div className="card p-4">
        <h2 className="text-2xl font-extrabold">Price Trends (Live Historical)</h2>
        <div className="w-full" style={{ height: "400px" }}>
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
    </div>
  );
}
