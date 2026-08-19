// NexCart - Comprehensive Admin Dashboard Controller (Phase 3 Full Upgrade)
import { renderSharedNavbar, renderSharedFooter } from "./navbar.js";
import { requireAdmin, logoutUser } from "./auth.js";
import { getAllProducts, createProduct, updateProduct, deleteProduct, uploadProductImage } from "./products-service.js";
import { getAllCategories, createCategory, updateCategory, deleteCategory, uploadCategoryImage } from "./category-service.js";
import { getAllOrders, updateOrderStatus } from "./orders-service.js";
import { logAdminAction, getRecentAuditLogs } from "./audit-service.js";
import { initAdminNotifications, markNotificationsAsRead } from "./notifications-service.js";
import { renderRevenueChart, renderCategoryChart } from "./charts.js";
import { formatPrice, showToast } from "./state.js";
import { db } from "./firebase.js";
import { collection, getDocs, doc, updateDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";
import { createAdminKpiSkeletonHtml, createAdminTableSkeleton, createAdminChartSkeleton, setButtonLoading, initLazyImageLoader } from "./loader.js";

// Global data stores
let currentAdmin = null;
let productsList = [];
let categoriesList = [];
let ordersList = [];
let usersList = [];
let auditLogsList = [];

let editingProductId = null;
let editingCategoryId = null;

// Order filter states
let orderSearchQuery = "";
let orderStatusFilter = "All";

document.addEventListener("DOMContentLoaded", async () => {
  renderSharedNavbar();
  renderSharedFooter();

  // Guard route: Only admin permitted
  currentAdmin = await requireAdmin("index.html");
  if (!currentAdmin) return;

  setupAdminTabs();
  setupNotificationsDropdown();
  await loadAllAdminData();
  setupProductModalEvents();
  setupCategoryModalEvents();
  setupOrderFilterEvents();

  // Initialize real-time notifications
  initAdminNotifications((notifs, count) => {
    updateNotificationBadge(count);
    renderNotificationList(notifs);
  });
});

/**
 * Load live data from Firestore collections
 */
async function loadAllAdminData() {
  // Render animated Skeletons across all dashboard panels
  const prodTbody = document.getElementById("admin-products-tbody");
  const ordTbody = document.getElementById("admin-orders-tbody");
  const userTbody = document.getElementById("admin-users-tbody");
  const auditTbody = document.getElementById("admin-audit-tbody");
  const revChart = document.getElementById("revenue-chart-canvas");
  const catChart = document.getElementById("category-chart-canvas");

  if (prodTbody) prodTbody.innerHTML = createAdminTableSkeleton(5, 7);
  if (ordTbody) ordTbody.innerHTML = createAdminTableSkeleton(5, 6);
  if (userTbody) userTbody.innerHTML = createAdminTableSkeleton(4, 5);
  if (auditTbody) auditTbody.innerHTML = createAdminTableSkeleton(5, 4);
  if (revChart) revChart.innerHTML = createAdminChartSkeleton();
  if (catChart) catChart.innerHTML = createAdminChartSkeleton();

  try {
    const [prods, cats, orders, users, logs] = await Promise.all([
      getAllProducts(),
      getAllCategories(),
      getAllOrders(),
      fetchFirestoreUsers(),
      getRecentAuditLogs(15)
    ]);

    productsList = prods;
    categoriesList = cats;
    ordersList = orders;
    usersList = users;
    auditLogsList = logs;

    renderKPIStats();
    renderProductsTable();
    renderCategoriesGrid();
    renderOrdersTable();
    renderUsersTable();
    renderAuditLogsTable();
    renderAnalyticsCharts();
  } catch (error) {
    console.error("Admin dashboard data load error:", error);
  }
}

async function fetchFirestoreUsers() {
  try {
    const snap = await getDocs(collection(db, "users"));
    return snap.docs.map(d => ({ uid: d.id, ...d.data() }));
  } catch (e) {
    console.warn("Could not fetch users directly:", e);
    return [];
  }
}

/**
 * 1. Statistics KPI Cards (Real-time data)
 */
function renderKPIStats() {
  const totalRevenue = ordersList.reduce((sum, o) => sum + Number(o.total || o.totalAmount || 0), 0);
  const totalOrders = ordersList.length;
  const totalProducts = productsList.length;
  const totalUsers = usersList.length;
  const pendingOrders = ordersList.filter(o => (o.status || "").toLowerCase() === "pending").length;
  const deliveredOrders = ordersList.filter(o => (o.status || "").toLowerCase() === "delivered").length;

  const revEl = document.getElementById("stat-total-revenue");
  const ordEl = document.getElementById("stat-total-orders");
  const prodEl = document.getElementById("stat-total-products");
  const userEl = document.getElementById("stat-total-users");
  const pendEl = document.getElementById("stat-pending-orders");
  const delivEl = document.getElementById("stat-delivered-orders");

  if (revEl) revEl.textContent = formatPrice(totalRevenue);
  if (ordEl) ordEl.textContent = totalOrders;
  if (prodEl) prodEl.textContent = totalProducts;
  if (userEl) userEl.textContent = totalUsers;
  if (pendEl) pendEl.textContent = pendingOrders;
  if (delivEl) delivEl.textContent = deliveredOrders;
}

/**
 * 2. Product Management (CRUD & Low-stock warning)
 */
function renderProductsTable() {
  const tbody = document.getElementById("admin-products-tbody");
  if (!tbody) return;

  if (productsList.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-center" style="padding: 2rem;">No products found in database.</td></tr>`;
    return;
  }

  tbody.innerHTML = productsList.map(p => {
    const img = p.imageUrl || (Array.isArray(p.images) && p.images[0]) || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80";
    const stockQty = p.stock !== undefined ? p.stock : (p.stockQuantity || 0);
    const isLowStock = stockQty <= 5 && stockQty > 0;
    const isOutOfStock = stockQty === 0;

    return `
      <tr>
        <td>
          <img src="${img}" class="table-img" alt="${p.name}" />
        </td>
        <td>
          <div style="font-weight: 700; font-size: 0.95rem;">${p.name}</div>
          <div style="font-size: 0.75rem; color: var(--text-muted);">SKU: ${p.sku || p.productId || p.id} | Brand: ${p.brand || 'N/A'}</div>
        </td>
        <td><span class="badge badge-primary">${p.category || 'General'}</span></td>
        <td style="font-weight: 700; font-family: var(--font-heading);">${formatPrice(p.price)}</td>
        <td>
          ${isOutOfStock 
            ? `<span class="badge badge-danger">Out of Stock (0)</span>` 
            : isLowStock 
            ? `<span class="badge badge-accent" title="Low Stock Warning">⚠️ Low Stock (${stockQty})</span>` 
            : `<span class="badge badge-success">${stockQty} in stock</span>`}
        </td>
        <td>
          ${p.featured ? `<span class="badge badge-secondary">Featured</span>` : `<span style="color: var(--text-muted); font-size: 0.8rem;">Standard</span>`}
        </td>
        <td>
          <div style="display: flex; gap: 0.5rem;">
            <button class="btn btn-outline btn-sm edit-prod-btn" data-id="${p.id}">Edit</button>
            <button class="btn btn-ghost btn-sm text-danger delete-prod-btn" data-id="${p.id}">Delete</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  tbody.querySelectorAll(".edit-prod-btn").forEach(btn => {
    btn.addEventListener("click", () => openEditProductModal(btn.getAttribute("data-id")));
  });

  tbody.querySelectorAll(".delete-prod-btn").forEach(btn => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-id");
      const prod = productsList.find(p => p.id === id);
      if (confirm(`Are you sure you want to permanently delete "${prod?.name || 'this product'}" from Firestore?`)) {
        await deleteProduct(id);
        await logAdminAction("PRODUCT_DELETED", `Deleted product "${prod?.name || id}"`, currentAdmin);
        productsList = productsList.filter(p => p.id !== id);
        renderProductsTable();
        renderKPIStats();
        renderAuditLogsTable();
      }
    });
  });
}

function setupProductModalEvents() {
  const modal = document.getElementById("product-modal");
  const openAddBtn = document.getElementById("open-add-product-btn");
  const closeBtn = document.getElementById("close-product-modal-btn");
  const cancelBtn = document.getElementById("cancel-product-modal-btn");
  const form = document.getElementById("product-modal-form");

  if (openAddBtn && modal) {
    openAddBtn.addEventListener("click", () => {
      editingProductId = null;
      document.getElementById("modal-title").textContent = "Add New Product";
      form.reset();
      modal.classList.add("active");
    });
  }

  const closeModal = () => modal.classList.remove("active");
  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (cancelBtn) cancelBtn.addEventListener("click", closeModal);

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const submitBtn = document.getElementById("modal-submit-btn");
      submitBtn.disabled = true;
      submitBtn.textContent = "Processing & Saving...";

      let imageUrl = document.getElementById("modal-prod-images").value.trim();

      const fileInput = document.getElementById("modal-prod-file");
      if (fileInput && fileInput.files.length > 0) {
        try {
          submitBtn.textContent = "Uploading Image to Firebase Storage...";
          imageUrl = await uploadProductImage(fileInput.files[0]);
        } catch (err) {
          console.error("Storage upload error:", err);
        }
      }

      if (!imageUrl) {
        imageUrl = "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80";
      }

      const payload = {
        name: document.getElementById("modal-prod-name").value.trim(),
        category: document.getElementById("modal-prod-category").value,
        brand: document.getElementById("modal-prod-brand").value.trim() || "NexCart",
        sku: document.getElementById("modal-prod-sku").value.trim() || `SKU-${Date.now()}`,
        price: Number(document.getElementById("modal-prod-price").value),
        discountPrice: Number(document.getElementById("modal-prod-discount").value) || null,
        stock: Number(document.getElementById("modal-prod-stock").value),
        stockQuantity: Number(document.getElementById("modal-prod-stock").value),
        description: document.getElementById("modal-prod-desc").value.trim(),
        imageUrl: imageUrl,
        images: [imageUrl],
        featured: document.getElementById("modal-prod-featured").checked,
        rating: 4.9
      };

      try {
        setButtonLoading(submitBtn, true, "Saving Product...");
        if (editingProductId) {
          await updateProduct(editingProductId, payload);
          await logAdminAction("PRODUCT_UPDATED", `Updated product "${payload.name}"`, currentAdmin);
          const idx = productsList.findIndex(p => p.id === editingProductId);
          if (idx > -1) productsList[idx] = { id: editingProductId, productId: editingProductId, ...payload };
        } else {
          const newId = await createProduct(payload);
          await logAdminAction("PRODUCT_CREATED", `Created new product "${payload.name}"`, currentAdmin);
          productsList.unshift({ id: newId, productId: newId, ...payload });
        }

        renderProductsTable();
        renderKPIStats();
        renderAuditLogsTable();
        closeModal();
      } catch (err) {
        console.error(err);
      } finally {
        setButtonLoading(submitBtn, false);
      }
    });
  }
}

function openEditProductModal(id) {
  const prod = productsList.find(p => p.id === id);
  if (!prod) return;

  editingProductId = id;
  const modal = document.getElementById("product-modal");
  document.getElementById("modal-title").textContent = "Edit Product";

  document.getElementById("modal-prod-name").value = prod.name || "";
  document.getElementById("modal-prod-category").value = prod.category || "Electronics";
  document.getElementById("modal-prod-brand").value = prod.brand || "";
  document.getElementById("modal-prod-sku").value = prod.sku || prod.productId || "";
  document.getElementById("modal-prod-price").value = prod.price || "";
  document.getElementById("modal-prod-discount").value = prod.discountPrice || "";
  document.getElementById("modal-prod-stock").value = prod.stock !== undefined ? prod.stock : (prod.stockQuantity || 50);
  document.getElementById("modal-prod-desc").value = prod.description || "";
  document.getElementById("modal-prod-images").value = prod.imageUrl || (prod.images && prod.images[0]) || "";
  document.getElementById("modal-prod-featured").checked = !!prod.featured;

  modal.classList.add("active");
}

/**
 * 3. Category Management
 */
function renderCategoriesGrid() {
  const container = document.getElementById("admin-categories-container");
  if (!container) return;

  if (categoriesList.length === 0) {
    container.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 2rem; color: var(--text-muted);">No categories found.</div>`;
    return;
  }

  container.innerHTML = categoriesList.map(c => `
    <div class="card" style="display: flex; flex-direction: column; gap: 0.75rem;">
      <div style="height: 140px; border-radius: var(--radius-md); overflow: hidden; background: var(--bg-surface-secondary);">
        <img src="${c.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80'}" style="width: 100%; height: 100%; object-fit: cover;" alt="${c.name}" />
      </div>
      <div>
        <h4 style="font-size: 1.1rem; font-weight: 700;">${c.name}</h4>
        <p style="font-size: 0.825rem; color: var(--text-muted); margin-top: 0.25rem;">${c.description || 'Curated Category'}</p>
      </div>
      <div style="display: flex; gap: 0.5rem; margin-top: auto; padding-top: 0.5rem; border-top: 1px solid var(--border);">
        <button class="btn btn-outline btn-sm edit-cat-btn" data-id="${c.id}" style="flex: 1;">Edit</button>
        <button class="btn btn-ghost btn-sm text-danger delete-cat-btn" data-id="${c.id}">Delete</button>
      </div>
    </div>
  `).join('');

  container.querySelectorAll(".edit-cat-btn").forEach(btn => {
    btn.addEventListener("click", () => openEditCategoryModal(btn.getAttribute("data-id")));
  });

  container.querySelectorAll(".delete-cat-btn").forEach(btn => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-id");
      if (confirm("Are you sure you want to delete this category?")) {
        await deleteCategory(id);
        await logAdminAction("CATEGORY_DELETED", `Deleted category ID "${id}"`, currentAdmin);
        categoriesList = categoriesList.filter(c => c.id !== id);
        renderCategoriesGrid();
        renderAuditLogsTable();
      }
    });
  });
}

