// NexCart - Advanced Product Catalog Filtering & Sorting Engine
import { renderSharedNavbar, renderSharedFooter } from "./navbar.js";
import { getAllProducts, searchProducts } from "./products-service.js";
import { createProductCardHtml, setupProductCardInteractions } from "./home.js";
import { createProductSkeletonHtml, createErrorStateHtml, initLazyImageLoader } from "./loader.js";

let allProductsCache = [];
let filteredProducts = [];

// Filter States
let currentCategory = "All";
let currentBrand = "All";
let minPrice = 0;
let maxPrice = 2000;
let inStockOnly = false;
let currentRatingFilter = 0;
let currentSort = "featured"; // featured, newest, oldest, price-low, price-high, best-selling, highest-rated
let searchQuery = "";

document.addEventListener("DOMContentLoaded", async () => {
  renderSharedNavbar();
  renderSharedFooter();

  // Read URL query params
  const urlParams = new URLSearchParams(window.location.search);
  searchQuery = urlParams.get("q") || "";
  const catParam = urlParams.get("cat");
  if (catParam) currentCategory = catParam;

  await loadCatalog();
  populateBrandFilters();
  setupFilterControls();
});

async function loadCatalog() {
  const container = document.getElementById("catalog-products-grid");
  if (!container) return;

  // Render 6 High-Fidelity Skeletons
  container.innerHTML = createProductSkeletonHtml(6);

  try {
    allProductsCache = await getAllProducts();

    if (searchQuery) {
      const titleEl = document.getElementById("catalog-page-title");
      if (titleEl) titleEl.textContent = `Search Results for "${searchQuery}"`;
    }

    highlightCategoryFilter(currentCategory);
    applyFiltersAndSort();
  } catch (error) {
    console.error("Error loading catalog:", error);
    container.innerHTML = `
      <div style="grid-column: 1/-1;">
        ${createErrorStateHtml({
          title: "Catalog Unavailable",
          message: "Failed to connect to the store catalog database. Please retry.",
          retryButtonText: "Reload Catalog",
          retryAction: "window.location.reload()"
        })}
      </div>
    `;
  }
}

function populateBrandFilters() {
  const brandListContainer = document.getElementById("brand-filters-list");
  if (!brandListContainer) return;

  const brands = Array.from(new Set(allProductsCache.map(p => p.brand).filter(Boolean)));
  brandListContainer.innerHTML = `
    <label class="filter-checkbox-label">
      <input type="radio" name="brand-filter" value="All" checked style="accent-color: var(--primary);" />
      <span>All Brands</span>
    </label>
    ${brands.map(b => `
      <label class="filter-checkbox-label">
        <input type="radio" name="brand-filter" value="${b}" style="accent-color: var(--primary);" />
        <span>${b}</span>
      </label>
    `).join('')}
  `;

  brandListContainer.querySelectorAll('input[name="brand-filter"]').forEach(radio => {
    radio.addEventListener("change", (e) => {
      currentBrand = e.target.value;
      applyFiltersAndSort();
    });
  });
}

