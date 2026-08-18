// NexCart - Real-time Admin Notifications System
import { db } from "./firebase.js";
import { collection, onSnapshot, query, orderBy, limit } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";
import { showToast } from "./state.js";

let notifications = [];
let unreadCount = 0;
let isFirstOrderLoad = true;
let isFirstUserLoad = true;

/**
 * Initialize Real-Time Listeners for Orders & Users
 */
export function initAdminNotifications(onUpdateCallback) {
  try {
    // 1. Listen for new orders
    const ordersRef = collection(db, "orders");
    onSnapshot(ordersRef, (snapshot) => {
      if (isFirstOrderLoad) {
        isFirstOrderLoad = false;
        return;
      }
      snapshot.docChanges().forEach((change) => {
        if (change.type === "added") {
          const order = change.doc.data();
          const notif = {
            id: `ord_${change.doc.id}`,
            type: "order",
            title: "New Order Received!",
            message: `Order #${order.orderId || change.doc.id} placed by ${order.customerName || "Customer"} ($${Number(order.total || order.totalAmount || 0).toFixed(2)})`,
            time: new Date().toLocaleTimeString(),
            unread: true
          };
          notifications.unshift(notif);
          unreadCount++;
          showToast(notif.title, notif.message, "success");
          if (onUpdateCallback) onUpdateCallback(notifications, unreadCount);
        }
      });
    });

    // 2. Listen for new user registrations
    const usersRef = collection(db, "users");
    onSnapshot(usersRef, (snapshot) => {
      if (isFirstUserLoad) {
        isFirstUserLoad = false;
        return;
      }
      snapshot.docChanges().forEach((change) => {
        if (change.type === "added") {
          const user = change.doc.data();
          const notif = {
            id: `usr_${change.doc.id}`,
            type: "user",
            title: "New User Registered",
            message: `${user.fullName || user.name || user.email} joined NexCart.`,
            time: new Date().toLocaleTimeString(),
            unread: true
          };
          notifications.unshift(notif);
          unreadCount++;
          showToast(notif.title, notif.message, "info");
          if (onUpdateCallback) onUpdateCallback(notifications, unreadCount);
        }
      });
    });
  } catch (err) {
    console.warn("Notifications listener note:", err);
  }
}

export function markNotificationsAsRead() {
  unreadCount = 0;
  notifications.forEach(n => n.unread = false);
}

export function getNotifications() {
  return { notifications, unreadCount };
}
