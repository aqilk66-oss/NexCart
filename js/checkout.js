// NexCart - Checkout Controller with Automated Inventory Stock Deduction
import { renderSharedNavbar, renderSharedFooter } from "./navbar.js";
import { getCartSummary, formatPrice } from "./state.js";
import { getCurrentUserProfile } from "./auth.js";
import { placeOrder } from "./orders-service.js";
import { reduceInventoryStock } from "./inventory-service.js";
import { showOrderProcessingModal, setButtonLoading } from "./loader.js";

document.addEventListener('DOMContentLoaded', async () => {
  renderSharedNavbar();
  renderSharedFooter();

  const summary = getCartSummary();
  if (summary.cart.length === 0) {
    window.location.href = 'cart.html';
    return;
  }

  renderCheckoutSummary(summary);
  await prefillUserData();
  setupCheckoutForm(summary);
});

function renderCheckoutSummary(summary) {
  const container = document.getElementById('checkout-order-summary');
  if (!container) return;

  container.innerHTML = `
    <div class="order-summary-card">
      <h3 style="font-size: 1.25rem; font-weight: 700; margin-bottom: 1.25rem;">Order Review</h3>

      <div style="max-height: 240px; overflow-y: auto; margin-bottom: 1.25rem; display: flex; flex-direction: column; gap: 0.75rem;">
        ${summary.cart.map(item => `
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; font-size: 0.875rem;">
            <div style="display: flex; align-items: center; gap: 0.75rem;">
              <img src="${item.image || item.imageUrl}" style="width: 44px; height: 44px; border-radius: var(--radius-sm); object-fit: cover;" alt="${item.name}" />
              <div>
                <div style="font-weight: 600; max-width: 160px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${item.name}</div>
                <div style="color: var(--text-muted); font-size: 0.75rem;">Qty: ${item.quantity} × ${formatPrice(item.price)}</div>
              </div>
            </div>
            <strong style="color: var(--primary);">${formatPrice(item.price * item.quantity)}</strong>
          </div>
        `).join('')}
      </div>

      <div class="summary-row">
        <span>Subtotal</span>
        <span style="font-weight: 600;">${formatPrice(summary.subtotal)}</span>
      </div>

      ${summary.discount > 0 ? `
        <div class="summary-row" style="color: var(--success);">
          <span>Promo Discount</span>
          <span style="font-weight: 700;">-${formatPrice(summary.discount)}</span>
        </div>
      ` : ''}

      <div class="summary-row">
        <span>Shipping</span>
        <span>${summary.shipping === 0 ? '<strong style="color: var(--success);">FREE</strong>' : formatPrice(summary.shipping)}</span>
      </div>

      <div class="summary-row">
        <span>Estimated Tax (5%)</span>
        <span>${formatPrice(summary.tax)}</span>
      </div>

      <div class="summary-row total">
        <span>Total Due</span>
        <span style="color: var(--primary); font-size: 1.5rem;">${formatPrice(summary.total)}</span>
      </div>
    </div>
  `;
}

async function prefillUserData() {
  const profile = await getCurrentUserProfile();
  if (profile) {
    const nameInput = document.getElementById('cust-name');
    const emailInput = document.getElementById('cust-email');
    const phoneInput = document.getElementById('cust-phone');

    if (nameInput && (profile.fullName || profile.name)) nameInput.value = profile.fullName || profile.name;
    if (emailInput && profile.email) emailInput.value = profile.email;
    if (phoneInput && profile.phone) phoneInput.value = profile.phone;
  }
}

function setupCheckoutForm(summary) {
  const form = document.getElementById('checkout-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = document.getElementById('place-order-btn');
    if (submitBtn) setButtonLoading(submitBtn, true, 'Securing Transaction...');

    // Launch Professional Multi-Step Checkout Modal
    const orderModal = showOrderProcessingModal([
      'Validating order & shipping info...',
      'Securing payment transaction...',
      'Reserving inventory & deducting stock...',
      'Finalizing invoice & dispatching order...'
    ]);

    const profile = await getCurrentUserProfile();
    const customerName = document.getElementById('cust-name').value.trim();
    const customerEmail = document.getElementById('cust-email').value.trim();
    const customerPhone = document.getElementById('cust-phone').value.trim();

    const customerAddress = {
      street: document.getElementById('cust-street').value.trim(),
      city: document.getElementById('cust-city').value.trim(),
      state: document.getElementById('cust-state').value.trim(),
      zip: document.getElementById('cust-zip').value.trim(),
      country: document.getElementById('cust-country').value.trim()
    };

    const paymentMethod = document.querySelector('input[name="payment-method"]:checked')?.value || 'Credit Card';

    const orderPayload = {
      userId: profile ? profile.uid : 'guest',
      customerName: customerName,
      customerEmail: customerEmail,
      customerPhone: customerPhone,
      customerAddress: customerAddress,
      products: summary.cart.map(item => ({
        productId: item.id || item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        imageUrl: item.image || item.imageUrl
      })),
      subtotal: summary.subtotal,
      discount: summary.discount,
      shipping: summary.shipping,
      tax: summary.tax,
      total: summary.total,
      paymentMethod: paymentMethod
    };

    try {
      // Step 1 -> 2
      await new Promise(r => setTimeout(r, 450));
      orderModal.advanceStep(1);

      // Place order in Firestore
      const res = await placeOrder(orderPayload);
      
      // Step 2 -> 3
      await new Promise(r => setTimeout(r, 400));
      orderModal.advanceStep(2);

      if (res && res.success) {
        // Step 3 -> 4 Deduct Stock
        await reduceInventoryStock(summary.cart);
        orderModal.advanceStep(3);

        // Success state
        await new Promise(r => setTimeout(r, 400));
        orderModal.showSuccess('Order Placed Successfully!', 'Transferring you to your official receipt...');

        setTimeout(() => {
          window.location.href = `order-success.html?orderId=${res.orderId}`;
        }, 1200);
      } else {
        throw new Error(res?.error || 'Unable to place order.');
      }
    } catch (error) {
      console.error('Checkout processing error:', error);
      orderModal.showError(error.message || 'Payment or order storage failed.', () => {
        orderModal.close();
        if (submitBtn) setButtonLoading(submitBtn, false);
      });
      if (submitBtn) setButtonLoading(submitBtn, false);
    }
  });
}
