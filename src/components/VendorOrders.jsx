import { useSubscription } from "../hooks/useSubscription.js";
import {
  subscribeToVendorOrders,
  updateOrderStatus,
  STATUSES,
} from "../services/orders.js";

function VendorOrders({ ownerUid }) {
  const { data: orders } = useSubscription(
    subscribeToVendorOrders,
    [ownerUid],
    [],
  );
  const active = orders.filter((o) => o.status !== "Collected");

  return (
    <section>
      <h3>Incoming orders ({active.length})</h3>
      {active.length === 0 ? (
        <p className="muted">No active orders right now.</p>
      ) : (
        <ul className="order-list">
          {active.map((order) => {
            // TODO 3: const next = the status AFTER order.status in STATUSES
            const next = STATUSES[STATUSES.indexOf(order.status) + 1];

            return (
              <li key={order.id} className="card">
                <p className="cart-name">
                  {order.studentName} · {order.pickupTime}
                </p>
                <p className="muted">
                  {order.items.map((i) => `${i.qty}× ${i.name}`).join(", ")}
                </p>
                <p className="muted">Status: {order.status}</p>
                {next && (
                  <button
                    type="button"
                    className="btn btn-small"
                    onClick={() => updateOrderStatus(order.id, next)}
                  >
                    Mark {next}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default VendorOrders;
