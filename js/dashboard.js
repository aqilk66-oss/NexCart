// NexCart - User Dashboard Controller
import { renderSharedNavbar, renderSharedFooter } from "./navbar.js";
import { requireAuth, updateUserProfile, uploadAvatar, logoutUser } from "./auth.js";
import { getUserOrders } from "./orders-service.js";
import { formatPrice } from "./state.js";

let currentProfile = null;

document.addEventListener('DOMContentLoaded', async () => {
  renderSharedNavbar();
  renderSharedFooter();

  // Guard page: Authenticated users only
  currentProfile = await requireAuth('login.html');
  if (!currentProfile) return;

  renderDashboardHeader(currentProfile);
  await loadUserOrders(currentProfile.uid);
  setupProfileForm(currentProfile);
  setupAvatarUpload(currentProfile.uid);
});

function renderDashboardHeader(profile) {
  const nameEl = document.getElementById('dash-user-name');
  const emailEl = document.getElementById('dash-user-email');
  const roleEl = document.getElementById('dash-user-role');
  const avatarEl = document.getElementById('dash-user-avatar');

  if (nameEl) nameEl.textContent = profile.fullName || profile.name || 'NexCart Member';
  if (emailEl) emailEl.textContent = profile.email;
  if (roleEl) roleEl.textContent = profile.role || 'user';
  if (avatarEl && (profile.avatarUrl || profile.avatar)) {
    avatarEl.src = profile.avatarUrl || profile.avatar;
  }

  const dashLogoutBtn = document.getElementById('dash-logout-btn');
  if (dashLogoutBtn) {
    dashLogoutBtn.addEventListener('click', () => logoutUser());
  }
}

async function loadUserOrders(uid) {
  const container = document.getElementById('dash-orders-container');
  if (!container) return;

  container.innerHTML = `
    <div style="padding: 2.5rem; text-align: center; color: var(--text-muted);">
      <div class="skeleton" style="height: 30px; width: 60%; margin: 0 auto 1rem;"></div>
      <div class="skeleton" style="height: 120px; width: 100%;"></div>
    </div>
  `;

  try {
    const orders = await getUserOrders(uid);

    if (orders.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 3.5rem 1.5rem; background: var(--bg-surface); border: 1px solid var(--border); border-radius: var(--radius-lg);">
          <div style="font-size: 2.5rem; margin-bottom: 0.75rem;">📦</div>
          <h3 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 0.25rem;">No Orders Yet</h3>
          <p style="color: var(--text-muted); font-size: 0.875rem; margin-bottom: 1.25rem;">You haven't placed any orders with NexCart yet.</p>
          <a href="products.html" class="btn btn-primary btn-sm">Explore Catalog</a>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="card" style="padding: 0; overflow: hidden;">
        <div class="table-responsive">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Date</th>
                <th>Purchased Items</th>
                <th>Total Paid</th>
                <th>Order Status</th>
              </tr>
            </thead>
            <tbody>
              ${orders.map(order => `
                <tr>
                  <td>
                    <strong style="color: var(--primary);">${order.orderId || order.id}</strong>
                  </td>
                  <td style="color: var(--text-muted); font-size: 0.85rem;">
                    ${order.createdAtClient ? new Date(order.createdAtClient).toLocaleDateString() : 'Recent'}
                  </td>
                  <td>
                    <div style="font-size: 0.85rem; font-weight: 600;">
                      ${(order.products || order.items || []).map(i => `${i.quantity}x ${i.name}`).join(', ') || '1 item'}
                    </div>
                  </td>
                  <td style="font-weight: 700; font-family: var(--font-heading);">
                    ${formatPrice(order.total || order.totalAmount)}
                  </td>
                  <td>
                    <div style="display: flex; align-items: center; gap: 0.5rem;">
                      <span class="badge ${getStatusBadgeClass(order.status)}">${order.status || 'Pending'}</span>
                      <a href="invoice.html?orderId=${order.orderId || order.id}" class="btn btn-outline btn-sm" style="padding: 0.2rem 0.5rem; font-size: 0.75rem;">Invoice</a>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  } catch (error) {
    console.error("Error loading user orders:", error);
  }
}

function getStatusBadgeClass(status) {
  switch((status || '').toLowerCase()) {
    case 'delivered': return 'badge-success';
    case 'shipped': return 'badge-secondary';
    case 'processing': return 'badge-primary';
    case 'cancelled': return 'badge-danger';
    default: return 'badge-accent';
  }
}

function setupProfileForm(profile) {
  const form = document.getElementById('profile-form');
  if (!form) return;

  const nameInput = document.getElementById('prof-name');
  const phoneInput = document.getElementById('prof-phone');

  if (nameInput && (profile.fullName || profile.name)) nameInput.value = profile.fullName || profile.name;
  if (phoneInput && profile.phone) phoneInput.value = profile.phone;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const newName = nameInput.value.trim();
    const newPhone = phoneInput ? phoneInput.value.trim() : '';

    const saveBtn = document.getElementById('save-profile-btn');
    saveBtn.disabled = true;
    saveBtn.textContent = 'Saving...';

    try {
      await updateUserProfile({ fullName: newName, name: newName, phone: newPhone });
      saveBtn.disabled = false;
      saveBtn.textContent = 'Save Changes';
      document.getElementById('dash-user-name').textContent = newName;
    } catch(err) {
      saveBtn.disabled = false;
      saveBtn.textContent = 'Save Changes';
    }
  });
}

function setupAvatarUpload(uid) {
  const fileInput = document.getElementById('dash-avatar-input');
  if (!fileInput) return;

  fileInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const downloadUrl = await uploadAvatar(file, uid);
      document.getElementById('dash-user-avatar').src = downloadUrl;
    } catch (err) {
      console.error("Avatar upload failure:", err);
    }
  });
}
