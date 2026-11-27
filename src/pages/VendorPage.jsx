import { Link, useParams, useSearchParams } from "react-router";
import { useVendor } from "../hooks/useVendor.js";
import { useAuth } from "../hooks/useAuth.js";
import MenuList from "../components/MenuList.jsx";
import SearchBox from "../components/SearchBox.jsx";
import Loading from "../components/Loading.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";

export default function VendorPage() {
  const { id } = useParams();
  const { user } = useAuth();

  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") ?? "";

  // Firestore array-contains takes ONE lower-case word, so use the first word typed
  const word = query.trim().toLowerCase().split(/\s+/)[0];

  const { vendor, menu, loading, error } = useVendor(id, word);

  function setQuery(value) {
    setSearchParams(value ? { q: value } : {}, { replace: true });
  }

  if (loading) return <Loading />;
  if (error) {
    return (
      <ErrorMessage message={error} onRetry={() => window.location.reload()} />
    );
  }
  if (!vendor) {
    return (
      <div className="card">
        <h2>Vendor not found</h2>
        <p className="muted">There is no vendor with the id "{id}".</p>
        <Link to="/" className="back-link">
          Back to vendors
        </Link>
      </div>
    );
  }

  // Each cart line must know its vendor, so orders can be split per vendor.
  // The menu is already filtered by Firestore, so there is no .filter() here.
  const items = menu.map((item) => ({ ...item, vendorName: vendor.name }));

  return (
    <section>
      <Link to="/" className="back-link">
        ← All vendors
      </Link>
      <h2 className="section-title">{vendor.name}</h2>
      <p className="muted">
        {vendor.location} · {vendor.openHours}
      </p>
      <SearchBox key={user?.uid ?? "guest"} query={query} onChange={setQuery} />
      <p className="muted">{items.length} item(s) found</p>
      {items.length === 0 ? (
        <p className="muted">No items match "{query}".</p>
      ) : (
        <MenuList items={items} />
      )}
    </section>
  );
}
