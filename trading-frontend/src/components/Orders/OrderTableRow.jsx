import StatusBadge from "./StatusBadge";
import { Trash2, RefreshCw } from "lucide-react";

export default function OrderTableRow({ orders, onDelete, onPatch }) {
  if (!orders.length) {
    return (
      <div className="card p-8 text-center text-sm text-zinc-500">
        No orders yet. Create one on the right →
      </div>
    );
  }

  return (
    <div className="card h-[600px] flex flex-col">
      {/* Table Header */}
      <div className="table-header grid grid-cols-12 gap-2 px-3 py-2 border-b border-zinc-200 text-xs font-semibold text-zinc-600 sticky top-0 bg-white">
        <div className="col-span-1">ID</div>
        <div className="col-span-2">Stock Ticker</div>
        <div className="col-span-1">Price</div>
        <div className="col-span-1">Volume</div>
        <div className="col-span-1">BUY / SELL</div>
        <div className="col-span-2">Status</div>
        <div className="col-span-2">Created At</div>
        <div className="col-span-2">Updated At</div>
      </div>

      {/* Table Rows */}
      <div className="overflow-y-auto flex-1">
        {orders.map((o) => (
          <div
            key={o.id}
            className="table-row grid grid-cols-12 gap-2 px-3 py-2 text-sm border-b border-zinc-200"
        >
          <div className="col-span-1 font-mono text-xs">{o.id}</div>
          <div className="col-span-2 font-semibold">{o.stockTicker.toUpperCase()}</div>
          <div className="col-span-1">{Number(o.price).toFixed(2)}</div>
          <div className="col-span-1">{o.volume}</div>
          <div className="col-span-1">{o.side}</div>
          <div className="col-span-2">
            <StatusBadge code={o.statusCode} />
          </div>
          <div className="col-span-2">{new Date(o.createdAt).toLocaleString()}</div>
          <div className="col-span-2">{new Date(o.updatedAt).toLocaleString()}</div>
          <div className="col-span-12 flex justify-end gap-2 mt-2">
            <button
              className="btn"
              title="Complete"
              onClick={() => {
                if (o.statusCode === 0) {
                  onPatch(o.id, 1);
                }
              }}
            >
              <RefreshCw size={16} />
            </button>
            <button
              className="btn"
              title="Cancel"
              onClick={() => {
                if (o.statusCode === 0) {
                  onPatch(o.id, 2);
                }
              }}
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      ))}
      </div>
    </div>
  );
}
