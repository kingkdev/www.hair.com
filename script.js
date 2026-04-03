const {
  PRODUCT,
  formatCurrency,
  getCart,
  getCartCount,
  getCartSubtotal,
  addItemToCart,
  updateCartItemQuantity,
  removeCartItem,
} = window.RootedGlowCart;

const navToggle = document.querySelector(".nav-toggle");
const navMenu = document.querySelector(".nav-menu");
const menuLinks = document.querySelectorAll(".nav-menu a");
const tiltCard = document.querySelector("[data-tilt-card]");
const tiltImage = document.querySelector("[data-tilt-image]");
const ctaButtons = document.querySelectorAll(".cta-button");
const addToCartButtons = document.querySelectorAll("[data-add-to-cart]");
const cartCountEls = document.querySelectorAll("[data-cart-count]");
const openCartButtons = document.querySelectorAll("[data-open-cart]");
const closeCartButtons = document.querySelectorAll("[data-close-cart]");
const closeCartLink = document.querySelector("[data-close-cart-link]");
const cartOverlay = document.querySelector("[data-cart-overlay]");
const cartDrawer = document.querySelector("[data-cart-drawer]");
const cartItems = document.querySelector("[data-cart-items]");
const cartEmpty = document.querySelector("[data-cart-empty]");
const cartSubtotal = document.querySelector("[data-cart-subtotal]");
const checkoutButton = document.querySelector("[data-checkout-button]");
const cartToast = document.querySelector("[data-cart-toast]");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (navToggle && navMenu) {
  navToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  });

  menuLinks.forEach((link) => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Open menu");
    });
  });
}

if (tiltCard && tiltImage && !prefersReducedMotion.matches) {
  const updateTilt = (event) => {
    const rect = tiltCard.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    const rotateY = (x - 0.5) * 10;
    const rotateX = (0.5 - y) * 8;

    tiltCard.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    tiltImage.style.transform = `translate3d(${rotateY * 0.8}px, ${rotateX * -0.8}px, 0)`;
  };

  const resetTilt = () => {
    tiltCard.style.transform = "";
    tiltImage.style.transform = "";
  };

  tiltCard.addEventListener("pointermove", updateTilt);
  tiltCard.addEventListener("pointerleave", resetTilt);
}

const setCartCount = () => {
  const count = getCartCount();

  cartCountEls.forEach((element) => {
    element.textContent = count;
    element.classList.toggle("is-empty", count === 0);
  });
};

const renderCart = () => {
  if (!cartItems || !cartEmpty || !cartSubtotal || !checkoutButton) {
    return;
  }

  const cart = getCart();
  const hasItems = cart.length > 0;

  cartEmpty.hidden = hasItems;
  cartItems.innerHTML = hasItems
    ? cart
        .map(
          (item) => `
            <article class="cart-item">
              <img class="cart-item-image" src="${item.image}" alt="${item.imageAlt}">
              <div class="cart-item-copy">
                <div class="cart-item-top">
                  <div>
                    <h3>${item.name}</h3>
                    <p>${formatCurrency(item.priceCents)}</p>
                  </div>
                  <button class="cart-remove" type="button" data-remove-item="${item.id}">Remove</button>
                </div>
                <div class="cart-item-controls">
                  <div class="quantity-control" aria-label="Quantity controls">
                    <button type="button" data-decrease-item="${item.id}" aria-label="Decrease quantity">-</button>
                    <span>${item.quantity}</span>
                    <button type="button" data-increase-item="${item.id}" aria-label="Increase quantity">+</button>
                  </div>
                  <strong>${formatCurrency(item.priceCents * item.quantity)}</strong>
                </div>
              </div>
            </article>
          `
        )
        .join("")
    : "";

  cartSubtotal.textContent = formatCurrency(getCartSubtotal(cart));
  checkoutButton.classList.toggle("is-disabled", !hasItems);
  checkoutButton.setAttribute("aria-disabled", String(!hasItems));
  checkoutButton.tabIndex = hasItems ? 0 : -1;
  setCartCount();
};

