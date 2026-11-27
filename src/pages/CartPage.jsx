import { useState } from "react";
import { Link, useNavigate } from "react-router";
import CheckoutForm from "../components/CheckoutForm.jsx";
import { useCart } from "../hooks/useCart.js";
import { useAuth } from "../hooks/useAuth.js";
import { placeOrders } from "../services/orders.js";

export default function CartPage() {
  const { cart, total, changeQty, removeFromCart, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");

  async function handlePlaceOrder(details) {
    setError("");
    try {
      await placeOrders(user, cart, details); // TODO 4: save to Firestore first
      clearCart(); // only after the save worked
      navigate("/orders");
    } catch (err) {
      setError(`Could not place the order: ${err.message}`);
    }
  }

  if (cart.length === 0) {
    return (
      <p className="muted">
        Your cart is empty. <Link to="/">Pick something from a menu first.</Link>
      </p>
    );
  }

  return (
    <div className="cart-layout">
      <div className="card">
        <ul className="cart-list">
          {cart.map((line) => (
            <li key={line.item.id} className="cart-line">
              <div>
                <p className="cart-name">{line.item.name}</p>
                <p className="muted">RM {line.item.price.toFixed(2)} each</p>
              </div>
              <div className="qty">
                <button type="button" onClick={() => changeQty(line.item.id, -1)}>−</button>
                <span>{line.qty}</span>
                <button type="button" onClick={() => changeQty(line.item.id, 1)}>+</button>
              </div>
              <p className="line-total">
                RM {(line.item.price * line.qty).toFixed(2)}
              </p>
              <button
                type="button"
                className="link danger"
                onClick={() => removeFromCart(line.item.id)}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
        <p className="cart-total">Total: RM {total.toFixed(2)}</p>
      </div>

      <div>
        {error && <p className="field-error" role="alert">{error}</p>}
        <CheckoutForm
          onPlaceOrder={handlePlaceOrder}
          defaultName={user?.displayName ?? ""}
        />
      </div>
    </div>
  );
}