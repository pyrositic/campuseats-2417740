import { Link } from "react-router";
import { useMyOrders } from "../hooks/useMyOrders.js";
import Loading from "../components/Loading.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import OrderActions from "../components/OrderActions.jsx";

export default function OrdersPage() {
  const { orders, loading, error } = useMyOrders();

  if (loading) return <Loading />;
  if (error) {
    return (
      <ErrorMessage message={error} onRetry={() => window.location.reload()} />
    );
  }

  if (orders.length === 0) {
    return (
      <p className="muted">
        No orders yet. <Link to="/">Browse vendors</Link>
      </p>
    );
  }

  return (
    <section>
      <h2 className="section-title">My Orders</h2>
      <ul className="order-list">
        {orders.map((order) => (
          <li key={order.id} className="card">
            <h3>
              {order.vendorName} · pickup {order.pickupTime}
            </h3>
            <p className="muted">
              {order.items.map((i) => `${i.qty}× ${i.name}`).join(", ")}
            </p>
            <p className="muted">
              Placed{" "}
              {order.createdAt
                ? order.createdAt.toDate().toLocaleString("en-MY")
                : "just now"}
            </p>
            <p className="price">RM {order.total.toFixed(2)}</p>
            <p className="muted">Status: {order.status}</p>
            {order.status === "Received" && <OrderActions order={order} />}
          </li>
        ))}
      </ul>
    </section>
  );
}