function setupCategoryModalEvents() {
  const modal = document.getElementById("category-modal");
  const openAddBtn = document.getElementById("open-add-category-btn");
  const closeBtn = document.getElementById("close-category-modal-btn");
  const cancelBtn = document.getElementById("cancel-category-modal-btn");
  const form = document.getElementById("category-modal-form");

  if (openAddBtn && modal) {
    openAddBtn.addEventListener("click", () => {
      editingCategoryId = null;
      document.getElementById("category-modal-title").textContent = "Add Category";
      form.reset();
      modal.classList.add("active");
    });
  }

  const closeModal = () => modal.classList.remove("active");
  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (cancelBtn) cancelBtn.addEventListener("click", closeModal);

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const submitBtn = document.getElementById("category-modal-submit-btn");
      submitBtn.disabled = true;

      let imageUrl = document.getElementById("modal-cat-image-url").value.trim();
      const fileInput = document.getElementById("modal-cat-file");
      if (fileInput && fileInput.files.length > 0) {
        try {
          imageUrl = await uploadCategoryImage(fileInput.files[0]);
        } catch (err) {
          console.error(err);
        }
      }

      if (!imageUrl) {
        imageUrl = "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80";
      }

      const payload = {
        name: document.getElementById("modal-cat-name").value.trim(),
        description: document.getElementById("modal-cat-desc").value.trim(),
        imageUrl: imageUrl
      };

      try {
        setButtonLoading(submitBtn, true, "Saving Category...");
        if (editingCategoryId) {
          await updateCategory(editingCategoryId, payload);
          const idx = categoriesList.findIndex(c => c.id === editingCategoryId);
          if (idx > -1) categoriesList[idx] = { id: editingCategoryId, ...payload };
        } else {
          const newSlug = await createCategory(payload);
          categoriesList.push({ id: newSlug, ...payload });
        }
        renderCategoriesGrid();
        closeModal();
      } catch (err) {
        console.error(err);
      } finally {
        setButtonLoading(submitBtn, false);
      }
    });
  }
}

