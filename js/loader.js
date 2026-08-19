// NexCart - Professional Branded Loading & Skeleton Engine
// Provides: Fullscreen Branded Loader, Page Transitions, Skeleton Generators,
// Checkout Processing Engine, Button Loading States, Lazy Image Reveals & Error Fallbacks.

/**
 * 1. Global Fullscreen Website Loader
 */
let isGlobalLoaderInitialized = false;

export function initGlobalLoader() {
  if (isGlobalLoaderInitialized) return;
  isGlobalLoaderInitialized = true;

  // Don't render multiple instances
  let overlay = document.getElementById('nex-global-loader');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'nex-global-loader';
    overlay.className = 'nex-global-loader-overlay';
    overlay.setAttribute('role', 'status');
    overlay.setAttribute('aria-live', 'polite');
    overlay.innerHTML = `
      <div class="nex-loader-card">
        <div class="nex-loader-logo-wrap">
          <div class="nex-loader-pulse-ring"></div>
          <div class="nex-loader-pulse-ring"></div>
          <div class="nex-loader-brand-box">
            <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 14V11C12 7.68629 14.6863 5 18 5C21.3137 5 24 7.68629 24 11V14" stroke="white" stroke-width="3" stroke-linecap="round" fill="none"/>
              <path d="M10 32V17L22 32V17" stroke="white" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
              <circle cx="28" cy="20" r="3.2" fill="#F59E0B" />
            </svg>
          </div>
        </div>

        <div class="nex-loader-title">Nex<span>Cart</span></div>
        <div class="nex-loader-tagline">Smart Living & Modern Commerce</div>

        <div class="nex-loader-progress-track">
          <div class="nex-loader-progress-bar" id="nex-global-progress-bar"></div>
        </div>

        <div class="nex-loader-status-row">
          <div class="nex-loader-status-msg">
            <span class="nex-loader-status-dot"></span>
            <span id="nex-global-status-text">Connecting to secure store...</span>
          </div>
          <div id="nex-global-percent-text">0%</div>
        </div>
      </div>
    `;
    document.body.prepend(overlay);
  }

  const progressBar = document.getElementById('nex-global-progress-bar');
  const statusText = document.getElementById('nex-global-status-text');
  const percentText = document.getElementById('nex-global-percent-text');

  let currentPercent = 10;
  if (progressBar) progressBar.style.width = '10%';
  if (percentText) percentText.textContent = '10%';

  const interval = setInterval(() => {
    if (currentPercent < 85) {
      const inc = Math.floor(Math.random() * 15) + 5;
      currentPercent = Math.min(85, currentPercent + inc);
      if (progressBar) progressBar.style.width = `${currentPercent}%`;
      if (percentText) percentText.textContent = `${currentPercent}%`;

      if (currentPercent > 35 && currentPercent <= 65) {
        if (statusText) statusText.textContent = 'Loading curated catalog...';
      } else if (currentPercent > 65) {
        if (statusText) statusText.textContent = 'Preparing your experience...';
      }
    }
  }, 120);

  // Dismiss loader on window load or DOMContentLoaded (whichever happens or has already happened)
  const finishLoading = () => {
    clearInterval(interval);
    if (progressBar) progressBar.style.width = '100%';
    if (percentText) percentText.textContent = '100%';
    if (statusText) statusText.textContent = 'Ready!';

    setTimeout(() => {
      if (overlay) {
        overlay.classList.add('fade-out');
        setTimeout(() => {
          overlay.remove();
        }, 550);
      }
    }, 280);
  };

  if (document.readyState === 'complete') {
    finishLoading();
  } else {
    window.addEventListener('load', finishLoading, { once: true });
    // Safety fallback: dismiss within 2.5s maximum to never hang the UI
    setTimeout(finishLoading, 2500);
  }
}

/**
 * 2. Page Transition Ambient Bar & Smooth Interceptor
 */
