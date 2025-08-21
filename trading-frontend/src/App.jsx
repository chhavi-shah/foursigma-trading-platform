import { useEffect, useMemo, useState } from "react";
import { Routes, Route, useNavigate, Navigate } from "react-router-dom";
import Header from "./components/NavBar/Header.jsx";
import { api } from "./api";
import Order from "./components/Orders/Order.jsx";
import Analysis from "./components/Analysis/Analysis.jsx";

export default function App() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [formError, setFormError] = useState("");

  const [panelOpen, setPanelOpen] = useState(true);

  const [form, setForm] = useState({ stockTicker: "", side: "BUY", volume: "" });

  const [flt, setFlt] = useState({
    ticker: "",
    side: "ANY",
    qtyOp: ">=",
    qty: "",
    priceOp: ">=",
    price: "",
    status: "ANY",
    range: "ALL",
  });

  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        setErr("");
        const data = await api("/api/orders");
        // Ensure all stock tickers are capitalized
        const capitalizedData = data.map(order => ({
          ...order,
          stockTicker: order.stockTicker.toUpperCase()
        }));
        setOrders(capitalizedData);
      } catch (e) {
        setErr(e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const canSubmit =
    form.stockTicker && Number(form.volume) > 0 && form.side;

  async function submitCreate(e) {
    e.preventDefault();
    if (!canSubmit) return;
    setFormError("");
    try {
      const body = {
        stockTicker: form.stockTicker.toUpperCase(),
        volume: Number(form.volume),
        side: form.side,
      };
      const created = await api("/api/orders", { method: "POST", body: JSON.stringify(body) });
      setOrders((p) => [created, ...p]);
      setForm({ stockTicker: "", side: "BUY", volume: "" });
      navigate("/filter");
      setPanelOpen(true);
    } catch (e) {
      const msg =
        e?.response?.data?.message ||
        e?.message ||
        "Failed to create order.";
      setFormError(msg);
    }
  }

  async function onPatch(id, statusCode) {
    const prev = orders.find((o) => o.id === id)?.statusCode;
    setOrders((p) => p.map((o) => (o.id === id ? { ...o, statusCode } : o))); // Optimistic update
    try {
        await api(`/api/orders/${id}/status`, {
            method: "PATCH",
            body: JSON.stringify({ statusCode }),
        });

        // Fetch the updated order from the backend
        const updatedOrder = await api(`/api/orders/${id}`);
        setOrders((p) => p.map((o) => (o.id === id ? updatedOrder : o))); // Update the state with the latest data
    } catch (e) {
        setOrders((p) => p.map((o) => (o.id === id ? { ...o, statusCode: prev } : o))); // Revert on error
        alert(`Failed to update: ${e.message}`);
    }
  }

  async function onDelete(id) {
    const keep = orders;
    setOrders((p) => p.filter((o) => o.id !== id));
    try {
        await api(`/api/orders/${id}`, { method: "DELETE" });
    } catch (e) {
        setOrders(keep);
        alert(`Failed to delete: ${e.message}`);
    }
  }

  const filtered = useMemo(() => {
    const now = Date.now();
    const inRange = (ts) => {
      if (!ts || flt.range === "ALL") return true;
      const t = new Date(ts).getTime();
      const d = 86400000;
      if (flt.range === "24H") return now - t <= d;
      if (flt.range === "7D") return now - t <= d * 7;
      if (flt.range === "30D") return now - t <= d * 30;
      return true;
    };
    const cmp = (op, a, b) =>
      op === "<" ? a < b :
      op === "<=" ? a <= b :
      op === "=" ? a === b :
      op === ">=" ? a >= b : a > b;

    return orders.filter((o) => {
      if (flt.ticker && !o.stockTicker?.toUpperCase().includes(flt.ticker.toUpperCase())) return false;
      if (flt.side !== "ANY" && o.side !== flt.side) return false;
      if (flt.qty && !cmp(flt.qtyOp, Number(o.volume), Number(flt.qty))) return false;
      if (flt.price && !cmp(flt.priceOp, Number(o.price), Number(flt.price))) return false;
      if (flt.status !== "ANY" && String(o.statusCode) !== String(flt.status)) return false;
      if (!inRange(o.createdAt)) return false;
      return true;
    });
  }, [orders, flt]);

  const headerOnSelect = (label) => {
    if (label?.toLowerCase().includes("create")) {
      setPanelOpen(true);
      navigate("/create");
    }
    if (label?.toLowerCase().includes("filter")) {
      setPanelOpen(true);
      navigate("/filter");
    }
    if (label?.toLowerCase().includes("analysis")) {
      setPanelOpen(true);
      navigate("/analysis");
    }
  };

  return (
    <main className="mx-auto max-w-[1200px] px-5 pb-10 pt-4">
      <Header onPanelChange={headerOnSelect} />
      <Routes>
        <Route path="/" element={<Navigate to="/filter" />} />
        <Route path="/create" element={
          <Order
            orders={filtered}
            loading={loading}
            error={err}
            onDelete={onDelete}
            onPatch={onPatch}
            panel="create"
            panelOpen={panelOpen}
            setPanelOpen={setPanelOpen}
            form={form}
            setForm={setForm}
            canSubmit={canSubmit}
            submitCreate={submitCreate}
            flt={flt}
            setFlt={setFlt}
            formError={formError}
          />
        } />
        <Route path="/filter" element={
          <Order
            orders={filtered}
            loading={loading}
            error={err}
            onDelete={onDelete}
            onPatch={onPatch}
            panel="filter"
            panelOpen={panelOpen}
            setPanelOpen={setPanelOpen}
            form={form}
            setForm={setForm}
            canSubmit={canSubmit}
            submitCreate={submitCreate}
            flt={flt}
            setFlt={setFlt}
          />
        } />
        <Route
          path="/analysis"
          element={
            <Analysis
              orders={filtered}
              flt={flt}
              setFlt={setFlt}
              panelOpen={panelOpen}
              setPanelOpen={setPanelOpen}
            />
          }
        />

        <Route path="*" element={<div className="text-center pt-10 text-lg">404 – Page Not Found</div>} />
      </Routes>
    </main>
  );
}