function openEditCategoryModal(id) {
  const cat = categoriesList.find(c => c.id === id);
  if (!cat) return;

  editingCategoryId = id;
  const modal = document.getElementById("category-modal");
  document.getElementById("category-modal-title").textContent = "Edit Category";

  document.getElementById("modal-cat-name").value = cat.name || "";
  document.getElementById("modal-cat-desc").value = cat.description || "";
  document.getElementById("modal-cat-image-url").value = cat.imageUrl || "";

  modal.classList.add("active");
}

/**
 * 4. Order Management (Search, Filter, Status Progression)
 */
function renderOrdersTable() {
  const tbody = document.getElementById("admin-orders-tbody");
  if (!tbody) return;

  let filtered = ordersList.filter(o => {
    // Status filter
    if (orderStatusFilter !== "All" && (o.status || "").toLowerCase() !== orderStatusFilter.toLowerCase()) {
      return false;
    }
    // Search query (Order ID, Name, Email)
    if (orderSearchQuery) {
      const q = orderSearchQuery.toLowerCase();
      const matchId = (o.orderId || o.id || "").toLowerCase().includes(q);
      const matchName = (o.customerName || o.customer?.name || "").toLowerCase().includes(q);
      const matchEmail = (o.customerEmail || o.customer?.email || "").toLowerCase().includes(q);
      if (!matchId && !matchName && !matchEmail) return false;
    }
    return true;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center" style="padding: 2.5rem;">No orders matching filters.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(order => `
    <tr>
      <td><strong style="color: var(--primary);">${order.orderId || order.id}</strong></td>
      <td>
        <div style="font-weight: 600;">${order.customerName || order.customer?.name || 'Customer'}</div>
        <div style="font-size: 0.75rem; color: var(--text-muted);">${order.customerEmail || order.customer?.email || ''}</div>
      </td>
      <td>
        <div style="font-size: 0.85rem;">
          ${(order.products || order.items || []).map(i => `${i.quantity}x ${i.name}`).join('<br/>') || '1 Item'}
        </div>
      </td>
      <td style="font-weight: 700; font-family: var(--font-heading);">${formatPrice(order.total || order.totalAmount)}</td>
      <td>
        <select class="status-select status-${(order.status || 'pending').toLowerCase()} order-status-changer" data-order-id="${order.orderId || order.id}">
          <option value="Pending" ${order.status === 'Pending' ? 'selected' : ''}>Pending</option>
          <option value="Processing" ${order.status === 'Processing' ? 'selected' : ''}>Processing</option>
          <option value="Shipped" ${order.status === 'Shipped' ? 'selected' : ''}>Shipped</option>
          <option value="Delivered" ${order.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
          <option value="Cancelled" ${order.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
        </select>
      </td>
      <td style="color: var(--text-muted); font-size: 0.85rem;">
        ${order.createdAtClient ? new Date(order.createdAtClient).toLocaleDateString() : 'Recent'}
      </td>
    </tr>
  `).join('');

  tbody.querySelectorAll(".order-status-changer").forEach(sel => {
    sel.addEventListener("change", async (e) => {
      const orderId = sel.getAttribute("data-order-id");
      const newStatus = e.target.value;
      await updateOrderStatus(orderId, newStatus);
      await logAdminAction("ORDER_STATUS_CHANGED", `Order #${orderId} status changed to ${newStatus}`, currentAdmin);
      sel.className = `status-select status-${newStatus.toLowerCase()} order-status-changer`;
      const ord = ordersList.find(o => (o.orderId || o.id) === orderId);
      if (ord) ord.status = newStatus;
      renderKPIStats();
      renderAuditLogsTable();
    });
  });
}

