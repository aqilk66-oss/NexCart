// NexCart - Home Page Controller
import { renderSharedNavbar, renderSharedFooter } from "./navbar.js";
import { getAllProducts } from "./products-service.js";
import { CATEGORIES_METADATA } from "./seed-data.js";
import { addToCart, toggleWishlist, isInWishlist, formatPrice } from "./state.js";
import { createProductSkeletonHtml, createErrorStateHtml, setButtonLoading, initLazyImageLoader } from "./loader.js";

document.addEventListener('DOMContentLoaded', async () => {
  renderSharedNavbar();
  renderSharedFooter();

  renderCategories();
  await loadFeaturedProducts();
});

// Render Category Cards
function renderCategories() {
  const container = document.getElementById('home-categories-grid');
  if (!container) return;

  container.innerHTML = CATEGORIES_METADATA.map(cat => `
    <a href="products.html?cat=${encodeURIComponent(cat.slug)}" class="category-card">
      <div class="category-icon-wrapper">
        <img src="${cat.icon}" alt="${cat.name}" loading="lazy" />
      </div>
      <div class="category-name">${cat.name}</div>
      <div class="category-count">${cat.itemCount}</div>
    </a>
  `).join('');
}

// Load and Render Featured Products
async function loadFeaturedProducts() {
  const container = document.getElementById('home-featured-grid');
  if (!container) return;

  // Show High-Fidelity 60 FPS Skeletons
  container.innerHTML = createProductSkeletonHtml(4);

  try {
    const products = await getAllProducts();
    const featured = products.filter(p => p.featured || p.rating >= 4.8).slice(0, 8);

    if (featured.length === 0) {
      container.innerHTML = `<div class="text-center" style="grid-column: 1/-1; padding: 2rem; color: var(--text-muted);">No products found in catalog.</div>`;
      return;
    }

    container.innerHTML = featured.map(prod => createProductCardHtml(prod)).join('');
    initLazyImageLoader(container);

    // Attach Event Listeners for Add to Cart and Wishlist
    setupProductCardInteractions(container, featured);
  } catch (error) {
    console.error("Error rendering featured products:", error);
    container.innerHTML = `
      <div style="grid-column: 1/-1;">
        ${createErrorStateHtml({
          title: "Unable to Load Featured Products",
          message: "We encountered a network issue loading the products from Firestore.",
          retryButtonText: "Reload Products",
          retryAction: "window.location.reload()"
        })}
      </div>
    `;
  }
}

// Generate Product Card HTML
export function createProductCardHtml(p) {
  const imgUrl = (Array.isArray(p.images) && p.images.length > 0) ? p.images[0] : (p.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80');
  const discountPercent = p.discountPrice && p.price ? Math.round(((p.price - p.discountPrice) / p.price) * 100) : 0;
  const inWish = isInWishlist(p.id);

  return `
    <div class="product-card" data-id="${p.id}">
      <div class="product-card-image-wrap">
        <img src="${imgUrl}" class="product-card-image" alt="${p.name}" loading="lazy" />
        <div class="product-badges">
          ${discountPercent > 0 ? `<span class="badge badge-discount">-${discountPercent}%</span>` : ''}
          ${p.featured ? `<span class="badge badge-primary">Featured</span>` : ''}
        </div>
        <button class="product-wishlist-btn ${inWish ? 'active' : ''}" data-wishlist-id="${p.id}" aria-label="Add to wishlist" title="Save to wishlist">
          <svg width="18" height="18" fill="${inWish ? 'currentColor' : 'none'}" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
        </button>
      </div>

      <div class="product-card-body">
        <div class="product-card-category">${p.category || 'General'}</div>
        <h3 class="product-card-title">
          <a href="product-details.html?id=${p.id}">${p.name}</a>
        </h3>

        <div class="product-rating">
          <div class="rating-stars">
            ★ ★ ★ ★ ★
          </div>
          <span style="font-weight: 700; color: var(--text-main);">${p.rating || '4.8'}</span>
          <span class="rating-count">(${p.reviewCount || '50+'})</span>
        </div>

        <div class="product-card-price-row">
          <span class="product-price">${formatPrice(p.discountPrice || p.price)}</span>
          ${p.discountPrice ? `<span class="product-price-old">${formatPrice(p.price)}</span>` : ''}
        </div>

        <div class="product-card-actions">
          <button class="btn btn-primary btn-sm btn-add-cart" data-cart-id="${p.id}">
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>
            Add to Cart
          </button>
          <a href="product-details.html?id=${p.id}" class="btn btn-outline btn-sm btn-icon" title="View details">
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
          </a>
        </div>
      </div>
    </div>
  `;
}

// Interaction bindings
export function setupProductCardInteractions(container, productList) {
  // Add to cart buttons with dynamic loading feedback
  container.querySelectorAll('.btn-add-cart').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      const id = btn.getAttribute('data-cart-id');
      const prod = productList.find(p => p.id === id);
      if (prod) {
        setButtonLoading(btn, true, 'Adding...');
        await new Promise(r => setTimeout(r, 350));
        addToCart(prod, 1);
        setButtonLoading(btn, false);
      }
    });
  });

  // Wishlist buttons
  container.querySelectorAll('.product-wishlist-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const id = btn.getAttribute('data-wishlist-id');
      const prod = productList.find(p => p.id === id);
      if (prod) {
        const isNowInWish = toggleWishlist(prod);
        btn.classList.toggle('active', isNowInWish);
        btn.innerHTML = `<svg width="18" height="18" fill="${isNowInWish ? 'currentColor' : 'none'}" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>`;
      }
    });
  });
}
