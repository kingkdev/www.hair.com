const {
  formatCurrency,
  getCart,
  getCartCount,
  getCartSubtotal,
  buildOrder,
  saveLastOrder,
  getLastOrder,
  clearLastOrder,
  clearCart,
} = window.RootedGlowCart;

const cartCountEls = document.querySelectorAll("[data-cart-count]");
const checkoutLayout = document.querySelector("[data-checkout-layout]");
const checkoutForm = document.querySelector("[data-checkout-form]");
const emptyState = document.querySelector("[data-empty-state]");
const confirmationPanel = document.querySelector("[data-confirmation]");
const intro = document.querySelector("[data-checkout-intro]");
const summaryItems = document.querySelector("[data-summary-items]");
const summarySubtotal = document.querySelector("[data-summary-subtotal]");
const summaryTotal = document.querySelector("[data-summary-total]");
const confirmationOrderId = document.querySelector("[data-confirmation-order-id]");
const confirmationEmail = document.querySelector("[data-confirmation-email]");
const confirmationSummary = document.querySelector("[data-confirmation-summary]");

const params = new URLSearchParams(window.location.search);
let isConfirmationView = false;

const setCartCount = () => {
  const count = getCartCount();

  cartCountEls.forEach((element) => {
    element.textContent = count;
    element.classList.toggle("is-empty", count === 0);
  });
};

const renderSummaryItems = (items, target) => {
  target.innerHTML = items
    .map(
      (item) => `
        <article class="summary-item">
          <img class="summary-item-image" src="${item.image}" alt="${item.imageAlt}">
          <div class="summary-item-copy">
            <div>
              <h3>${item.name}</h3>
              <p>Qty ${item.quantity}</p>
            </div>
            <strong>${formatCurrency(item.priceCents * item.quantity)}</strong>
          </div>
        </article>
      `
    )
    .join("");
};

const renderCheckout = () => {
  if (isConfirmationView) {
    return;
  }

  const cart = getCart();
  const hasItems = cart.length > 0;

  if (!summaryItems || !summarySubtotal || !summaryTotal || !checkoutLayout || !emptyState) {
    return;
  }

  if (hasItems) {
    renderSummaryItems(cart, summaryItems);
    summarySubtotal.textContent = formatCurrency(getCartSubtotal(cart));
    summaryTotal.textContent = formatCurrency(getCartSubtotal(cart));
  } else {
    summaryItems.innerHTML = "";
    summarySubtotal.textContent = formatCurrency(0);
    summaryTotal.textContent = formatCurrency(0);
  }

  checkoutLayout.hidden = !hasItems;
  emptyState.hidden = hasItems;
};

const showConfirmation = (order) => {
  if (!confirmationPanel || !confirmationOrderId || !confirmationEmail || !confirmationSummary) {
    return;
  }

  isConfirmationView = true;

  if (intro) {
    intro.hidden = true;
  }

  if (checkoutLayout) {
    checkoutLayout.hidden = true;
  }

  if (emptyState) {
    emptyState.hidden = true;
  }

  confirmationOrderId.textContent = `Order ${order.id}`;
  confirmationEmail.textContent = `A confirmation was sent to ${order.email}.`;
  confirmationSummary.innerHTML = `
    ${order.items
      .map(
        (item) => `
          <div class="confirmation-summary-row">
            <span>${item.name} x${item.quantity}</span>
            <strong>${formatCurrency(item.priceCents * item.quantity)}</strong>
          </div>
        `
      )
      .join("")}
    <div class="confirmation-summary-row">
      <span>Total</span>
      <strong>${formatCurrency(order.totalCents)}</strong>
    </div>
  `;

  confirmationPanel.hidden = false;
};

if (params.get("confirmed") === "1") {
  const lastOrder = getLastOrder();

  if (lastOrder) {
    showConfirmation(lastOrder);
    clearLastOrder();
  }
}

if (checkoutForm) {
  checkoutForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!checkoutForm.reportValidity()) {
      return;
    }

    const cart = getCart();

    if (cart.length === 0) {
      renderCheckout();
      return;
    }

    const formData = new FormData(checkoutForm);
    const order = buildOrder({
      email: formData.get("email"),
      name: formData.get("name"),
      address: formData.get("address"),
      city: formData.get("city"),
      state: formData.get("state"),
      zip: formData.get("zip"),
    });

    saveLastOrder(order);
    clearCart();
    window.location.href = "checkout.html?confirmed=1";
  });
}

window.addEventListener("cart:updated", () => {
  setCartCount();
  renderCheckout();
});

setCartCount();
renderCheckout();
