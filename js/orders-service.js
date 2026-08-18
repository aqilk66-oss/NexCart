// NexCart - Firestore Orders & Fulfillment Service
import { db } from "./firebase.js";
import { 
  collection, 
  getDocs, 
  getDoc, 
  doc, 
  setDoc, 
  updateDoc, 
  query, 
  where, 
  serverTimestamp 
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";
import { showToast, clearCart } from "./state.js";

const ORDERS_COLLECTION = "orders";

export function generateOrderId() {
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `NEX-${rand}`;
}

/**
 * Place Order in Firestore
 * Order fields:
 * - orderId
 * - userId
 * - customerName
 * - customerEmail
 * - products
 * - subtotal
 * - shipping
 * - tax
 * - total
 * - status (Pending, Processing, Shipped, Delivered, Cancelled)
 * - createdAt
 */
export async function placeOrder(orderPayload) {
  try {
    const orderId = orderPayload.orderId || generateOrderId();
    
    const formattedOrder = {
      orderId: orderId,
      userId: orderPayload.userId || orderPayload.customer?.uid || "guest",
      customerName: orderPayload.customerName || orderPayload.customer?.name || "Customer",
      customerEmail: orderPayload.customerEmail || orderPayload.customer?.email || "",
      customerAddress: orderPayload.customer?.address || orderPayload.customerAddress || {},
      customerPhone: orderPayload.customer?.phone || orderPayload.customerPhone || "",
      products: orderPayload.products || orderPayload.items || [],
      subtotal: Number(orderPayload.subtotal || 0),
      discount: Number(orderPayload.discount || 0),
      shipping: Number(orderPayload.shipping || 0),
      tax: Number(orderPayload.tax || 0),
      total: Number(orderPayload.total || orderPayload.totalAmount || 0),
      totalAmount: Number(orderPayload.total || orderPayload.totalAmount || 0),
      paymentMethod: orderPayload.paymentMethod || "Credit Card",
      status: "Pending",
      createdAt: serverTimestamp(),
      createdAtClient: new Date().toISOString()
    };

    const docRef = doc(db, ORDERS_COLLECTION, orderId);
    await setDoc(docRef, formattedOrder);

    // Save active order locally for immediate confirmation page rendering
    localStorage.setItem("nexcart_last_order", JSON.stringify({ ...formattedOrder, id: orderId }));

    // Empty cart
    clearCart();

    // Trigger Order Confirmation Email
    try {
      const { sendOrderConfirmationEmail } = await import("./email-service.js");
      await sendOrderConfirmationEmail(formattedOrder);
    } catch(e) {}

    showToast("Order Confirmed!", `Order #${orderId} has been placed.`, "success");
    return { success: true, orderId: orderId };
  } catch (error) {
    showToast("Order Failed", error.message, "error");
    throw error;
  }
}

/**
 * Get User's Orders from Firestore (filtered by userId)
 */
export async function getUserOrders(userId) {
  try {
    const colRef = collection(db, ORDERS_COLLECTION);
    const q = query(colRef, where("userId", "==", userId));
    const snap = await getDocs(q);
    
    let orders = snap.docs.map(d => ({ id: d.id, ...d.data() }));

    // If query returned 0, also check nested customer.uid for backwards compatibility
    if (orders.length === 0) {
      const qLegacy = query(colRef, where("customer.uid", "==", userId));
      const legacySnap = await getDocs(qLegacy);
      orders = legacySnap.docs.map(d => ({ id: d.id, ...d.data() }));
    }

    orders.sort((a, b) => new Date(b.createdAtClient || 0) - new Date(a.createdAtClient || 0));
    return orders;
  } catch (error) {
    console.warn("User orders query note:", error);
    return [];
  }
}

/**
 * Admin: Get All Orders from Firestore
 */
export async function getAllOrders() {
  try {
    const colRef = collection(db, ORDERS_COLLECTION);
    const snap = await getDocs(colRef);
    const orders = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    orders.sort((a, b) => new Date(b.createdAtClient || 0) - new Date(a.createdAtClient || 0));
    return orders;
  } catch (error) {
    console.warn("All orders query note:", error);
    return [];
  }
}

/**
 * Admin: Update Order Status
 */
export async function updateOrderStatus(orderId, newStatus) {
  try {
    const docRef = doc(db, ORDERS_COLLECTION, orderId);
    await updateDoc(docRef, {
      status: newStatus,
      updatedAt: serverTimestamp()
    });

    // Trigger Status Update Email
    try {
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const { sendOrderStatusUpdateEmail } = await import("./email-service.js");
        await sendOrderStatusUpdateEmail({ orderId: orderId, ...snap.data() }, newStatus);
      }
    } catch(e) {}

    showToast("Status Updated", `Order #${orderId} marked as ${newStatus}.`, "success");
    return true;
  } catch (error) {
    showToast("Update Error", error.message, "error");
    throw error;
  }
}