export function initPageTransitions() {
  let bar = document.getElementById('nex-page-transition-bar');
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'nex-page-transition-bar';
    document.body.prepend(bar);
  }

  // Intercept internal clicks
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (!link) return;

    const href = link.getAttribute('href');
    if (
      !href ||
      href.startsWith('#') ||
      href.startsWith('javascript:') ||
      href.startsWith('mailto:') ||
      href.startsWith('tel:') ||
      link.target === '_blank' ||
      link.hasAttribute('download')
    ) {
      return;
    }

    // Check if same origin or local relative page
    const url = new URL(link.href, window.location.href);
    if (url.origin === window.location.origin && url.pathname !== window.location.pathname) {
      bar.classList.remove('finishing');
      bar.classList.add('running');
    }
  });

  // Finish animation if navigating back/forward
  window.addEventListener('pageshow', () => {
    if (bar) {
      bar.classList.add('finishing');
      setTimeout(() => {
        bar.classList.remove('running', 'finishing');
      }, 400);
    }
  });
}

/**
 * 3. Button Loading State Engine
 * @param {HTMLElement|string} btn Button element or selector
 * @param {boolean} isLoading True to activate loading state, False to reset
 * @param {string} loadingText Custom text to display during load
 */
export function setButtonLoading(btn, isLoading, loadingText = '') {
  const el = typeof btn === 'string' ? document.querySelector(btn) : btn;
  if (!el) return;

  if (isLoading) {
    if (!el.dataset.originalHtml) {
      el.dataset.originalHtml = el.innerHTML;
    }
    el.classList.add('btn-loading');
    el.setAttribute('disabled', 'true');
    el.setAttribute('aria-busy', 'true');

    const label = loadingText || el.dataset.loadingText || 'Processing...';
    el.innerHTML = `<span class="btn-spinner-icon" aria-hidden="true"></span><span>${label}</span>`;
  } else {
    el.classList.remove('btn-loading');
    el.removeAttribute('disabled');
    el.removeAttribute('aria-busy');
    if (el.dataset.originalHtml) {
      el.innerHTML = el.dataset.originalHtml;
    }
  }
}

/**
 * 4. Checkout Order Processing Modal Engine
 */
let orderModalOverlay = null;

