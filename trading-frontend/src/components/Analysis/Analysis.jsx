import { AgGridReact } from 'ag-grid-react';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';
import { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, LineChart, CartesianGrid, YAxis, XAxis, Line } from 'recharts';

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

  // Colors for pie chart
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

  if (!orders.length) {
    return (
      <div className="card p-8 text-center text-sm text-zinc-500">
        No orders yet. Create one on the right →
      </div>
    );
  }

  const lineChartData = [
    {
      name: 'Page A',
      uv: 4000,
      pv: 2400,
      amt: 2400,
    },
    {
      name: 'Page B',
      uv: 3000,
      pv: 1398,
      amt: 2210,
    },
    {
      name: 'Page C',
      uv: 2000,
      pv: 9800,
      amt: 2290,
    },
    {
      name: 'Page D',
      uv: 2780,
      pv: 3908,
      amt: 2000,
    },
    {
      name: 'Page E',
      uv: 1890,
      pv: 4800,
      amt: 2181,
    },
    {
      name: 'Page F',
      uv: 2390,
      pv: 3800,
      amt: 2500,
    },
    {
      name: 'Page G',
      uv: 3490,
      pv: 4300,
      amt: 2100,
    },
  ];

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

      {/*line graph to show change in price of stocks*/}
      <div className="card p-4">
        <h2 className="text-2xl font-extrabold">Price Trends</h2>
        <div className="w-full" style={{ height: "400px" }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              width={500}
              height={300}
              data={lineChartData}
              margin={{
                top: 5,
                right: 30,
                left: 20,
                bottom: 5,
              }}
            >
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
    </div>
  );
}
