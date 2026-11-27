import { useEffect, useState } from "react";
import { subscribeToVendor, subscribeToMenu } from "../services/vendors.js";

// One vendor plus its menu, both live. The menu can be filtered by one word.
export function useVendor(vendorId, word = "") {
  const [vendor, setVendor] = useState(undefined); // undefined = loading, null = not found
  const [menu, setMenu] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    return subscribeToVendor(vendorId, setVendor, (err) =>
      setError(err.message),
    );
  }, [vendorId]);

  useEffect(() => {
    return subscribeToMenu(
      vendorId,
      setMenu,
      (err) => setError(err.message),
      word,
    );
  }, [vendorId, word]);

  return { vendor, menu, loading: vendor === undefined && !error, error };
}