export function showOrderProcessingModal(steps = [
  'Validating cart & shipping details...',
  'Securing payment transaction...',
  'Reserving inventory & deducting stock...',
  'Generating official receipt & invoice...'
]) {
  if (!orderModalOverlay) {
    orderModalOverlay = document.createElement('div');
    orderModalOverlay.id = 'nex-order-processing-modal';
    orderModalOverlay.className = 'nex-order-modal-overlay';
    document.body.appendChild(orderModalOverlay);
  }

  orderModalOverlay.innerHTML = `
    <div class="nex-order-modal">
      <div class="nex-order-icon-wrap" id="nex-order-modal-icon">
        <svg class="nex-spinner-svg" viewBox="0 0 50 50">
          <circle class="nex-spinner-circle" cx="25" cy="25" r="20" fill="none" stroke-width="4"></circle>
        </svg>
      </div>

      <h2 id="nex-order-modal-title" style="font-size: 1.4rem; font-weight: 800; margin-bottom: 0.35rem; color: var(--text-main);">
        Processing Your Order...
      </h2>
      <p id="nex-order-modal-sub" style="font-size: 0.875rem; color: var(--text-muted); margin-bottom: 1.25rem;">
        Please do not refresh or close this window while we secure your items.
      </p>

      <div class="nex-step-list" id="nex-order-steps-list">
        ${steps.map((s, idx) => `
          <div class="nex-step-item ${idx === 0 ? 'active' : ''}" id="nex-step-${idx}">
            <div class="nex-step-bullet">${idx + 1}</div>
            <span>${s}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  // Prevent background scrolling
  document.body.style.overflow = 'hidden';
  orderModalOverlay.classList.add('active');

  return {
    advanceStep: (stepIndex) => {
      const prevStep = document.getElementById(`nex-step-${stepIndex - 1}`);
      if (prevStep) {
        prevStep.classList.remove('active');
        prevStep.classList.add('completed');
        prevStep.querySelector('.nex-step-bullet').innerHTML = '✓';
      }
      const curStep = document.getElementById(`nex-step-${stepIndex}`);
      if (curStep) {
        curStep.classList.add('active');
      }
    },
    showSuccess: (title = 'Order Confirmed!', subtitle = 'Redirecting to your order confirmation...') => {
      const iconWrap = document.getElementById('nex-order-modal-icon');
      const titleEl = document.getElementById('nex-order-modal-title');
      const subEl = document.getElementById('nex-order-modal-sub');

      if (titleEl) titleEl.textContent = title;
      if (subEl) subEl.textContent = subtitle;

      // Mark all steps complete
      steps.forEach((_, idx) => {
        const item = document.getElementById(`nex-step-${idx}`);
        if (item) {
          item.classList.remove('active');
          item.classList.add('completed');
          item.querySelector('.nex-step-bullet').innerHTML = '✓';
        }
      });

      if (iconWrap) {
        iconWrap.innerHTML = `
          <svg class="nex-success-checkmark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52">
            <circle class="nex-checkmark-circle" cx="26" cy="26" r="25" fill="none"/>
            <path class="nex-checkmark-check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8"/>
          </svg>
        `;
      }
    },
    showError: (errorMessage, onRetry) => {
      const iconWrap = document.getElementById('nex-order-modal-icon');
      const titleEl = document.getElementById('nex-order-modal-title');
      const subEl = document.getElementById('nex-order-modal-sub');

      if (titleEl) titleEl.textContent = 'Order Processing Failed';
      if (subEl) subEl.textContent = errorMessage || 'We were unable to complete this transaction.';

      if (iconWrap) {
        iconWrap.innerHTML = `
          <div class="nex-error-icon-box" style="margin: 0; width: 72px; height: 72px; font-size: 2rem;">
            ✕
          </div>
        `;
      }

      const list = document.getElementById('nex-order-steps-list');
      if (list) {
        list.innerHTML = `
          <div style="text-align: center; padding: 0.5rem 0;">
            <button id="nex-order-retry-btn" class="btn btn-primary btn-full btn-sm">Try Again</button>
            <button id="nex-order-close-btn" class="btn btn-ghost btn-full btn-sm" style="margin-top: 0.5rem;">Cancel</button>
          </div>
        `;
        document.getElementById('nex-order-retry-btn')?.addEventListener('click', () => {
          if (typeof onRetry === 'function') onRetry();
        });
        document.getElementById('nex-order-close-btn')?.addEventListener('click', () => {
          closeOrderProcessingModal();
        });
      }
    },
    close: () => {
      closeOrderProcessingModal();
    }
  };
}

export function closeOrderProcessingModal() {
  if (orderModalOverlay) {
    orderModalOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }
}

/**
 * 5. Skeleton Generators
 */

// Product Cards Skeletons (Responsive Grid Items)
export function createProductSkeletonHtml(count = 4) {
  return Array(count).fill(0).map(() => `
    <div class="skeleton-product-card">
      <div class="sk-img skeleton-shimmer"></div>
      <div class="sk-body">
        <div class="sk-pill skeleton-shimmer"></div>
        <div class="sk-title skeleton-shimmer"></div>
        <div class="sk-stars skeleton-shimmer"></div>
        <div class="sk-price skeleton-shimmer"></div>
        <div class="sk-button skeleton-shimmer"></div>
      </div>
    </div>
  `).join('');
}

// Product Details Layout Skeleton
export function createProductDetailsSkeletonHtml() {
  return `
    <div class="product-details-grid">
      <div class="card" style="height: 480px; padding: 0; overflow: hidden;">
        <div class="skeleton-shimmer" style="width: 100%; height: 100%;"></div>
      </div>
      <div style="display: flex; flex-direction: column; gap: 1.25rem;">
        <div class="skeleton-shimmer" style="height: 24px; width: 30%;"></div>
        <div class="skeleton-shimmer" style="height: 40px; width: 85%;"></div>
        <div class="skeleton-shimmer" style="height: 20px; width: 45%;"></div>
        <div class="skeleton-shimmer" style="height: 36px; width: 40%;"></div>
        <div class="skeleton-shimmer" style="height: 90px; width: 100%;"></div>
        <div style="display: flex; gap: 1rem; margin-top: 1.5rem;">
          <div class="skeleton-shimmer" style="height: 48px; width: 50%;"></div>
          <div class="skeleton-shimmer" style="height: 48px; width: 50%;"></div>
        </div>
      </div>
    </div>
  `;
}

