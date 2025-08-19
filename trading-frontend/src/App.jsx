import { useEffect, useMemo, useState } from "react";
import Header from "./components/NavBar/Header.jsx";
import { api } from "./api";
import Order from "./components/Orders/Order.jsx";
import Analysis from "./components/Analysis/Analysis.jsx";

export default function App() {
  // data
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  // UI state (right panel)
  const [panel, setPanel] = useState("create");  
  const [panelOpen, setPanelOpen] = useState(true);

  // create form
  const [form, setForm] = useState({ stockTicker: "", side: "BUY", volume: "", price: "" });

  // filter form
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

  // load orders
  useEffect(() => {
    (async () => {
      try {
        setLoading(true); setErr("");
        const data = await api("/api/orders");
        setOrders(data);
      } catch (e) {
        setErr(e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // create
  const canSubmit =
    form.stockTicker && Number(form.volume) > 0 && Number(form.price) > 0 && form.side;

  async function submitCreate(e) {
    e.preventDefault();
    if (!canSubmit) return;
    try {
      const body = {
        stockTicker: form.stockTicker.toUpperCase(),
        price: Number(form.price),
        volume: Number(form.volume),
        side: form.side,
      };
      const created = await api("/api/orders", { method: "POST", body: JSON.stringify(body) });
      setOrders((p) => [created, ...p]);
      setForm({ stockTicker: "", side: "BUY", volume: "", price: "" });
      setPanel("filter");
      setPanelOpen(true);
    } catch (e) {
      alert(`Failed to create: ${e.message}`);
    }
  }

  // update status
  async function onPatch(id, statusCode) {
    const prev = orders.find((o) => o.id === id)?.statusCode;
    setOrders((p) => p.map((o) => (o.id === id ? { ...o, statusCode } : o)));
    try {
      await api(`/api/orders/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ statusCode }),
      });
    } catch (e) {
      setOrders((p) => p.map((o) => (o.id === id ? { ...o, statusCode: prev } : o)));
      alert(`Failed to update: ${e.message}`);
    }
  }

  // delete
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

  // filtering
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
    if (label?.toLowerCase().includes("create")) { setPanel("create"); setPanelOpen(true); }
    if (label?.toLowerCase().includes("filter")) { setPanel("filter"); setPanelOpen(true); }
    if (label?.toLowerCase().includes("analysis")) { setPanel("analysis"); setPanelOpen(true); }
  };

  return (
    <>
      <main className="mx-auto max-w-[1200px] px-5 pb-10 pt-4">
        <Header 
          onPanelChange={(type) => {
            setPanel(type);
            setPanelOpen(true);
          }}
          activePanel={panel}
        />
        {panel === "analysis" ? (
          <Analysis orders={filtered} />
        ) : (
          <Order
            orders={filtered}
            loading={loading}
            error={err}
            // actions
            onDelete={onDelete}
            onPatch={onPatch}
            // right panel state + form
            panel={panel}
            setPanel={setPanel}
            panelOpen={panelOpen}
            setPanelOpen={setPanelOpen}
            form={form}
            setForm={setForm}
            canSubmit={canSubmit}
            submitCreate={submitCreate}
            // filter
            flt={flt}
            setFlt={setFlt}
          />
        )}
      </main>
    </>
  );
}
