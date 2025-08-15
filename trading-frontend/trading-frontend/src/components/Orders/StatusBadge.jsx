export default function StatusBadge({ code }) {
  const map = {

    0: { label: "Pending", klass: "badge badge-pending" },
    1: { label: "Filled", klass: "badge badge-filled" },
    2: { label: "Cancelled", klass: "badge badge-cancelled" },
  };

  const v = map[code] || { label: `Code ${code}`, klass: "badge badge-default" };

  return <span className={v.klass}>{v.label}</span>;
}