function applyFiltersAndSort() {
  const container = document.getElementById("catalog-products-grid");
  const countBadge = document.getElementById("catalog-results-count");
  if (!container) return;

  let list = allProductsCache.filter(p => {
    // Advanced Search (Name, Category, Brand, SKU)
    if (searchQuery) {
      const q = searchQuery.toLowerCase().trim();
      const matchName = (p.name || "").toLowerCase().includes(q);
      const matchCat = (p.category || "").toLowerCase().includes(q);
      const matchBrand = (p.brand || "").toLowerCase().includes(q);
      const matchSku = (p.sku || p.productId || "").toLowerCase().includes(q);
      if (!matchName && !matchCat && !matchBrand && !matchSku) return false;
    }

    // Category
    if (currentCategory !== "All" && (p.category || "").toLowerCase() !== currentCategory.toLowerCase()) {
      return false;
    }

    // Brand
    if (currentBrand !== "All" && (p.brand || "").toLowerCase() !== currentBrand.toLowerCase()) {
      return false;
    }

    // Price
    const effPrice = Number(p.discountPrice || p.price);
    if (effPrice < minPrice || effPrice > maxPrice) return false;

    // Stock
    const stock = p.stock !== undefined ? p.stock : (p.stockQuantity || 0);
    if (inStockOnly && stock <= 0) return false;

    // Rating
    if (currentRatingFilter > 0 && (p.rating || 0) < currentRatingFilter) return false;

    return true;
  });

  // Sorting: Newest First, Oldest First, Price Low to High, Price High to Low, Best Selling, Highest Rated
  switch (currentSort) {
    case "newest":
      list.sort((a, b) => new Date(b.createdAtClient || b.createdAt || 0) - new Date(a.createdAtClient || a.createdAt || 0));
      break;
    case "oldest":
      list.sort((a, b) => new Date(a.createdAtClient || a.createdAt || 0) - new Date(b.createdAtClient || b.createdAt || 0));
      break;
    case "price-low":
      list.sort((a, b) => (a.discountPrice || a.price) - (b.discountPrice || b.price));
      break;
    case "price-high":
      list.sort((a, b) => (b.discountPrice || b.price) - (a.discountPrice || a.price));
      break;
    case "best-selling":
      list.sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0));
      break;
    case "highest-rated":
      list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      break;
    default:
      // Featured
      list.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
  }

  filteredProducts = list;

  if (countBadge) {
    countBadge.textContent = `${list.length} Products`;
  }

  if (list.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 4rem 1rem; background: var(--bg-surface); border: 1px solid var(--border); border-radius: var(--radius-lg);">
        <div style="font-size: 3rem; margin-bottom: 1rem;">🔍</div>
        <h3 style="font-size: 1.25rem; font-weight: 700; margin-bottom: 0.5rem;">No Matching Products Found</h3>
        <p style="color: var(--text-muted); margin-bottom: 1.5rem;">Try adjusting your search criteria, price range, brand, or category filter.</p>
        <button id="reset-filters-btn" class="btn btn-primary btn-sm">Reset All Filters</button>
      </div>
    `;
    const resetBtn = document.getElementById("reset-filters-btn");
    if (resetBtn) resetBtn.addEventListener("click", resetAllFilters);
    return;
  }

  container.innerHTML = filteredProducts.map(p => createProductCardHtml(p)).join("");
  initLazyImageLoader(container);
  setupProductCardInteractions(container, filteredProducts);
}

function highlightCategoryFilter(cat) {
  document.querySelectorAll(".cat-filter-btn").forEach(btn => {
    if (btn.getAttribute("data-cat") === cat) {
      btn.classList.add("btn-primary");
      btn.classList.remove("btn-outline");
    } else {
      btn.classList.remove("btn-primary");
      btn.classList.add("btn-outline");
    }
  });
}

function setupFilterControls() {
  // Category Pill Buttons
  document.querySelectorAll(".cat-filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      currentCategory = btn.getAttribute("data-cat");
      highlightCategoryFilter(currentCategory);
      applyFiltersAndSort();
    });
  });

  // Sort Dropdown
  const sortSelect = document.getElementById("catalog-sort-select");
  if (sortSelect) {
    sortSelect.addEventListener("change", (e) => {
      currentSort = e.target.value;
      applyFiltersAndSort();
    });
  }

  // Price Slider
  const priceSlider = document.getElementById("price-range-slider");
  const priceDisplay = document.getElementById("price-range-display");
  if (priceSlider && priceDisplay) {
    priceSlider.addEventListener("input", (e) => {
      maxPrice = Number(e.target.value);
      priceDisplay.textContent = `$0 - $${maxPrice}`;
      applyFiltersAndSort();
    });
  }

  // In-stock checkbox
  const stockCheck = document.getElementById("in-stock-checkbox");
  if (stockCheck) {
    stockCheck.addEventListener("change", (e) => {
      inStockOnly = e.target.checked;
      applyFiltersAndSort();
    });
  }

  // Rating Radios
  document.querySelectorAll('input[name="rating-filter"]').forEach(radio => {
    radio.addEventListener("change", (e) => {
      currentRatingFilter = Number(e.target.value);
      applyFiltersAndSort();
    });
  });
}

function resetAllFilters() {
  currentCategory = "All";
  currentBrand = "All";
  minPrice = 0;
  maxPrice = 2000;
  inStockOnly = false;
  currentRatingFilter = 0;
  currentSort = "featured";
  searchQuery = "";

  const priceSlider = document.getElementById("price-range-slider");
  if (priceSlider) priceSlider.value = 2000;
  const priceDisplay = document.getElementById("price-range-display");
  if (priceDisplay) priceDisplay.textContent = "$0 - $2000";

  const stockCheck = document.getElementById("in-stock-checkbox");
  if (stockCheck) stockCheck.checked = false;

  highlightCategoryFilter("All");
  applyFiltersAndSort();
}
