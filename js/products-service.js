// NexCart - Firestore Products Data Service & Firebase Storage Integration
import { auth, db } from "./firebase.js";
import {
  collection,
  getDocs,
  getDoc,
  doc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";
import { ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-storage.js";
import { SEED_PRODUCTS } from "./seed-data.js";
import { showToast } from "./state.js";

const PRODUCTS_COLLECTION = "products";

/**
 * Ensure Firestore has products seeded automatically if collection is empty
 */
export async function ensureProductsSeeded() {
  try {
    const colRef = collection(db, PRODUCTS_COLLECTION);
    const snap = await getDocs(colRef);
    if (snap.empty) {
      console.log("Seeding initial products into Firestore...");
      for (const prod of SEED_PRODUCTS) {
        const prodData = {
          productId: prod.id,
          name: prod.name,
          description: prod.description,
          category: prod.category,
          imageUrl: prod.images && prod.images.length > 0 ? prod.images[0] : prod.image,
          images: prod.images || [prod.image],
          price: Number(prod.price),
          discountPrice: Number(prod.discountPrice || prod.price),
          stock: Number(prod.stockQuantity || prod.stock || 50),
          stockQuantity: Number(prod.stockQuantity || prod.stock || 50),
          brand: prod.brand || "NexCart",
          rating: Number(prod.rating || 4.8),
          reviewCount: Number(prod.reviewCount || 40),
          featured: !!prod.featured,
          createdAt: serverTimestamp()
        };
        await setDoc(doc(db, PRODUCTS_COLLECTION, prod.id), prodData);
      }
      console.log("Firestore product seeding completed.");
    }
  } catch (error) {
    console.warn("Firestore auto-seed notice (permissions/network):", error);
  }
}

/**
 * Fetch all products dynamically from Firestore
 */
export async function getAllProducts() {
  try {
    const colRef = collection(db, "products");
    const snap = await getDocs(colRef);

    console.log("✅ getAllProducts:", snap.size, "products loaded");

    return snap.docs.map(d =>
      normalizeProduct(d.id, d.data())
    );

  } catch (error) {
    console.error("❌ getAllProducts failed");
    console.error("Code:", error.code);
    console.error("Message:", error.message);
    console.error(error);

    return SEED_PRODUCTS.map(p =>
      normalizeProduct(p.id, p)
    );
  }
}
/**
 * Normalize product fields for standard structure compatibility
 */
function normalizeProduct(id, data) {
  const imageUrl = data.imageUrl || (Array.isArray(data.images) && data.images[0]) || data.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80';
  const images = (Array.isArray(data.images) && data.images.length > 0) ? data.images : [imageUrl];

  return {
    id: id || data.productId,
    productId: data.productId || id,
    name: data.name || 'Product',
    description: data.description || '',
    category: data.category || 'General',
    imageUrl: imageUrl,
    images: images,
    price: Number(data.price || 0),
    discountPrice: data.discountPrice ? Number(data.discountPrice) : Number(data.price || 0),
    stock: Number(data.stock !== undefined ? data.stock : (data.stockQuantity || 50)),
    stockQuantity: Number(data.stockQuantity !== undefined ? data.stockQuantity : (data.stock || 50)),
    brand: data.brand || '',
    rating: Number(data.rating || 4.8),
    reviewCount: Number(data.reviewCount || 25),
    featured: !!data.featured,
    createdAt: data.createdAt || null
  };
}

/**
 * Get product by ID
 */
export async function getProductById(id) {
  try {
    const docRef = doc(db, PRODUCTS_COLLECTION, id);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return normalizeProduct(snap.id, snap.data());
    }
  } catch (e) {
    console.warn("Firestore single product lookup notice:", e);
  }
  const fallback = SEED_PRODUCTS.find(p => p.id === id);
  return fallback ? normalizeProduct(fallback.id, fallback) : null;
}

/**
 * Get products by Category
 */
export async function getProductsByCategory(category) {
  const all = await getAllProducts();
  if (!category || category === 'All') return all;
  return all.filter(p => (p.category || '').toLowerCase() === category.toLowerCase());
}

/**
 * Search Products
 */
export async function searchProducts(searchTerm) {
  const all = await getAllProducts();
  if (!searchTerm || !searchTerm.trim()) return all;
  const q = searchTerm.toLowerCase().trim();
  return all.filter(p =>
    (p.name && p.name.toLowerCase().includes(q)) ||
    (p.category && p.category.toLowerCase().includes(q)) ||
    (p.brand && p.brand.toLowerCase().includes(q)) ||
    (p.description && p.description.toLowerCase().includes(q))
  );
}

/**
 * Upload Image to Firebase Storage
 */
export async function uploadProductImage(file) {
  try {
    const fileName = `products/${Date.now()}_${file.name.replace(/\s+/g, '_')}`;
    const storageRef = ref(storage, fileName);
    const snapshot = await uploadBytes(storageRef, file);
    const downloadUrl = await getDownloadURL(snapshot.ref);
    return downloadUrl;
  } catch (error) {
    showToast("Storage Upload Error", error.message, "error");
    throw error;
  }
}

/**
 * Admin: Create Product in Firestore
 */
export async function createProduct(productData) {
  try {
    const docRef = await addDoc(collection(db, PRODUCTS_COLLECTION), {
      ...productData,
      createdAt: serverTimestamp()
    });
    // Ensure productId field is stored
    await updateDoc(docRef, { productId: docRef.id });
    showToast("Product Created", "Product saved to Firestore database.", "success");
    return docRef.id;
  } catch (error) {
    showToast("Error Creating Product", error.message, "error");
    throw error;
  }
}

/**
 * Admin: Update Product in Firestore
 */
export async function updateProduct(id, productData) {
  try {
    const docRef = doc(db, PRODUCTS_COLLECTION, id);
    await updateDoc(docRef, {
      ...productData,
      updatedAt: serverTimestamp()
    });
    showToast("Product Updated", "Firestore product updated.", "success");
  } catch (error) {
    showToast("Update Error", error.message, "error");
    throw error;
  }
}

/**
 * Admin: Delete Product from Firestore
 */
export async function deleteProduct(id) {
  try {
    await deleteDoc(doc(db, PRODUCTS_COLLECTION, id));
    showToast("Product Deleted", "Product removed from Firestore.", "info");
  } catch (error) {
    showToast("Delete Error", error.message, "error");
    throw error;
  }
}
