// NexCart - Global Application State Manager
// Cart, Wishlist, Currency, Theme & Toast System

const CART_STORAGE_KEY = 'nexcart_cart';
const WISHLIST_STORAGE_KEY = 'nexcart_wishlist';
const THEME_STORAGE_KEY = 'nexcart_theme';
const COUPON_STORAGE_KEY = 'nexcart_active_coupon';

// Valid Coupons
export const VALID_COUPONS = {
  'NEXCART10': { discount: 0.10, desc: '10% Off Entire Order' },
  'WELCOME20': { discount: 0.20, desc: '20% Off Welcome Discount' },
  'SUPER50': { discount: 50, fixed: true, desc: '$50 Off Orders' },
  'FREESHIP': { freeShipping: true, desc: 'Free Express Shipping' }
};

// --- Theme Management ---
export function initTheme() {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY) || 'light';
  applyTheme(savedTheme);
}

export function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  const newTheme = current === 'dark' ? 'light' : 'dark';
  applyTheme(newTheme);
  return newTheme;
}

export function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(THEME_STORAGE_KEY, theme);
  window.dispatchEvent(new CustomEvent('nexcart:theme-change', { detail: { theme } }));
}

// --- Cart Management ---
export function getCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Error reading cart from localStorage', e);
    return [];
  }
}

export function saveCart(cart) {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  window.dispatchEvent(new CustomEvent('nexcart:cart-updated', { detail: { cart } }));
}

export function addToCart(product, quantity = 1, options = {}) {
  const cart = getCart();
  const existingIndex = cart.findIndex(item => item.id === product.id);

  if (existingIndex > -1) {
    cart[existingIndex].quantity += quantity;
    showToast('Updated Cart', `Increased quantity of "${product.name}" in your cart.`, 'success');
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: Number(product.discountPrice || product.price),
      originalPrice: Number(product.price),
      image: Array.isArray(product.images) && product.images.length > 0 ? product.images[0] : (product.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80'),
      category: product.category || 'General',
      quantity: quantity,
      stock: product.stockQuantity || product.stock || 50,
      options
    });
    showToast('Added to Cart', `"${product.name}" is now in your cart!`, 'success');
  }

  saveCart(cart);
  return cart;
}

export function updateCartQuantity(productId, newQty) {
  let cart = getCart();
  if (newQty <= 0) {
    return removeFromCart(productId);
  }
  const item = cart.find(i => i.id === productId);
  if (item) {
    item.quantity = newQty;
    saveCart(cart);
  }
  return cart;
}

export function removeFromCart(productId) {
  let cart = getCart();
  const removed = cart.find(i => i.id === productId);
  cart = cart.filter(item => item.id !== productId);
  saveCart(cart);
  if (removed) {
    showToast('Item Removed', `Removed "${removed.name}" from your cart.`, 'info');
  }
  return cart;
}

export function clearCart() {
  localStorage.removeItem(CART_STORAGE_KEY);
  localStorage.removeItem(COUPON_STORAGE_KEY);
  window.dispatchEvent(new CustomEvent('nexcart:cart-updated', { detail: { cart: [] } }));
}

export function getCartSummary() {
  const cart = getCart();
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Active coupon
  let coupon = null;
  try {
    const rawCoupon = localStorage.getItem(COUPON_STORAGE_KEY);
    if (rawCoupon) coupon = JSON.parse(rawCoupon);
  } catch (e) {}

  let discount = 0;
  let isFreeShipping = false;

  if (coupon && VALID_COUPONS[coupon.code]) {
    const cData = VALID_COUPONS[coupon.code];
    if (cData.discount) {
      discount = subtotal * cData.discount;
    } else if (cData.fixed) {
      discount = Math.min(subtotal, cData.discount);
    }
    if (cData.freeShipping) {
      isFreeShipping = true;
    }
  }

  // Shipping rules ($15 standard, Free over $100 or with promo)
  const shipping = subtotal === 0 ? 0 : (subtotal >= 100 || isFreeShipping ? 0 : 15.00);
  // Estimated 5% Sales Tax
  const tax = subtotal > 0 ? (subtotal - discount) * 0.05 : 0;
  const total = Math.max(0, subtotal - discount + shipping + tax);

  return {
    cart,
    itemCount,
    subtotal,
    discount,
    shipping,
    tax,
    total,
    coupon
  };
}

export function applyCoupon(code) {
  const clean = code.trim().toUpperCase();
  if (VALID_COUPONS[clean]) {
    localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify({ code: clean, ...VALID_COUPONS[clean] }));
    showToast('Coupon Applied', `Code "${clean}" successfully applied!`, 'success');
    window.dispatchEvent(new CustomEvent('nexcart:cart-updated', { detail: { cart: getCart() } }));
    return { success: true, coupon: VALID_COUPONS[clean] };
  } else {
    showToast('Invalid Coupon', `Code "${code}" is not valid.`, 'error');
    return { success: false, message: 'Invalid coupon code' };
  }
}

export function removeCoupon() {
  localStorage.removeItem(COUPON_STORAGE_KEY);
  showToast('Coupon Removed', 'Promo code removed from order.', 'info');
  window.dispatchEvent(new CustomEvent('nexcart:cart-updated', { detail: { cart: getCart() } }));
}

// --- Wishlist Management ---
export function getWishlist() {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

export function toggleWishlist(product) {
  let wishlist = getWishlist();
  const exists = wishlist.some(item => item.id === product.id);

  if (exists) {
    wishlist = wishlist.filter(item => item.id !== product.id);
    showToast('Wishlist Updated', `Removed "${product.name}" from your wishlist.`, 'info');
  } else {
    wishlist.push({
      id: product.id,
      name: product.name,
      price: product.discountPrice || product.price,
      originalPrice: product.price,
      image: Array.isArray(product.images) && product.images.length > 0 ? product.images[0] : (product.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80'),
      category: product.category || 'General',
      rating: product.rating || 5,
      stock: product.stockQuantity || 50
    });
    showToast('Added to Wishlist', `"${product.name}" saved to your wishlist!`, 'success');
  }

  localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
  window.dispatchEvent(new CustomEvent('nexcart:wishlist-updated', { detail: { wishlist } }));
  return !exists;
}

export function isInWishlist(productId) {
  const wishlist = getWishlist();
  return wishlist.some(item => item.id === productId);
}

// --- Toast System ---
export function showToast(title, message, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;

  const iconSvg = type === 'success' 
    ? `<svg class="toast-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>`
    : type === 'error'
    ? `<svg class="toast-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>`
    : `<svg class="toast-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`;

  toast.innerHTML = `
    ${iconSvg}
    <div class="toast-content">
      <div class="toast-title">${title}</div>
      <div class="toast-message">${message}</div>
    </div>
    <button class="toast-close" aria-label="Close">&times;</button>
    <div class="toast-progress"></div>
  `;

  const closeBtn = toast.querySelector('.toast-close');
  closeBtn.onclick = () => removeToast(toast);

  container.appendChild(toast);

  const timeout = setTimeout(() => {
    removeToast(toast);
  }, 3500);

  function removeToast(el) {
    clearTimeout(timeout);
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    setTimeout(() => el.remove(), 300);
  }
}

// --- Currency Formatter ---
export function formatPrice(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2
  }).format(amount || 0);
}