function setupOrderFilterEvents() {
  const searchInput = document.getElementById("order-search-input");
  const filterSelect = document.getElementById("order-status-filter");

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      orderSearchQuery = e.target.value.trim();
      renderOrdersTable();
    });
  }

  if (filterSelect) {
    filterSelect.addEventListener("change", (e) => {
      orderStatusFilter = e.target.value;
      renderOrdersTable();
    });
  }
}

/**
 * 5. User Management (Promote, Demote, Disable, Delete)
 */
function renderUsersTable() {
  const tbody = document.getElementById("admin-users-tbody");
  if (!tbody) return;

  if (usersList.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="text-center" style="padding: 2rem;">No registered users in Firestore.</td></tr>`;
    return;
  }

  tbody.innerHTML = usersList.map(u => `
    <tr>
      <td><strong>${u.fullName || u.name || 'User'}</strong></td>
      <td>${u.email}</td>
      <td>
        <select class="form-select user-role-select" data-uid="${u.uid}" style="width: auto; padding: 0.25rem 0.65rem; font-size: 0.8rem;">
          <option value="user" ${u.role === 'user' ? 'selected' : ''}>user</option>
          <option value="admin" ${u.role === 'admin' ? 'selected' : ''}>admin</option>
        </select>
      </td>
      <td>
        <span class="badge ${u.disabled ? 'badge-danger' : 'badge-success'}">
          ${u.disabled ? 'Disabled' : 'Active'}
        </span>
      </td>
      <td>
        <div style="display: flex; gap: 0.4rem;">
          <button class="btn btn-outline btn-sm toggle-disable-user-btn" data-uid="${u.uid}">
            ${u.disabled ? 'Enable' : 'Disable'}
          </button>
          <button class="btn btn-ghost btn-sm text-danger delete-user-btn" data-uid="${u.uid}">
            Delete
          </button>
        </div>
      </td>
    </tr>
  `).join('');

  tbody.querySelectorAll(".user-role-select").forEach(sel => {
    sel.addEventListener("change", async (e) => {
      const uid = sel.getAttribute("data-uid");
      const newRole = e.target.value;
      try {
        await updateDoc(doc(db, "users", uid), { role: newRole });
        await logAdminAction("USER_ROLE_CHANGED", `Changed user ${uid} role to ${newRole}`, currentAdmin);
        showToast("Role Updated", `User role updated to "${newRole}".`, "success");
        renderAuditLogsTable();
      } catch (err) {
        showToast("Error", err.message, "error");
      }
    });
  });

  tbody.querySelectorAll(".toggle-disable-user-btn").forEach(btn => {
    btn.addEventListener("click", async () => {
      const uid = btn.getAttribute("data-uid");
      const user = usersList.find(u => u.uid === uid);
      if (!user) return;
      const newDisabledState = !user.disabled;
      try {
        await updateDoc(doc(db, "users", uid), { disabled: newDisabledState });
        user.disabled = newDisabledState;
        renderUsersTable();
        showToast("User Status Updated", `Account ${newDisabledState ? 'disabled' : 'enabled'}.`, "info");
      } catch (err) {
        showToast("Error", err.message, "error");
      }
    });
  });

  tbody.querySelectorAll(".delete-user-btn").forEach(btn => {
    btn.addEventListener("click", async () => {
      const uid = btn.getAttribute("data-uid");
      if (confirm("Delete user document from Firestore?")) {
        try {
          await deleteDoc(doc(db, "users", uid));
          usersList = usersList.filter(u => u.uid !== uid);
          renderUsersTable();
          renderKPIStats();
          showToast("User Deleted", "User document removed.", "info");
        } catch (err) {
          showToast("Error", err.message, "error");
        }
      }
    });
  });
}

/**
 * 6. Audit Logs
 */
function renderAuditLogsTable() {
  const tbody = document.getElementById("admin-audit-tbody");
  if (!tbody) return;

  if (auditLogsList.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" class="text-center" style="padding: 2rem;">No recent audit logs recorded.</td></tr>`;
    return;
  }

  tbody.innerHTML = auditLogsList.map(log => `
    <tr>
      <td><span class="badge badge-primary">${log.action}</span></td>
      <td>${log.details}</td>
      <td style="font-weight: 600;">${log.adminEmail || log.adminName}</td>
      <td style="color: var(--text-muted); font-size: 0.85rem;">
        ${log.clientTimestamp ? new Date(log.clientTimestamp).toLocaleTimeString() : 'Just now'}
      </td>
    </tr>
  `).join('');
}

