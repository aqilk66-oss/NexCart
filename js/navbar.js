// NexCart - Shared Header, Dynamic Navbar, Footer & Search Controller (Phase 5 Connected Architecture)
import { initTheme, toggleTheme, getCartSummary, getWishlist } from "./state.js";
import { getCurrentUserProfile, logoutUser } from "./auth.js";
import { searchProducts } from "./products-service.js";
import { getCurrentLanguage, setLanguage, t } from "./i18n.js";
import { initGlobalLoader, initPageTransitions, initLazyImageLoader } from "./loader.js";

// Register Service Worker for PWA
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").then((reg) => {
      console.log("[PWA] ServiceWorker registration successful with scope: ", reg.scope);
    }).catch((err) => {
      console.warn("[PWA] ServiceWorker registration notice: ", err);
    });
  });
}

export function renderSharedNavbar() {
  initTheme();
  initGlobalLoader();
  initPageTransitions();
  initLazyImageLoader();

  const header = document.querySelector('header.site-header');
  if (!header) return;

  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const currentLang = getCurrentLanguage();

  header.innerHTML = `
    <!-- Top Info Strip -->
    <div class="top-bar">
      <div class="container top-bar-inner">
        <div>🚀 <strong>${t("freeShipping")}</strong></div>
        <div class="top-bar-links">
          <!-- Language Switcher -->
          <div style="display: flex; align-items: center; gap: 0.35rem;">
            <span>🌐</span>
            <select id="lang-switcher-select" style="background: transparent; border: none; font-size: 0.8rem; color: var(--text-muted); cursor: pointer; outline: none;">
              <option value="en" ${currentLang === 'en' ? 'selected' : ''}>English</option>
              <option value="ur" ${currentLang === 'ur' ? 'selected' : ''}>اردو (Urdu)</option>
            </select>
          </div>
          <a href="about.html" class="top-bar-link">${t("about")}</a>
          <a href="faq.html" class="top-bar-link">${t("faq")}</a>
          <a href="contact.html" class="top-bar-link">${t("contact")}</a>
          <a href="admin-login.html" class="top-bar-link" style="color: var(--primary); font-weight: 600;">Admin Portal</a>
        </div>
      </div>
    </div>

    <!-- Main Navigation Bar -->
    <div class="container">
      <nav class="navbar">
        <!-- Logo -->
        <a href="index.html" class="brand-logo" title="NexCart - Modern E-Commerce">
          <img src="assets/logo.svg" alt="NexCart Logo" height="36" />
        </a>

        <!-- Live Search Bar -->
        <div class="header-search">
          <form class="search-form" id="header-search-form" action="products.html" method="GET">
            <input 
              type="text" 
              name="q" 
              id="header-search-input" 
              class="search-input" 
              placeholder="${t("searchPlaceholder")}" 
              autocomplete="off"
            />
            <button type="submit" class="search-btn" aria-label="Search">
              <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
            </button>
            <div id="search-suggestions" class="search-suggestions-dropdown"></div>
          </form>
        </div>

        <!-- Links -->
        <div class="nav-links">
          <a href="index.html" class="nav-link ${currentPath === 'index.html' || currentPath === '' ? 'active' : ''}">${t("home")}</a>
          <a href="products.html" class="nav-link ${currentPath === 'products.html' ? 'active' : ''}">${t("products")}</a>
          <a href="about.html" class="nav-link ${currentPath === 'about.html' ? 'active' : ''}">${t("about")}</a>
          <a href="faq.html" class="nav-link ${currentPath === 'faq.html' ? 'active' : ''}">${t("faq")}</a>
          <a href="contact.html" class="nav-link ${currentPath === 'contact.html' ? 'active' : ''}">${t("contact")}</a>
        </div>

        <!-- Action Icons (Theme, Wishlist, Cart, User) -->
        <div class="nav-actions">
          <!-- Theme Toggle -->
          <button id="theme-toggle-btn" class="action-btn" aria-label="Toggle Dark/Light Theme" title="Toggle Theme">
            <svg class="theme-icon-sun" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 9h-1m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/></svg>
          </button>

          <!-- Wishlist -->
          <a href="wishlist.html" class="action-btn" aria-label="Wishlist" title="${t("myWishlist")}">
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
            <span id="nav-wishlist-count" class="action-badge">0</span>
          </a>

          <!-- Cart -->
          <a href="cart.html" class="action-btn" aria-label="Cart" title="${t("cart")}">
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>
            <span id="nav-cart-count" class="action-badge">0</span>
          </a>

          <!-- User Menu Dropdown -->
          <div class="user-menu-container" id="user-menu-container">
            <button id="user-menu-btn" class="action-btn" aria-label="User Account" title="Account">
              <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
            </button>
            <div id="user-dropdown" class="user-dropdown-menu">
              <!-- Dynamically populated -->
            </div>
          </div>

          <!-- Mobile Nav Toggle -->
          <button id="mobile-menu-toggle" class="mobile-nav-toggle" aria-label="Open Navigation">
            <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/></svg>
          </button>
        </div>
      </nav>
    </div>

    </div>
  `;

  // Ensure mobile drawer exists at the body level so it is never trapped or clipped
  let drawerOverlay = document.getElementById('mobile-drawer-overlay');
  if (!drawerOverlay) {
    drawerOverlay = document.createElement('div');
    drawerOverlay.id = 'mobile-drawer-overlay';
    drawerOverlay.className = 'mobile-drawer-overlay';
    document.body.appendChild(drawerOverlay);
  }

  drawerOverlay.innerHTML = `
    <div class="mobile-drawer">
      <div class="mobile-drawer-header">
        <a href="index.html" class="brand-logo">
          <img src="assets/logo.svg" alt="NexCart" height="32" />
        </a>
        <button id="mobile-drawer-close" class="btn-icon" aria-label="Close" style="width: 36px; height: 36px;">
          <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
        </button>
      </div>

      <form action="products.html" method="GET" style="margin-bottom: 1.5rem;">
        <input type="text" name="q" class="form-control" placeholder="${t("searchPlaceholder")}" />
      </form>

      <div class="mobile-drawer-nav">
        <a href="index.html" class="mobile-drawer-link ${currentPath === 'index.html' || currentPath === '' ? 'active' : ''}">
          <span>🏠</span> <span>${t("home")}</span>
        </a>
        <a href="products.html" class="mobile-drawer-link ${currentPath === 'products.html' ? 'active' : ''}">
          <span>🛍️</span> <span>${t("products")}</span>
        </a>
        <a href="cart.html" class="mobile-drawer-link ${currentPath === 'cart.html' ? 'active' : ''}">
          <span>🛒</span> <span>${t("cart")}</span>
        </a>
        <a href="wishlist.html" class="mobile-drawer-link ${currentPath === 'wishlist.html' ? 'active' : ''}">
          <span>🤍</span> <span>${t("myWishlist")}</span>
        </a>
        <a href="dashboard.html" class="mobile-drawer-link ${currentPath === 'dashboard.html' ? 'active' : ''}">
          <span>👤</span> <span>${t("dashboard")}</span>
        </a>
        
        <div style="height: 1px; background: var(--border-subtle); margin: 0.5rem 0;"></div>
        
        <a href="about.html" class="mobile-drawer-link ${currentPath === 'about.html' ? 'active' : ''}">
          <span>ℹ️</span> <span>${t("about")}</span>
        </a>
        <a href="faq.html" class="mobile-drawer-link ${currentPath === 'faq.html' ? 'active' : ''}">
          <span>❓</span> <span>${t("faq")}</span>
        </a>
        <a href="contact.html" class="mobile-drawer-link ${currentPath === 'contact.html' ? 'active' : ''}">
          <span>✉️</span> <span>${t("contact")}</span>
        </a>
        <a href="admin.html" class="mobile-drawer-link ${currentPath === 'admin.html' ? 'active' : ''}" style="color: var(--primary); font-weight: 700;">
          <span>⚡</span> <span>Admin Portal</span>
        </a>
      </div>
    </div>
  `;

  // Setup Navbar Interactions
  setupNavbarInteractions();
}