const openCart = () => {
  if (!cartDrawer || !cartOverlay) {
    return;
  }

  renderCart();
  cartOverlay.hidden = false;
  cartDrawer.hidden = false;

  window.requestAnimationFrame(() => {
    document.body.classList.add("cart-open");
    cartOverlay.classList.add("is-visible");
    cartDrawer.classList.add("is-open");
    cartDrawer.setAttribute("aria-hidden", "false");
    openCartButtons.forEach((button) => button.setAttribute("aria-expanded", "true"));
  });
};

const closeCart = () => {
  if (!cartDrawer || !cartOverlay) {
    return;
  }

  document.body.classList.remove("cart-open");
  cartOverlay.classList.remove("is-visible");
  cartDrawer.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
  openCartButtons.forEach((button) => button.setAttribute("aria-expanded", "false"));

  window.setTimeout(() => {
    if (!cartDrawer.classList.contains("is-open")) {
      cartOverlay.hidden = true;
      cartDrawer.hidden = true;
    }
  }, 220);
};

const showToast = (message) => {
  if (!cartToast) {
    return;
  }

  cartToast.textContent = message;
  cartToast.hidden = false;
  cartToast.classList.add("is-visible");

  window.clearTimeout(showToast.timerId);
  showToast.timerId = window.setTimeout(() => {
    cartToast.classList.remove("is-visible");
    window.setTimeout(() => {
      cartToast.hidden = true;
    }, 180);
  }, 2000);
};

addToCartButtons.forEach((button) => {
  button.addEventListener("click", () => {
    addItemToCart(PRODUCT, 1);
    renderCart();
    showToast("Added to cart");
  });
});

openCartButtons.forEach((button) => {
  button.addEventListener("click", () => {
    openCart();
  });
});

closeCartButtons.forEach((button) => {
  button.addEventListener("click", () => {
    closeCart();
  });
});

if (cartOverlay) {
  cartOverlay.addEventListener("click", closeCart);
}

if (closeCartLink) {
  closeCartLink.addEventListener("click", closeCart);
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeCart();
  }
});

if (cartItems) {
  cartItems.addEventListener("click", (event) => {
    const decreaseButton = event.target.closest("[data-decrease-item]");
    const increaseButton = event.target.closest("[data-increase-item]");
    const removeButton = event.target.closest("[data-remove-item]");

    if (decreaseButton) {
      const { decreaseItem } = decreaseButton.dataset;
      const currentItem = getCart().find((item) => item.id === decreaseItem);

      if (currentItem) {
        updateCartItemQuantity(decreaseItem, currentItem.quantity - 1);
        renderCart();
      }
    }

    if (increaseButton) {
      const { increaseItem } = increaseButton.dataset;
      const currentItem = getCart().find((item) => item.id === increaseItem);

      if (currentItem) {
        updateCartItemQuantity(increaseItem, currentItem.quantity + 1);
        renderCart();
      }
    }

    if (removeButton) {
      removeCartItem(removeButton.dataset.removeItem);
      renderCart();
    }
  });
}

if (checkoutButton) {
  checkoutButton.addEventListener("click", (event) => {
    if (getCart().length === 0) {
      event.preventDefault();
    }
  });
}

window.addEventListener("cart:updated", renderCart);

let idleTimer;
const startIdleTimer = () => {
  clearTimeout(idleTimer);
  ctaButtons.forEach((button) => button.classList.remove("cta-idle"));

  if (prefersReducedMotion.matches) {
    return;
  }

  idleTimer = window.setTimeout(() => {
    ctaButtons.forEach((button) => button.classList.add("cta-idle"));
  }, 5000);
};

["mousemove", "keydown", "scroll", "touchstart"].forEach((eventName) => {
  window.addEventListener(eventName, startIdleTimer, { passive: true });
});

const url = new URL(window.location.href);
if (url.searchParams.get("cart") === "open") {
  openCart();
}

setCartCount();
renderCart();
startIdleTimer();