// Admin KPI Skeleton
export function createAdminKpiSkeletonHtml(count = 6) {
  return Array(count).fill(0).map(() => `
    <div class="skeleton-kpi-card">
      <div class="sk-icon skeleton-shimmer"></div>
      <div class="sk-info">
        <div class="sk-val skeleton-shimmer"></div>
        <div class="sk-lbl skeleton-shimmer"></div>
      </div>
    </div>
  `).join('');
}

// Admin Table Skeletons
export function createAdminTableSkeleton(rows = 5, cols = 6) {
  return Array(rows).fill(0).map(() => `
    <tr>
      ${Array(cols).fill(0).map(() => `
        <td><div class="skeleton-table-cell skeleton-shimmer"></div></td>
      `).join('')}
    </tr>
  `).join('');
}

// Admin Charts Skeleton
export function createAdminChartSkeleton() {
  return `
    <div style="height: 260px; display: flex; flex-direction: column; justify-content: flex-end; gap: 1rem; padding: 1rem;">
      <div style="display: flex; align-items: flex-end; justify-content: space-between; height: 180px; gap: 0.75rem;">
        ${[40, 65, 80, 50, 95, 75, 88].map(h => `
          <div class="skeleton-shimmer" style="flex: 1; height: ${h}%; border-radius: 4px;"></div>
        `).join('')}
      </div>
      <div class="skeleton-shimmer" style="height: 16px; width: 100%;"></div>
    </div>
  `;
}

// Dashboard Order History Skeleton
export function createDashboardOrderSkeletonHtml(count = 3) {
  return Array(count).fill(0).map(() => `
    <div class="card" style="margin-bottom: 1rem; padding: 1.25rem;">
      <div style="display: flex; justify-content: space-between; margin-bottom: 0.75rem;">
        <div class="skeleton-shimmer" style="height: 20px; width: 35%;"></div>
        <div class="skeleton-shimmer" style="height: 20px; width: 20%;"></div>
      </div>
      <div class="skeleton-shimmer" style="height: 48px; width: 100%; margin-bottom: 0.75rem;"></div>
      <div style="display: flex; justify-content: space-between;">
        <div class="skeleton-shimmer" style="height: 16px; width: 25%;"></div>
        <div class="skeleton-shimmer" style="height: 24px; width: 15%;"></div>
      </div>
    </div>
  `).join('');
}

/**
 * 6. Lazy Image Loader with Skeleton Shimmer
 */
export function initLazyImageLoader(container = document) {
  const images = container.querySelectorAll('img[loading="lazy"], img.lazy-load');
  
  images.forEach(img => {
    // If not wrapped in lazy wrapper, apply loaded smoothly
    if (img.complete) {
      img.classList.add('img-loaded');
      img.closest('.nex-img-lazy-wrap')?.classList.add('loaded');
    } else {
      img.addEventListener('load', () => {
        img.classList.add('img-loaded');
        img.closest('.nex-img-lazy-wrap')?.classList.add('loaded');
      }, { once: true });
      img.addEventListener('error', () => {
        img.closest('.nex-img-lazy-wrap')?.classList.add('loaded');
      }, { once: true });
    }
  });
}

/**
 * 7. Professional Error Fallback State
 */
export function createErrorStateHtml({
  title = 'Something Went Wrong',
  message = 'We encountered an error while loading data. Please check your connection and retry.',
  retryButtonText = 'Retry Loading',
  retryAction = 'location.reload()'
} = {}) {
  return `
    <div class="nex-error-container">
      <div class="nex-error-icon-box">⚠️</div>
      <h3 class="nex-error-title">${title}</h3>
      <p class="nex-error-desc">${message}</p>
      <div class="nex-error-actions">
        <button class="btn btn-primary btn-sm" onclick="${retryAction}">
          🔄 ${retryButtonText}
        </button>
        <a href="index.html" class="btn btn-outline btn-sm">Return Home</a>
      </div>
    </div>
  `;
}
