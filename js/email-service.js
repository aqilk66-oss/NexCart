// NexCart - Automated Email Notifications Service (EmailJS + Simulated Engine)
import { db } from "./firebase.js";
import { collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";
import { showToast } from "./state.js";

const EMAILS_COLLECTION = "email_logs";

/**
 * Log and dispatch transactional email
 */
async function dispatchEmailLog(emailPayload) {
  try {
    await addDoc(collection(db, EMAILS_COLLECTION), {
      ...emailPayload,
      timestamp: serverTimestamp(),
      sentAt: new Date().toISOString()
    });
    console.log(`[EMAIL DISPATCHED] To: ${emailPayload.to} | Subject: ${emailPayload.subject}`);
  } catch (err) {
    console.warn("Email logging note:", err);
  }
}

/**
 * 1. User Registration Welcome Email
 */
export async function sendWelcomeEmail(userName, userEmail) {
  const subject = "Welcome to NexCart";
  const body = `Hello ${userName},\n\nWelcome to NexCart! We are thrilled to have you join our community. Discover industry-leading gadgets, apparel, and home essentials with rapid worldwide delivery.\n\nBest regards,\nThe NexCart Team`;

  await dispatchEmailLog({
    to: userEmail,
    recipientName: userName,
    subject: subject,
    type: "WELCOME",
    body: body
  });
}

/**
 * 2. Order Confirmation Email
 */
export async function sendOrderConfirmationEmail(order) {
  const subject = "Your NexCart Order Has Been Placed";
  const productsList = (order.products || order.items || [])
    .map(p => `- ${p.quantity}x ${p.name} ($${Number(p.price).toFixed(2)})`)
    .join("\n");

  const body = `Dear ${order.customerName || "Customer"},\n\nThank you for your order!\n\nOrder Number: ${order.orderId || order.id}\nDate: ${new Date().toLocaleDateString()}\n\nPurchased Products:\n${productsList}\n\nTotal Amount: $${Number(order.total || order.totalAmount || 0).toFixed(2)}\n\nYour order is currently being prepared for shipment.`;

  await dispatchEmailLog({
    to: order.customerEmail,
    recipientName: order.customerName,
    subject: subject,
    orderId: order.orderId || order.id,
    type: "ORDER_CONFIRMATION",
    body: body
  });
}

/**
 * 3. Order Status Update Email (Processing, Shipped, Delivered, Cancelled)
 */
export async function sendOrderStatusUpdateEmail(order, newStatus) {
  const subject = `Your NexCart Order #${order.orderId || order.id} Status: ${newStatus}`;
  const body = `Dear ${order.customerName || "Customer"},\n\nYour order #${order.orderId || order.id} has been updated to: ${newStatus.toUpperCase()}.\n\nThank you for shopping with NexCart!`;

  await dispatchEmailLog({
    to: order.customerEmail || (order.customer && order.customer.email),
    recipientName: order.customerName || (order.customer && order.customer.name),
    subject: subject,
    orderId: order.orderId || order.id,
    type: `STATUS_${newStatus.toUpperCase()}`,
    body: body
  });
  showToast("Email Notification Sent", `Status email dispatched to customer.`, "info");
}
