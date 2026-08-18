# NexCart Production Deployment & Architecture Documentation

## 🚀 Overview
**NexCart** is a production-grade, responsive e-commerce web application engineered with **Vanilla HTML5, CSS3, ES6+ JavaScript modules, Firebase Authentication, Cloud Firestore, Firebase Storage, and Firebase Hosting**.

---

## 📂 Project Structure

```
NexCart/
├── index.html                   # SEO & PWA Enabled Storefront Home Page
├── products.html                # Multi-Filter, Search, Sort & Responsive Catalog
├── product-details.html         # Gallery, Spec Reviews & Dynamic Recommendations
├── cart.html                    # Shopping Bag with Coupon System & Persistence
├── checkout.html                # Multi-step Checkout & Auto Inventory Deductions
├── order-success.html           # Order Receipt & Status Link
├── invoice.html                 # Official Printable / PDF Invoice Generator
├── wishlist.html                # User Firestore Cloud Wishlist
├── dashboard.html               # Customer Portal (Orders Tracking & Storage Avatar)
├── login.html                   # Authentication & Session Persistence
├── register.html                # Registration + Welcome Email Dispatch
├── forgot-password.html         # Password Reset
├── about.html                   # Company Mission & Core Values
├── contact.html                 # Contact Inquiries (Firestore-Backed)
├── faq.html                     # Searchable Help Center Accordion
├── privacy.html                 # Privacy Policy Trust Page
├── terms.html                   # Terms & Conditions Agreement
├── 404.html                     # Custom 404 Route Error Page
├── admin.html                   # Full Admin Suite (KPIs, Products, Orders, Users, Categories, Charts, Backup, Logs)
├── admin-login.html             # Secure Admin Entry
│
├── manifest.json                # PWA Web App Manifest
├── sw.js                        # PWA Service Worker (Offline Cache)
├── sitemap.xml                  # SEO XML Sitemap
├── robots.txt                   # Search Engine Indexing Rules
├── firestore.rules              # Granular Security Rules
├── storage.rules                # Storage Asset Security Rules
├── firebase.json                # Firebase Hosting & Rewrites Config
├── .firebaserc                  # Firebase Project Mapping
│
├── Css/
│   ├── style.css                # Base variables, dark/light themes, typography
│   ├── components.css           # Buttons, Badges, Modals, Rating stars, Toasts
│   ├── navbar.css               # Header, Footer, Drawer, Search suggestions
│   ├── pages.css                # Hero banners, Product grids, Cart/Checkout
│   ├── admin.css                # Admin panels, Tables, Status pills
│   └── responsive.css           # Mobile (375px), Tablet (768px-1024px), Desktop
│
├── js/
│   ├── firebase.js              # Firebase SDK Exports (Auth, Firestore, Storage)
│   ├── state.js                 # Cart, Wishlist, Toast alerts & Currency
│   ├── auth.js                  # Auth, Session, Route guards (requireAuth, requireAdmin)
│   ├── seed-data.js             # High-res Unsplash web catalog seed data
│   ├── products-service.js      # Dynamic Firestore product queries & Storage uploads
│   ├── orders-service.js        # Orders placement & status updater
│   ├── category-service.js      # Category management CRUD & Storage uploads
│   ├── inventory-service.js     # Automated inventory stock deduction
│   ├── reviews-service.js       # 5-Star reviews & ratings in Firestore
│   ├── wishlist-service.js      # Cloud wishlist & recently viewed tracking
│   ├── email-service.js         # Automated welcome, order, and status emails
│   ├── audit-service.js         # Admin action tracking & security trail
│   ├── notifications-service.js # Live real-time Firestore notification bell
│   ├── charts.js                # Pure JS responsive sales & category charts
│   ├── backup-service.js        # JSON/CSV Export & Bulk Product Import
│   ├── i18n.js                  # English / Urdu translation engine with RTL
│   ├── navbar.js                # Dynamic navigation, PWA loader & search
│   ├── home.js                  # Home page controller
│   ├── products.js              # Catalog controller
│   ├── product-details.js       # Product details controller
│   ├── cart.js                  # Shopping bag controller
│   ├── checkout.js              # Checkout controller
│   ├── dashboard.js             # User portal controller
│   └── admin.js                 # Admin management suite controller
│
└── assets/
    ├── logo.svg                 # Custom Vector Brand Logo
    └── favicon.svg              # Multi-size SVG Favicon
```

---

## 🛠️ Deployment Instructions to Firebase Hosting

1. **Install Firebase CLI** (if not installed):
   ```bash
   npm install -g firebase-tools
   ```
2. **Log in to your Firebase Account**:
   ```bash
   firebase login
   ```
3. **Deploy the full project**:
   ```bash
   firebase deploy
   ```
4. **Deploy specific targets**:
   ```bash
   firebase deploy --only hosting
   firebase deploy --only firestore:rules
   firebase deploy --only storage
   ```

---

## 🌐 Local Development Testing

Your local test server is running on port **8000**:
- **Storefront**: [http://localhost:8000/index.html](http://localhost:8000/index.html)
- **Products Catalog**: [http://localhost:8000/products.html](http://localhost:8000/products.html)
- **Official Invoice**: [http://localhost:8000/invoice.html](http://localhost:8000/invoice.html)
- **FAQ Help Center**: [http://localhost:8000/faq.html](http://localhost:8000/faq.html)
- **Admin Dashboard**: [http://localhost:8000/admin.html](http://localhost:8000/admin.html)
