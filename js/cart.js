// NexCart - Shopping Cart Controller
import { renderSharedNavbar, renderSharedFooter } from "./navbar.js";
import { 
  getCartSummary, 
  updateCartQuantity, 
  removeFromCart, 
  applyCoupon, 
  removeCoupon, 
  formatPrice, 
  clearCart 
} from "./state.js";
import { initLazyImageLoader, setButtonLoading } from "./loader.js";

document.addEventListener('DOMContentLoaded', () => {
  renderSharedNavbar();
  renderSharedFooter();

  renderCartPage();

  window.addEventListener('nexcart:cart-updated', () => {
    renderCartPage();
  });
});

function renderCartPage() {
  const summary = getCartSummary();
  const cartTableContainer = document.getElementById('cart-items-container');
  const summaryCard = document.getElementById('cart-summary-box');

  if (!cartTableContainer || !summaryCard) return;

  if (summary.cart.length === 0) {
    cartTableContainer.innerHTML = `
      <div style="text-align: center; padding: 4rem 2rem; background: var(--bg-surface); border: 1px solid var(--border); border-radius: var(--radius-lg);">
        <div style="font-size: 3.5rem; margin-bottom: 1rem;">🛒</div>
        <h2 style="font-size: 1.5rem; font-weight: 700; margin-bottom: 0.5rem;">Your Cart is Empty</h2>
        <p style="color: var(--text-muted); margin-bottom: 1.5rem;">Looks like you haven't added anything to your cart yet.</p>
        <a href="products.html" class="btn btn-primary btn-lg">Explore Our Catalog</a>
      </div>
    `;
    summaryCard.style.display = 'none';
    return;
  }

  summaryCard.style.display = 'block';

  // Render Table
  cartTableContainer.innerHTML = `
    <div class="card" style="padding: 0; overflow: hidden;">
      <div style="padding: 1.25rem 1.5rem; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center;">
        <h2 style="font-size: 1.25rem;">Shopping Bag (${summary.itemCount} items)</h2>
        <button id="clear-all-cart-btn" class="btn btn-ghost btn-sm text-danger">Clear All</button>
      </div>

      <div class="table-responsive">
        <table class="cart-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Price</th>
              <th>Quantity</th>
              <th>Subtotal</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            ${summary.cart.map(item => `
              <tr data-cart-id="${item.id}">
                <td>
                  <div class="cart-product-cell">
                    <img src="${item.image}" class="cart-thumb" alt="${item.name}" />
                    <div>
                      <a href="product-details.html?id=${item.id}" style="font-weight: 700; font-size: 0.95rem; display: block; margin-bottom: 0.25rem;">
                        ${item.name}
                      </a>
                      <span class="badge badge-primary">${item.category}</span>
                    </div>
                  </div>
                </td>
                <td style="font-weight: 600;">${formatPrice(item.price)}</td>
                <td>
                  <div class="quantity-control">
                    <button class="quantity-btn cart-qty-minus" data-id="${item.id}">-</button>
                    <input type="text" class="quantity-input" value="${item.quantity}" readonly />
                    <button class="quantity-btn cart-qty-plus" data-id="${item.id}" ${item.quantity >= item.stock ? 'disabled' : ''}>+</button>
                  </div>
                </td>
                <td style="font-weight: 700; color: var(--primary); font-family: var(--font-heading);">
                  ${formatPrice(item.price * item.quantity)}
                </td>
                <td>
                  <button class="btn-icon btn-sm text-danger cart-remove-item" data-id="${item.id}" title="Remove item">
                    <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  // Render Order Summary Box
  summaryCard.innerHTML = `
    <div class="order-summary-card">
      <h3 style="font-size: 1.25rem; font-weight: 700; margin-bottom: 1.25rem;">Order Summary</h3>

      <!-- Promo Code Form -->
      <div style="margin-bottom: 1.5rem;">
        <label class="form-label" style="font-size: 0.825rem;">Have a Promo Code?</label>
        ${summary.coupon ? `
          <div style="display: flex; justify-content: space-between; align-items: center; background: var(--success-light); border: 1px solid var(--success); padding: 0.6rem 0.85rem; border-radius: var(--radius-md);">
            <div>
              <strong style="color: var(--success); font-size: 0.85rem;">${summary.coupon.code}</strong>
              <div style="font-size: 0.75rem; color: var(--text-muted);">${summary.coupon.desc}</div>
            </div>
            <button id="btn-remove-coupon" class="btn btn-ghost btn-sm text-danger" style="padding: 0.2rem 0.5rem; font-size: 0.8rem;">Remove</button>
          </div>
        ` : `
          <form id="coupon-form" style="display: flex; gap: 0.5rem;">
            <input type="text" id="coupon-input" class="form-control" placeholder="e.g. NEXCART10, FREESHIP" style="text-transform: uppercase;" required />
            <button type="submit" class="btn btn-outline btn-sm" style="flex-shrink: 0;">Apply</button>
          </form>
          <div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 0.35rem;">
            Try <strong>NEXCART10</strong> (10% off) or <strong>WELCOME20</strong> (20% off)
          </div>
        `}
      </div>

      <!-- Breakdown Rows -->
      <div class="summary-row">
        <span>Items Subtotal</span>
        <span style="font-weight: 600;">${formatPrice(summary.subtotal)}</span>
      </div>

      ${summary.discount > 0 ? `
        <div class="summary-row" style="color: var(--success);">
          <span>Promo Discount</span>
          <span style="font-weight: 700;">-${formatPrice(summary.discount)}</span>
        </div>
      ` : ''}

      <div class="summary-row">
        <span>Estimated Shipping</span>
        <span>${summary.shipping === 0 ? '<strong style="color: var(--success);">FREE</strong>' : formatPrice(summary.shipping)}</span>
      </div>

      <div class="summary-row">
        <span>Estimated Tax (5%)</span>
        <span>${formatPrice(summary.tax)}</span>
      </div>

      <div class="summary-row total">
        <span>Estimated Total</span>
        <span style="color: var(--primary); font-size: 1.5rem;">${formatPrice(summary.total)}</span>
      </div>

      <div style="margin-top: 1.5rem; display: flex; flex-direction: column; gap: 0.75rem;">
        <a href="checkout.html" class="btn btn-primary btn-full btn-lg">
          Proceed to Checkout
          <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
        </a>
        <a href="products.html" class="btn btn-ghost btn-full btn-sm" style="text-align: center;">
          ← Continue Shopping
        </a>
      </div>
    </div>
  `;

  // Attach Listeners
  attachCartInteractions(summary);
}

