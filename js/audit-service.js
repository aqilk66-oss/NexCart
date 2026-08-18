// NexCart - Audit Logging & Admin Activity Tracker
import { db } from "./firebase.js";
import { collection, addDoc, getDocs, query, orderBy, limit, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

const AUDIT_COLLECTION = "audit_logs";

/**
 * Log Admin Action into Firestore
 * @param {string} action - Action identifier (e.g. "PRODUCT_CREATED", "ORDER_STATUS_CHANGED")
 * @param {string} details - Human readable detail message
 * @param {object} actor - Admin who performed the action { uid, email, name }
 */
export async function logAdminAction(action, details, actor = {}) {
  try {
    const payload = {
      action: action,
      details: details,
      adminUid: actor.uid || "admin",
      adminEmail: actor.email || "admin@nexcart.com",
      adminName: actor.fullName || actor.name || "Administrator",
      timestamp: serverTimestamp(),
      clientTimestamp: new Date().toISOString()
    };
    await addDoc(collection(db, AUDIT_COLLECTION), payload);
  } catch (error) {
    console.warn("Audit logging notice:", error);
  }
}

/**
 * Fetch Recent Audit Logs
 */
export async function getRecentAuditLogs(maxCount = 20) {
  try {
    const colRef = collection(db, AUDIT_COLLECTION);
    const q = query(colRef, orderBy("timestamp", "desc"), limit(maxCount));
    const snap = await getDocs(q);
    if (!snap.empty) {
      return snap.docs.map(d => ({ id: d.id, ...d.data() }));
    }
    // Fallback query if index is building
    const rawSnap = await getDocs(colRef);
    const logs = rawSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    logs.sort((a, b) => new Date(b.clientTimestamp || 0) - new Date(a.clientTimestamp || 0));
    return logs.slice(0, maxCount);
  } catch (err) {
    console.warn("Could not fetch audit logs:", err);
    return [];
  }
}
