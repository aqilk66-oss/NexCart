// NexCart - Product Details Page Controller with Reviews & Related Engine
import { renderSharedNavbar, renderSharedFooter } from "./navbar.js";
import { getProductById, getAllProducts } from "./products-service.js";
import { getProductReviews, addProductReview, deleteProductReview } from "./reviews-service.js";
import { trackRecentlyViewedProduct } from "./wishlist-service.js";
import { getCurrentUserProfile } from "./auth.js";
import { addToCart, toggleWishlist, isInWishlist, formatPrice, showToast } from "./state.js";
import { createProductCardHtml, setupProductCardInteractions } from "./home.js";
import { createProductDetailsSkeletonHtml, createProductSkeletonHtml, createErrorStateHtml, setButtonLoading, initLazyImageLoader } from "./loader.js";

let currentProduct = null;
let currentQuantity = 1;
let currentUser = null;

document.addEventListener("DOMContentLoaded", async () => {
  renderSharedNavbar();
  renderSharedFooter();

  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get("id");

  if (!productId) {
    window.location.href = "products.html";
    return;
  }

  // Display High-Fidelity Product Details Skeleton
  const detailsContainer = document.getElementById("product-details-container");
  if (detailsContainer) {
    detailsContainer.innerHTML = createProductDetailsSkeletonHtml();
  }

  currentUser = await getCurrentUserProfile();
  await loadProductDetails(productId);
});

async function loadProductDetails(id) {
  try {
    currentProduct = await getProductById(id);
    if (!currentProduct) {
      document.querySelector(".main-content").innerHTML = `
        <div class="container text-center" style="padding: 4rem 1rem;">
          <h2>Product Not Found</h2>
          <p style="color: var(--text-muted); margin-bottom: 2rem;">The requested product could not be located in our catalog.</p>
          <a href="products.html" class="btn btn-primary">Return to Catalog</a>
        </div>
      `;
      return;
    }

    document.title = `${currentProduct.name} - NexCart`;

    // Track recently viewed
    trackRecentlyViewedProduct(currentProduct);

    // Render product view
    renderProductView(currentProduct);

    // Load and render reviews
    await loadProductReviewsSection(currentProduct.id);

    // Load related items (same category or brand)
    await loadRelatedProducts(currentProduct);

  } catch (error) {
    console.error("Error loading product details:", error);
  }
}

