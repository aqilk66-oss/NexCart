// NexCart - Inventory Management & Automated Stock Reducer
import { db } from "./firebase.js";
import { doc, getDoc, updateDoc, increment } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";
import { showToast } from "./state.js";

export const LOW_STOCK_THRESHOLD = 5;

/**
 * Automatically reduce inventory stock in Firestore when an order is placed
 * @param {Array} orderItems - Array of purchased items [{ id/productId, quantity, name }]
 */
export async function reduceInventoryStock(orderItems) {
  if (!Array.isArray(orderItems)) return;

  for (const item of orderItems) {
    const prodId = item.id || item.productId;
    if (!prodId) continue;

    try {
      const prodRef = doc(db, "products", prodId);
      const snap = await getDoc(prodRef);
      if (snap.exists()) {
        const currentStock = snap.data().stock !== undefined ? snap.data().stock : (snap.data().stockQuantity || 0);
        const newStock = Math.max(0, currentStock - (item.quantity || 1));
        
        await updateDoc(prodRef, {
          stock: newStock,
          stockQuantity: newStock
        });

        if (newStock <= LOW_STOCK_THRESHOLD && newStock > 0) {
          console.warn(`[INVENTORY ALERT] Product "${item.name}" is LOW ON STOCK (${newStock} remaining).`);
        } else if (newStock === 0) {
          console.warn(`[INVENTORY ALERT] Product "${item.name}" is now OUT OF STOCK.`);
        }
      }
    } catch (e) {
      console.warn(`Could not adjust stock for item ${prodId}:`, e);
    }
  }
}

/**
 * Verify stock availability before adding or checking out
 * @param {object} product 
 * @param {number} requestedQty 
 */
export function isProductAvailable(product, requestedQty = 1) {
  const stock = product.stock !== undefined ? product.stock : (product.stockQuantity || 0);
  return stock >= requestedQty;
}
