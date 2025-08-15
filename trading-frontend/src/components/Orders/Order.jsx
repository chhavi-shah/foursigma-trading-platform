import OrderTableRow from "./OrderTableRow";

export default function Order({
  orders, loading, error,
  onDelete, onPatch,
  panel, setPanel, panelOpen, setPanelOpen,
  form, setForm, canSubmit, submitCreate,
  flt, setFlt
}) {
  const TopBtn = ({ v, children }) => (
    <button
      type="button"
      onClick={() => { setPanel(v); setPanelOpen(true); }}
      className={`rounded-xl border px-4 py-2 text-sm font-semibold shadow-sm transition ${
        panel === v
          ? "border-transparent bg-cyan-600 text-white hover:bg-cyan-700"
          : "border-slate-200 bg-slate-100 text-slate-800 hover:bg-slate-200"
      }`}
    >
      {children}
    </button>
  );

  return (
    <section className="space-y-5">
      {/* Figma-style top buttons */}
      <div className=" items-center justify-center gap-3">
        <TopBtn v="create">Create Order</TopBtn>
        <TopBtn v="filter">Filter</TopBtn>
      </div>

      {/* main grid: table + right panel */}
      <div className={`grid gap-6 ${panelOpen ? "grid-cols-[1fr_360px]" : "grid-cols-1"}`}>
        {/* center card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-md">
          <h2 className="mb-4 text-2xl font-extrabold tracking-tight">Orders</h2>
          {error && <p className="mb-2 text-sm text-red-600">{error}</p>}
          {loading ? (
            <div className="text-sm text-slate-500">Loading…</div>
          ) : (
            <OrderTableRow orders={orders} onDelete={onDelete} onPatch={onPatch} />
          )}
        </div>

        {/* right panel */}
        {panelOpen && (
          <div className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-md">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-2xl font-extrabold">{panel === "create" ? "Create Order" : "Filter"}</h3>
              <button
                type="button"
                onClick={() => setPanelOpen(false)}
                className="text-xl leading-none text-slate-400 hover:text-slate-600"
                title="Close"
              >
                ×
              </button>
            </div>

            {panel === "create" ? (
              <form className="grid gap-3" onSubmit={submitCreate}>
                <label className="grid gap-1">
                  <span className="text-xs text-slate-500">Stock Ticker</span>
                  <input
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-cyan-200"
                    placeholder="AAPL"
                    value={form.stockTicker}
                    onChange={(e) => setForm((s) => ({ ...s, stockTicker: e.target.value.slice(0, 8) }))}
                  />
                </label>

                <label className="grid gap-1">
                  <span className="text-xs text-slate-500">Side</span>
                  <select
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-cyan-200"
                    value={form.side}
                    onChange={(e) => setForm((s) => ({ ...s, side: e.target.value }))}
                  >
                    <option>BUY</option>
                    <option>SELL</option>
                  </select>
                </label>

                <label className="grid gap-1">
                  <span className="text-xs text-slate-500">Quantity</span>
                  <input
                    type="number"
                    min="1"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-cyan-200"
                    placeholder="10"
                    value={form.volume}
                    onChange={(e) => setForm((s) => ({ ...s, volume: e.target.value }))}
                  />
                </label>

                <label className="grid gap-1">
                  <span className="text-xs text-slate-500">Price</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-cyan-200"
                    placeholder="195.50"
                    value={form.price}
                    onChange={(e) => setForm((s) => ({ ...s, price: e.target.value }))}
                  />
                </label>

                <button
                  className="mt-1 rounded-xl bg-cyan-600 px-4 py-2 font-semibold text-white shadow-sm hover:bg-cyan-700 disabled:opacity-50"
                  disabled={!canSubmit}
                >
                  Submit
                </button>
              </form>
            ) : (
              <form className="grid gap-3" onSubmit={(e) => e.preventDefault()}>
                <label className="grid gap-1">
                  <span className="text-xs text-slate-500">Stock Ticker</span>
                  <input
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-cyan-200"
                    value={flt.ticker}
                    onChange={(e) => setFlt((s) => ({ ...s, ticker: e.target.value }))}
                    placeholder="e.g. AAPL"
                  />
                </label>

                <label className="grid gap-1">
                  <span className="text-xs text-slate-500">Side</span>
                  <select
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-cyan-200"
                    value={flt.side}
                    onChange={(e) => setFlt((s) => ({ ...s, side: e.target.value }))}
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
                        onChange={(e) => setFlt((s) => ({ ...s, qtyOp: e.target.value }))}
                      >
                        <option>{"<"}</option><option>{"<="}</option><option>{"="}</option>
                        <option>{">="}</option><option>{">"}</option>
                      </select>
                      <input
                        type="number"
                        min="0"
                        className="rounded-xl border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-cyan-200"
                        value={flt.qty}
                        onChange={(e) => setFlt((s) => ({ ...s, qty: e.target.value }))}
                      />
                    </div>
                  </label>

                  <label className="grid gap-1">
                    <span className="text-xs text-slate-500">Price</span>
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        className="rounded-xl border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-cyan-200"
                        value={flt.priceOp}
                        onChange={(e) => setFlt((s) => ({ ...s, priceOp: e.target.value }))}
                      >
                        <option>{"<"}</option><option>{"<="}</option><option>{"="}</option>
                        <option>{">="}</option><option>{">"}</option>
                      </select>
                      <input
                        type="number"
                        min="0" step="0.01"
                        className="rounded-xl border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-cyan-200"
                        value={flt.price}
                        onChange={(e) => setFlt((s) => ({ ...s, price: e.target.value }))}
                      />
                    </div>
                  </label>
                </div>

                <label className="grid gap-1">
                  <span className="text-xs text-slate-500">Status</span>
                  <select
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-cyan-200"
                    value={flt.status}
                    onChange={(e) => setFlt((s) => ({ ...s, status: e.target.value }))}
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
                    onChange={(e) => setFlt((s) => ({ ...s, range: e.target.value }))}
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
            )}
          </div>
        )}
      </div>
    </section>
  );
}
