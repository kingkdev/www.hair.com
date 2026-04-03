(function () {
  const CART_KEY = "rooted-glow-cart";
  const LAST_ORDER_KEY = "rooted-glow-last-order";

  const PRODUCT = {
    id: "rooted-glow-hair-oil",
    name: "Rooted Glow Natural Hair Oil",
    priceCents: 1800,
    image: "assets/hair-oil-product.png",
    imageAlt: "Natural hair oil product bottle",
  };

  const formatCurrency = (amountCents) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amountCents / 100);

  const readJSON = (key, fallback) => {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  };

  const writeJSON = (key, value) => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage failures and continue with the in-memory flow.
    }
  };

  const emitCartUpdate = (cart) => {
    window.dispatchEvent(
      new CustomEvent("cart:updated", {
        detail: {
          cart,
          count: getCartCount(cart),
          subtotal: getCartSubtotal(cart),
        },
      })
    );
  };

  const getCart = () => readJSON(CART_KEY, []);

  const saveCart = (cart) => {
    writeJSON(CART_KEY, cart);
    emitCartUpdate(cart);
    return cart;
  };

  const getCartCount = (cart = getCart()) =>
    cart.reduce((total, item) => total + item.quantity, 0);

  const getCartSubtotal = (cart = getCart()) =>
    cart.reduce((total, item) => total + item.priceCents * item.quantity, 0);

  const addItemToCart = (product, quantity = 1) => {
    const cart = getCart();
    const existingItem = cart.find((item) => item.id === product.id);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        priceCents: product.priceCents,
        image: product.image,
        imageAlt: product.imageAlt,
        quantity,
      });
    }

    return saveCart(cart);
  };

  const updateCartItemQuantity = (productId, nextQuantity) => {
    const cart = getCart();
    const item = cart.find((entry) => entry.id === productId);

    if (!item) {
      return cart;
    }

    if (nextQuantity <= 0) {
      return removeCartItem(productId);
    }

    item.quantity = Math.min(99, nextQuantity);
    return saveCart(cart);
  };

  const removeCartItem = (productId) => {
    const nextCart = getCart().filter((item) => item.id !== productId);
    return saveCart(nextCart);
  };

  const clearCart = () => saveCart([]);

  const buildOrder = (details) => {
    const cart = getCart();

    return {
      id: `RG-${Date.now().toString().slice(-6)}`,
      placedAt: new Date().toISOString(),
      items: cart,
      subtotalCents: getCartSubtotal(cart),
      totalCents: getCartSubtotal(cart),
      email: details.email,
      shipping: {
        name: details.name,
        address: details.address,
        city: details.city,
        state: details.state,
        zip: details.zip,
      },
    };
  };

  const saveLastOrder = (order) => writeJSON(LAST_ORDER_KEY, order);
  const getLastOrder = () => readJSON(LAST_ORDER_KEY, null);
  const clearLastOrder = () => {
    try {
      window.localStorage.removeItem(LAST_ORDER_KEY);
    } catch {
      // Ignore storage failures.
    }
  };

  window.RootedGlowCart = {
    PRODUCT,
    formatCurrency,
    getCart,
    getCartCount,
    getCartSubtotal,
    addItemToCart,
    updateCartItemQuantity,
    removeCartItem,
    clearCart,
    buildOrder,
    saveLastOrder,
    getLastOrder,
    clearLastOrder,
  };
})();
