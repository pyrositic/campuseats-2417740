import { useState } from "react";
import { useSubscription } from "../hooks/useSubscription.js";
import {
  subscribeToMenu,
  addMenuItem,
  setItemAvailable,
  updateItemKeywords,
  deleteMenuItem,
} from "../services/vendors.js";

const EMPTY = {
  name: "",
  description: "",
  price: "",
  category: "",
  keywords: "",
  photoUrl: "",
};

function MenuManager({ vendorId }) {
  const { data: menu } = useSubscription(subscribeToMenu, [vendorId], []);
  const [values, setValues] = useState(EMPTY);
  const [keywordDrafts, setKeywordDrafts] = useState({});
  const [error, setError] = useState("");

  const handleChange = (e) =>
    setValues((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  async function handleAdd(e) {
    e.preventDefault();
    const price = Number(values.price);
    if (!values.name.trim() || !(price > 0)) {
      return setError("Name and a price above 0 are required.");
    }
    setError("");
    try {
      await addMenuItem(vendorId, {
        ...values,
        name: values.name.trim(),
        price,
      });
      setValues(EMPTY);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSaveKeywords(item) {
    const draft =
      keywordDrafts[item.id] ?? (item.keywords ? item.keywords.join(", ") : "");
    await updateItemKeywords(vendorId, item.id, draft);
  }

  return (
    <div className="dash-grid">
      <ul className="card cart-list">
        {menu.map((item) => {
          const currentKeywords =
            keywordDrafts[item.id] ??
            (item.keywords ? item.keywords.join(", ") : "");

          return (
            <li key={item.id} className="cart-line">
              <p className="cart-name">
                {item.name} · RM {Number(item.price).toFixed(2)}
              </p>

              <div className="row">
                <input
                  type="text"
                  aria-label={`Keywords for ${item.name}`}
                  placeholder="Keywords (e.g. nasi, lemak)"
                  value={currentKeywords}
                  onChange={(e) =>
                    setKeywordDrafts((prev) => ({
                      ...prev,
                      [item.id]: e.target.value,
                    }))
                  }
                />
                <button
                  type="button"
                  className="btn btn-small"
                  onClick={() => handleSaveKeywords(item)}
                >
                  Save keywords
                </button>
              </div>

              <label>
                <input
                  type="checkbox"
                  checked={item.available}
                  onChange={(e) =>
                    setItemAvailable(vendorId, item.id, e.target.checked)
                  }
                />{" "}
                Available
              </label>

              <button
                type="button"
                className="link danger"
                onClick={() => deleteMenuItem(vendorId, item.id)}
              >
                Delete
              </button>
            </li>
          );
        })}
      </ul>

      <form className="card form" onSubmit={handleAdd}>
        <h3>Add an item</h3>
        {[
          "name",
          "description",
          "price",
          "category",
          "keywords",
          "photoUrl",
        ].map((f) => (
          <input
            key={f}
            name={f}
            placeholder={
              f === "photoUrl"
                ? "Photo link (optional)"
                : f === "keywords"
                  ? "Keywords (comma-separated, e.g. roti, canai)"
                  : f
            }
            type={f === "price" ? "number" : "text"}
            step={f === "price" ? "0.01" : undefined}
            value={values[f]}
            onChange={handleChange}
          />
        ))}
        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn">
          Add item
        </button>
      </form>
    </div>
  );
}

export default MenuManager;