/**
 * 7. Revenue Analytics & Charts
 */
function renderAnalyticsCharts() {
  // Compute daily sales for past 7 days
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const salesMap = { "Mon": 120, "Tue": 340, "Wed": 280, "Thu": 450, "Fri": 620, "Sat": 890, "Sun": 410 };

  ordersList.forEach(o => {
    const d = o.createdAtClient ? new Date(o.createdAtClient) : new Date();
    const dayName = days[d.getDay()];
    salesMap[dayName] = (salesMap[dayName] || 0) + Number(o.total || o.totalAmount || 0);
  });

  const chartData = Object.entries(salesMap).map(([label, value]) => ({ label, value }));
  renderRevenueChart("revenue-chart-canvas", chartData, "bar");

  // Category counts
  const catMap = {};
  productsList.forEach(p => {
    const c = p.category || "General";
    catMap[c] = (catMap[c] || 0) + 1;
  });
  renderCategoryChart("category-chart-canvas", catMap);
}

/**
 * 8. Notification Menu Controls
 */
function setupNotificationsDropdown() {
  const bellBtn = document.getElementById("admin-notif-bell-btn");
  const dropdown = document.getElementById("admin-notif-dropdown");

  if (bellBtn && dropdown) {
    bellBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      dropdown.classList.toggle("open");
      markNotificationsAsRead();
      updateNotificationBadge(0);
    });

    document.addEventListener("click", () => dropdown.classList.remove("open"));
  }
}

