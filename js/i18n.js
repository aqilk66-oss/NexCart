// NexCart - Multi-Language Translation System (English & Urdu)
const I18N_STORAGE_KEY = "nexcart_lang";

export const TRANSLATIONS = {
  en: {
    home: "Home",
    products: "Products",
    categories: "Categories",
    about: "About",
    contact: "Contact",
    faq: "FAQ",
    searchPlaceholder: "Search 1,000+ premium products, brands, electronics...",
    addToCart: "Add to Cart",
    buyNow: "Buy Now",
    freeShipping: "Free Global Express Shipping on orders over $100 | Code: FREESHIP",
    featuredProducts: "Trending & Featured Products",
    viewAll: "View All",
    myOrders: "My Orders",
    myWishlist: "Wishlist",
    cart: "Shopping Bag",
    checkout: "Secure Checkout",
    total: "Total",
    subtotal: "Subtotal",
    tax: "Estimated Tax",
    shipping: "Shipping",
    save: "Save",
    dashboard: "My Dashboard",
    signIn: "Sign In",
    signOut: "Sign Out",
    createAccount: "Create Account"
  },
  ur: {
    home: "صفحہ اول",
    products: "مصنوعات",
    categories: "اقسام",
    about: "ہمارے بارے میں",
    contact: "رابطہ کریں",
    faq: "عام سوالات",
    searchPlaceholder: "ہزاروں بہترین مصنوعات، برانڈز اور الیکٹرانکس تلاش کریں...",
    addToCart: "کارٹ میں شامل کریں",
    buyNow: "ابھی خریدیں",
    freeShipping: "100 ڈالر سے زائد کے آرڈرز پر مفت ایکسپریس ڈیلیوری | کوڈ: FREESHIP",
    featuredProducts: "نمایاں اور مقبول مصنوعات",
    viewAll: "سب دیکھیں",
    myOrders: "میرے آرڈرز",
    myWishlist: "پسندیدہ فہرست",
    cart: "شاپنگ کارٹ",
    checkout: "محفوظ چیک آؤٹ",
    total: "کل رقم",
    subtotal: "ذیلی کل",
    tax: "ٹیکس",
    shipping: "ڈلیوری",
    save: "محفوظ کریں",
    dashboard: "میرا ڈیش بورڈ",
    signIn: "لاگ ان کریں",
    signOut: "لاگ آؤٹ",
    createAccount: "اکاؤنٹ بنائیں"
  }
};

export function getCurrentLanguage() {
  return localStorage.getItem(I18N_STORAGE_KEY) || "en";
}

export function setLanguage(lang) {
  if (lang !== "en" && lang !== "ur") lang = "en";
  localStorage.setItem(I18N_STORAGE_KEY, lang);
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ur" ? "rtl" : "ltr";
  window.dispatchEvent(new CustomEvent("nexcart:lang-change", { detail: { lang } }));
}

export function t(key) {
  const currentLang = getCurrentLanguage();
  return (TRANSLATIONS[currentLang] && TRANSLATIONS[currentLang][key]) || TRANSLATIONS.en[key] || key;
}
