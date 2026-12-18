const STORAGE_KEY = "shopease_guest_cart";

export function getGuestCart() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    const items = value ? JSON.parse(value) : [];
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

function saveGuestCart(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  return items;
}

export function addGuestCartItem(product, quantity = 1) {
  if (!product?.id) throw new Error("A valid product is required.");

  const items = getGuestCart();
  const existing = items.find(
    (item) => String(item.product?.id) === String(product.id)
  );
  const nextQuantity = Number(existing?.quantity || 0) + Number(quantity);
  const stock = Number(product.stock || 0);

  if (!Number.isInteger(Number(quantity)) || Number(quantity) < 1) {
    throw new Error("Quantity must be at least 1.");
  }
  if (stock <= 0) throw new Error("This product is out of stock.");
  if (nextQuantity > stock) {
    throw new Error(`Only ${stock} items are available.`);
  }

  const nextItems = existing
    ? items.map((item) =>
        String(item.product?.id) === String(product.id)
          ? { ...item, product, quantity: nextQuantity }
          : item
      )
    : [...items, { id: `guest-${product.id}`, product, quantity: Number(quantity) }];

  return saveGuestCart(nextItems);
}

export function updateGuestCartItem(itemId, quantity) {
  const items = getGuestCart();
  const item = items.find((entry) => String(entry.id) === String(itemId));
  if (!item) return items;

  const nextQuantity = Number(quantity);
  const stock = Number(item.product?.stock || 0);
  if (!Number.isInteger(nextQuantity) || nextQuantity < 1) {
    throw new Error("Quantity must be at least 1.");
  }
  if (nextQuantity > stock) {
    throw new Error(`Only ${stock} items are available.`);
  }

  return saveGuestCart(items.map((entry) =>
    String(entry.id) === String(itemId)
      ? { ...entry, quantity: nextQuantity }
      : entry
  ));
}

export function removeGuestCartItem(itemId) {
  return saveGuestCart(getGuestCart().filter(
    (item) => String(item.id) !== String(itemId)
  ));
}

export function clearGuestCart() {
  localStorage.removeItem(STORAGE_KEY);
}