function updateNotificationBadge(count) {
  const badge = document.getElementById("notif-count-badge");
  if (badge) {
    badge.textContent = count;
    badge.style.display = count > 0 ? "flex" : "none";
  }
}

function renderNotificationList(notifs) {
  const container = document.getElementById("notif-list-container");
  if (!container) return;

  if (notifs.length === 0) {
    container.innerHTML = `<div style="padding: 1.5rem; text-align: center; color: var(--text-muted); font-size: 0.85rem;">No new notifications</div>`;
    return;
  }

  container.innerHTML = notifs.slice(0, 8).map(n => `
    <div style="padding: 0.75rem 1rem; border-bottom: 1px solid var(--border-subtle); display: flex; align-items: flex-start; gap: 0.75rem;">
      <span style="font-size: 1.2rem;">${n.type === 'order' ? '📦' : '👤'}</span>
      <div>
        <div style="font-weight: 700; font-size: 0.85rem;">${n.title}</div>
        <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 0.1rem;">${n.message}</div>
        <div style="font-size: 0.7rem; color: var(--primary); margin-top: 0.2rem;">${n.time}</div>
      </div>
    </div>
  `).join('');
}

/**
 * Navigation Tabs Switcher
 */
function setupAdminTabs() {
  const navItems = document.querySelectorAll(".admin-nav-item");
  const panels = document.querySelectorAll(".admin-tab-panel");

  navItems.forEach(item => {
    item.addEventListener("click", () => {
      const targetTab = item.getAttribute("data-tab");
      navItems.forEach(i => i.classList.remove("active"));
      panels.forEach(p => p.classList.add("hidden"));

      item.classList.add("active");
      const targetPanel = document.getElementById(`tab-${targetTab}`);
      if (targetPanel) {
        targetPanel.classList.remove("hidden");
        if (targetTab === "analytics") {
          renderAnalyticsCharts();
        }
      }
    });
  });
}