function renderProductView(p) {
  const images = (Array.isArray(p.images) && p.images.length > 0) ? p.images : [(p.imageUrl || p.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80')];
  const discountPercent = p.discountPrice && p.price && p.discountPrice < p.price ? Math.round(((p.price - p.discountPrice) / p.price) * 100) : 0;
  const inWish = isInWishlist(p.id);

  const container = document.getElementById("product-details-container");
  if (!container) return;

  container.innerHTML = `
    <!-- Gallery Column -->
    <div class="gallery-container">
      <div class="gallery-main">
        <img id="main-product-image" src="${images[0]}" alt="${p.name}" />
      </div>
      <div class="gallery-thumbs">
        ${images.map((img, idx) => `
          <div class="gallery-thumb ${idx === 0 ? 'active' : ''}" data-img="${img}">
            <img src="${img}" alt="${p.name} preview ${idx+1}" />
          </div>
        `).join('')}
      </div>
    </div>

    <!-- Product Info Column -->
    <div class="product-detail-info">
      <div class="product-detail-brand">${p.brand || 'NexCart'}</div>
      <h1 class="product-detail-title">${p.name}</h1>

      <div class="product-rating" style="margin-bottom: 1rem;">
        <div class="rating-stars">★★★★★</div>
        <span style="font-weight: 700; color: var(--text-main);">${p.rating || '4.8'}</span>
        <span class="rating-count" id="detail-review-count-text">(${p.reviewCount || '25'} customer reviews)</span>
        <span class="badge ${(p.stock || p.stockQuantity) > 0 ? 'badge-success' : 'badge-danger'}" style="margin-left: auto;">
          ${(p.stock || p.stockQuantity) > 0 ? `In Stock (${p.stock || p.stockQuantity} units)` : 'Out of Stock'}
        </span>
      </div>

      <div class="product-detail-price-box">
        <div class="product-detail-price">${formatPrice(p.discountPrice || p.price)}</div>
        ${discountPercent > 0 ? `
          <div class="product-price-old" style="font-size: 1.15rem;">${formatPrice(p.price)}</div>
          <span class="badge badge-discount">Save ${discountPercent}%</span>
        ` : ''}
      </div>

      <p style="color: var(--text-muted); font-size: 1rem; line-height: 1.6; margin-bottom: 2rem;">
        ${p.description || 'Engineered for exceptional performance and daily durability.'}
      </p>

      <!-- Purchase Controls -->
      <div style="display: flex; gap: 1rem; align-items: center; margin-bottom: 2rem; flex-wrap: wrap;">
        <div class="quantity-control">
          <button class="quantity-btn" id="qty-minus">-</button>
          <input type="text" class="quantity-input" id="qty-input" value="1" readonly />
          <button class="quantity-btn" id="qty-plus">+</button>
        </div>

        <button class="btn btn-primary btn-lg" id="detail-add-cart-btn" style="flex: 1; min-width: 200px;">
          <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>
          Add to Cart
        </button>

        <button class="btn btn-outline btn-lg btn-icon" id="detail-wishlist-btn" title="Add to Wishlist" style="width: 48px; height: 48px;">
          <svg width="22" height="22" fill="${inWish ? 'var(--danger)' : 'none'}" viewBox="0 0 24 24" stroke="${inWish ? 'var(--danger)' : 'currentColor'}"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
        </button>
      </div>

      <div style="background: var(--bg-surface-secondary); border: 1px solid var(--border); border-radius: var(--radius-md); padding: 1.25rem; display: flex; flex-direction: column; gap: 0.6rem; font-size: 0.875rem;">
        <div style="display: flex; align-items: center; gap: 0.6rem;">
          <span style="color: var(--primary);">✔</span> <strong>Free Express Shipping</strong> on orders above $100
        </div>
        <div style="display: flex; align-items: center; gap: 0.6rem;">
          <span style="color: var(--primary);">✔</span> <strong>30-Day Money-Back Guarantee</strong> with hassle-free returns
        </div>
      </div>
    </div>
  `;

  // Gallery Thumbnails
  document.querySelectorAll(".gallery-thumb").forEach(thumb => {
    thumb.addEventListener("click", () => {
      document.querySelectorAll(".gallery-thumb").forEach(t => t.classList.remove("active"));
      thumb.classList.add("active");
      const newSrc = thumb.getAttribute("data-img");
      const mainImg = document.getElementById("main-product-image");
      if (mainImg) mainImg.src = newSrc;
    });
  });

  // Quantity Stepper
  const qtyInput = document.getElementById("qty-input");
  const minusBtn = document.getElementById("qty-minus");
  const plusBtn = document.getElementById("qty-plus");

  if (minusBtn && plusBtn && qtyInput) {
    minusBtn.addEventListener("click", () => {
      if (currentQuantity > 1) {
        currentQuantity--;
        qtyInput.value = currentQuantity;
      }
    });
    plusBtn.addEventListener("click", () => {
      const stockMax = p.stock !== undefined ? p.stock : (p.stockQuantity || 50);
      if (currentQuantity < stockMax) {
        currentQuantity++;
        qtyInput.value = currentQuantity;
      }
    });
  }

  // Add to Cart
  const addCartBtn = document.getElementById("detail-add-cart-btn");
  if (addCartBtn) {
    addCartBtn.addEventListener("click", async () => {
      setButtonLoading(addCartBtn, true, "Adding...");
      await new Promise(r => setTimeout(r, 400));
      addToCart(p, currentQuantity);
      setButtonLoading(addCartBtn, false);
    });
  }

  // Wishlist
  const wishBtn = document.getElementById("detail-wishlist-btn");
  if (wishBtn) {
    wishBtn.addEventListener("click", () => {
      const isWish = toggleWishlist(p);
      wishBtn.innerHTML = `
        <svg width="22" height="22" fill="${isWish ? 'var(--danger)' : 'none'}" viewBox="0 0 24 24" stroke="${isWish ? 'var(--danger)' : 'currentColor'}"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
      `;
    });
  }
}

/**
 * Reviews System with Firestore
 */
async function loadProductReviewsSection(productId) {
  const reviewsContainer = document.getElementById("product-reviews-list");
  const reviewFormBox = document.getElementById("product-review-form-box");
  if (!reviewsContainer) return;

  const reviews = await getProductReviews(productId);

  if (reviews.length === 0) {
    reviewsContainer.innerHTML = `<div style="padding: 2rem; color: var(--text-muted);">No reviews submitted yet for this product. Be the first to share your experience!</div>`;
  } else {
    reviewsContainer.innerHTML = reviews.map(r => `
      <div class="card" style="margin-bottom: 1rem; padding: 1.25rem;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem;">
          <div>
            <div style="font-weight: 700; font-size: 0.95rem;">${r.authorName || 'Verified Buyer'}</div>
            <div class="rating-stars" style="font-size: 0.85rem;">${'★'.repeat(r.rating || 5)}${'☆'.repeat(5 - (r.rating || 5))}</div>
          </div>
          <span style="font-size: 0.75rem; color: var(--text-muted);">${r.clientTimestamp ? new Date(r.clientTimestamp).toLocaleDateString() : 'Recent'}</span>
        </div>
        <p style="font-size: 0.9rem; color: var(--text-muted);">${r.comment || ''}</p>
        ${currentUser && currentUser.uid === r.userId ? `
          <button class="btn btn-ghost btn-sm text-danger delete-my-review-btn" data-id="${r.id}" style="margin-top: 0.5rem; padding: 0.2rem 0.5rem; font-size: 0.75rem;">Delete My Review</button>
        ` : ''}
      </div>
    `).join('');

    reviewsContainer.querySelectorAll(".delete-my-review-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        const rId = btn.getAttribute("data-id");
        await deleteProductReview(rId);
        await loadProductReviewsSection(productId);
      });
    });
  }

  // Render or enable Write Review form
  if (reviewFormBox) {
    if (currentUser) {
      reviewFormBox.innerHTML = `
        <form id="submit-review-form">
          <div class="form-group">
            <label class="form-label">Rating (1 to 5 Stars)</label>
            <select id="review-rating-select" class="form-select" style="width: auto;" required>
              <option value="5">★★★★★ - 5 Stars (Excellent)</option>
              <option value="4">★★★★☆ - 4 Stars (Good)</option>
              <option value="3">★★★☆☆ - 3 Stars (Average)</option>
              <option value="2">★★☆☆☆ - 2 Stars (Below Average)</option>
              <option value="1">★☆☆☆☆ - 1 Star (Poor)</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Your Review Comment</label>
            <textarea id="review-comment-input" class="form-control" rows="3" placeholder="Share details about the quality, build, and delivery..." required></textarea>
          </div>
          <button type="submit" id="post-review-btn" class="btn btn-primary btn-sm">Post Review</button>
        </form>
      `;

      const reviewForm = document.getElementById("submit-review-form");
      if (reviewForm) {
        reviewForm.addEventListener("submit", async (e) => {
          e.preventDefault();
          const ratingVal = Number(document.getElementById("review-rating-select").value);
          const commentVal = document.getElementById("review-comment-input").value.trim();
          const postBtn = document.getElementById("post-review-btn");

          if (postBtn) setButtonLoading(postBtn, true, "Posting...");
          try {
            await addProductReview({
              productId: productId,
              userId: currentUser.uid,
              authorName: currentUser.fullName || currentUser.name || "Member",
              rating: ratingVal,
              comment: commentVal
            });
            await loadProductReviewsSection(productId);
          } catch (err) {
            console.error("Review posting error:", err);
          } finally {
            if (postBtn) setButtonLoading(postBtn, false);
          }
        });
      }
    } else {
      reviewFormBox.innerHTML = `
        <div style="padding: 1.25rem; background: var(--bg-surface-secondary); border-radius: var(--radius-md); text-align: center;">
          <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 0.75rem;">Please sign in to your NexCart account to submit a review.</p>
          <a href="login.html" class="btn btn-outline btn-sm">Sign In to Review</a>
        </div>
      `;
    }
  }
}

/**
 * Related Products Recommendation Engine (Category + Brand matching)
 */
async function loadRelatedProducts(prod) {
  const container = document.getElementById("related-products-grid");
  if (!container) return;

  const all = await getAllProducts();
  const related = all.filter(p => p.id !== prod.id && (p.category === prod.category || p.brand === prod.brand)).slice(0, 4);

  if (related.length === 0) {
    document.getElementById("related-products-section").style.display = "none";
    return;
  }

  container.innerHTML = related.map(p => createProductCardHtml(p)).join('');
  setupProductCardInteractions(container, related);
}