function attachCartInteractions(summary) {
  // Clear Cart
  const clearBtn = document.getElementById('clear-all-cart-btn');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (confirm('Are you sure you want to clear your shopping bag?')) {
        clearCart();
      }
    });
  }

  // Quantity Stepper
  document.querySelectorAll('.cart-qty-minus').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      const item = summary.cart.find(i => i.id === id);
      if (item) updateCartQuantity(id, item.quantity - 1);
    });
  });

  document.querySelectorAll('.cart-qty-plus').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      const item = summary.cart.find(i => i.id === id);
      if (item) updateCartQuantity(id, item.quantity + 1);
    });
  });

  // Remove Item
  document.querySelectorAll('.cart-remove-item').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      removeFromCart(id);
    });
  });

  // Coupon Form
  const couponForm = document.getElementById('coupon-form');
  if (couponForm) {
    couponForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const code = document.getElementById('coupon-input').value;
      const applyBtn = couponForm.querySelector('button[type="submit"]');
      if (applyBtn) setButtonLoading(applyBtn, true, 'Checking...');
      await new Promise(r => setTimeout(r, 350));
      applyCoupon(code);
      if (applyBtn) setButtonLoading(applyBtn, false);
    });
  }

  // Remove Coupon
  const removeCouponBtn = document.getElementById('btn-remove-coupon');
  if (removeCouponBtn) {
    removeCouponBtn.addEventListener('click', () => {
      removeCoupon();
    });
  }
}
