import { useEffect, useMemo, useState } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import { AgGridReact } from 'ag-grid-react';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';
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

// Colors for different stocks in charts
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
  // AG Grid configuration
  const columnDefs = useMemo(() => [
    { 
      field: 'stockTicker', 
      headerName: 'Stock',
      valueFormatter: params => params.value.toUpperCase()
    },
    { field: 'price', headerName: 'Price', valueFormatter: params => Number(params.value).toFixed(2) },
    { field: 'volume', headerName: 'Volume' },
    { field: 'side', headerName: 'Side' },
    { field: 'statusCode', headerName: 'Status' },
    { 
      field: 'createdAt', 
      headerName: 'Created At',
      valueFormatter: params => new Date(params.value).toLocaleString()
    }
  ], []);

  const defaultColDef = useMemo(() => ({
    sortable: true,
    filter: true,
    resizable: true,
  }), []);

  // Prepare data for pie chart
  const pieChartData = useMemo(() => {
    const stockCounts = orders.reduce((acc, order) => {
      const ticker = order.stockTicker.toUpperCase();
      acc[ticker] = (acc[ticker] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(stockCounts).map(([name, value]) => ({
      name,
      value
    }));
  }, [orders]);

  const lineChartData = useMemo(() => {
    const monthlyDataMap = {};

    orders.forEach((order) => {
      const date = new Date(order.createdAt).toLocaleDateString("en-US", {
        month: "2-digit",
        year: "numeric",
      }); // Format: MM/YYYY

      if (!monthlyDataMap[date]) {
        monthlyDataMap[date] = { date };
      }

      // Store the latest price per stock for the month
      monthlyDataMap[date][order.stockTicker] = order.price;
    });

    // Convert the map to an array and sort by date
    const sortedData = Object.values(monthlyDataMap).sort(
      (a, b) => new Date("01/" + a.date) - new Date("01/" + b.date)
    );

    return sortedData;
  }, [orders]);

  // Dynamically extract unique stock tickers
  const tickers = useMemo(() => {
    const uniqueTickers = new Set(orders.map((order) => order.stockTicker));
    return Array.from(uniqueTickers);
  }, [orders]);

  if (!orders.length) {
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
                label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
              >
                {pieChartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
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
        <h2 className="text-2xl font-extrabold">Price Trends</h2>
        <div className="w-full" style={{ height: "400px" }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={lineChartData}
              margin={{ top: 20, right: 30, bottom: 50, left: 50 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                label={{
                  value: "Month/Year",
                  position: "bottom",
                  fontSize: 20,
                }}
              />
              <YAxis
                label={{
                  value: "Price ($)",
                  angle: -90,
                  position: "left",
                  offset: 10,
                  fontSize: 20,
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
                  activeDot={{ r: 6 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