export function renderSharedFooter() {
  const footer = document.querySelector('footer.site-footer');
  if (!footer) return;

  footer.innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div>
          <a href="index.html" class="brand-logo">
            <img src="assets/logo.svg" alt="NexCart" height="34" />
          </a>
          <p class="footer-brand-p">
            NexCart is your destination for premium curated electronics, lifestyle essentials, gaming gear, and modern fashion with worldwide rapid delivery.
          </p>
          <div class="social-links">
            <a href="#" class="social-btn" aria-label="Twitter"><svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24"><path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/></svg></a>
            <a href="#" class="social-btn" aria-label="GitHub"><svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg></a>
            <a href="#" class="social-btn" aria-label="LinkedIn"><svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg></a>
          </div>
        </div>

        <div>
          <h4 class="footer-col-title">Quick Links</h4>
          <div class="footer-links-list">
            <a href="index.html" class="footer-link">Home</a>
            <a href="products.html" class="footer-link">All Products</a>
            <a href="about.html" class="footer-link">About Company</a>
            <a href="faq.html" class="footer-link">Help & FAQs</a>
            <a href="contact.html" class="footer-link">Contact Support</a>
            <a href="wishlist.html" class="footer-link">My Wishlist</a>
          </div>
        </div>

        <div>
          <h4 class="footer-col-title">Categories</h4>
          <div class="footer-links-list">
            <a href="products.html?cat=Electronics" class="footer-link">Electronics</a>
            <a href="products.html?cat=Fashion" class="footer-link">Fashion & Apparel</a>
            <a href="products.html?cat=Gaming" class="footer-link">Gaming Gear</a>
            <a href="products.html?cat=Home%20%26%20Living" class="footer-link">Home & Living</a>
            <a href="products.html?cat=Sports" class="footer-link">Sports & Outdoors</a>
            <a href="products.html?cat=Beauty" class="footer-link">Beauty & Skincare</a>
          </div>
        </div>

        <div>
          <h4 class="footer-col-title">Stay in the Loop</h4>
          <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 1rem;">
            Subscribe to receive flash deal alerts, exclusive VIP coupons, and product launches.
          </p>
          <form class="newsletter-form" id="newsletter-form" onsubmit="event.preventDefault(); alert('Thank you for subscribing to NexCart updates!'); this.reset();">
            <input type="email" class="form-control" placeholder="Enter your email address" required />
            <button type="submit" class="btn btn-primary btn-full">Subscribe Now</button>
          </form>
        </div>
      </div>

      <div class="footer-bottom">
        <div>&copy; 2026 <strong>NexCart</strong> Inc. All rights reserved. Crafted for excellence.</div>
        <div style="display: flex; gap: 1.5rem;">
          <a href="privacy.html" class="footer-link">Privacy Policy</a>
          <a href="terms.html" class="footer-link">Terms of Service</a>
          <a href="faq.html" class="footer-link">Shipping & FAQs</a>
        </div>
      </div>
    </div>
  `;
}

function setupNavbarInteractions() {
  // Theme toggle
  const themeBtn = document.getElementById('theme-toggle-btn');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => toggleTheme());
  }

  // Language switcher
  const langSelect = document.getElementById('lang-switcher-select');
  if (langSelect) {
    langSelect.addEventListener('change', (e) => {
      setLanguage(e.target.value);
      location.reload();
    });
  }

  // Mobile drawer
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  const drawerOverlay = document.getElementById('mobile-drawer-overlay');
  const drawerClose = document.getElementById('mobile-drawer-close');

  if (mobileToggle && drawerOverlay) {
    mobileToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      drawerOverlay.classList.add('active');
    });
  }
  if (drawerClose && drawerOverlay) {
    drawerClose.addEventListener('click', () => drawerOverlay.classList.remove('active'));
  }
  if (drawerOverlay) {
    drawerOverlay.addEventListener('click', (e) => {
      if (e.target === drawerOverlay) drawerOverlay.classList.remove('active');
    });

    // Also close on link clicks
    drawerOverlay.querySelectorAll('.mobile-drawer-link').forEach(link => {
      link.addEventListener('click', () => {
        drawerOverlay.classList.remove('active');
      });
    });
  }


  // User Dropdown
  const userMenuBtn = document.getElementById('user-menu-btn');
  const userMenuContainer = document.getElementById('user-menu-container');

  if (userMenuBtn && userMenuContainer) {
    userMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      userMenuContainer.classList.toggle('open');
    });

    document.addEventListener('click', () => {
      userMenuContainer.classList.remove('open');
    });
  }

  updateNavState();
  window.addEventListener('nexcart:cart-updated', updateNavState);
  window.addEventListener('nexcart:wishlist-updated', updateNavState);
  setupSearchAutocomplete();
}

async function updateNavState() {
  const cartSummary = getCartSummary();
  const cartBadge = document.getElementById('nav-cart-count');
  if (cartBadge) {
    cartBadge.textContent = cartSummary.itemCount;
    cartBadge.style.display = cartSummary.itemCount > 0 ? 'flex' : 'none';
  }

  const wishlist = getWishlist();
  const wishlistBadge = document.getElementById('nav-wishlist-count');
  if (wishlistBadge) {
    wishlistBadge.textContent = wishlist.length;
    wishlistBadge.style.display = wishlist.length > 0 ? 'flex' : 'none';
  }

  const userDropdown = document.getElementById('user-dropdown');
  if (userDropdown) {
    const profile = await getCurrentUserProfile();
    if (profile) {
      userDropdown.innerHTML = `
        <div class="user-dropdown-header">
          <div class="user-dropdown-name">${profile.fullName || profile.name || 'NexCart Member'}</div>
          <div class="user-dropdown-email">${profile.email}</div>
          <div class="user-dropdown-role"><span class="badge ${profile.role === 'admin' ? 'badge-primary' : 'badge-secondary'}">${profile.role || 'user'}</span></div>
        </div>
        <a href="dashboard.html" class="user-dropdown-item">
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>
          ${t("dashboard")}
        </a>
        <a href="wishlist.html" class="user-dropdown-item">
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
          ${t("myWishlist")} (${wishlist.length})
        </a>
        ${profile.role === 'admin' ? `
          <a href="admin.html" class="user-dropdown-item" style="color: var(--primary); font-weight: 700;">
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/></svg>
            Admin Management
          </a>
        ` : ''}
        <div class="user-dropdown-divider"></div>
        <button id="nav-logout-btn" class="user-dropdown-item text-danger" style="width: 100%; text-align: left;">
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
          ${t("signOut")}
        </button>
      `;

      const logoutBtn = document.getElementById('nav-logout-btn');
      if (logoutBtn) logoutBtn.addEventListener('click', () => logoutUser());
    } else {
      userDropdown.innerHTML = `
        <div class="user-dropdown-header">
          <div class="user-dropdown-name">Welcome to NexCart</div>
          <div class="user-dropdown-email">Sign in for exclusive perks</div>
        </div>
        <a href="login.html" class="btn btn-primary btn-full btn-sm" style="margin-bottom: 0.5rem;">${t("signIn")}</a>
        <a href="register.html" class="btn btn-outline btn-full btn-sm">${t("createAccount")}</a>
      `;
    }
  }
}

function setupSearchAutocomplete() {
  const searchInput = document.getElementById('header-search-input');
  const suggestionsBox = document.getElementById('search-suggestions');
  if (!searchInput || !suggestionsBox) return;

  let debounceTimer;

  searchInput.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    const query = searchInput.value.trim();
    if (query.length < 2) {
      suggestionsBox.classList.remove('show');
      suggestionsBox.innerHTML = '';
      return;
    }

    debounceTimer = setTimeout(async () => {
      const results = await searchProducts(query);
      if (results.length === 0) {
        suggestionsBox.innerHTML = `<div style="padding: 1rem; text-align: center; color: var(--text-muted); font-size: 0.85rem;">No products found matching "${query}"</div>`;
      } else {
        suggestionsBox.innerHTML = results.slice(0, 5).map(p => `
          <a href="product-details.html?id=${p.id}" class="search-suggestion-item">
            <img src="${(p.images && p.images[0]) || p.imageUrl || p.image || ''}" class="search-suggestion-thumb" alt="${p.name}" />
            <div>
              <div style="font-weight: 600; font-size: 0.875rem; color: var(--text-main);">${p.name}</div>
              <div style="font-size: 0.8rem; color: var(--primary); font-weight: 700;">$${Number(p.discountPrice || p.price).toFixed(2)} <span style="color: var(--text-muted); font-weight: normal; margin-left: 0.5rem;">in ${p.category}</span></div>
            </div>
          </a>
        `).join('');
      }
      suggestionsBox.classList.add('show');
    }, 150);
  });

  document.addEventListener('click', (e) => {
    if (!searchInput.contains(e.target) && !suggestionsBox.contains(e.target)) {
      suggestionsBox.classList.remove('show');
    }
  });
}
