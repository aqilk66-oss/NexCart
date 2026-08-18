// NexCart - JSON & CSV Backup, Export & Bulk Import System
import { getAllProducts, createProduct } from "./products-service.js";
import { getAllOrders } from "./orders-service.js";
import { db } from "./firebase.js";
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";
import { showToast } from "./state.js";

/**
 * Export data to JSON file
 */
export function exportToJSON(data, filename = "nexcart_backup.json") {
  const jsonStr = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonStr], { type: "application/json" });
  downloadBlob(blob, filename);
  showToast("Export Successful", `Downloaded ${filename}`, "success");
}

/**
 * Export array of objects to CSV
 */
export function exportToCSV(dataArray, filename = "nexcart_export.csv") {
  if (!Array.isArray(dataArray) || dataArray.length === 0) {
    showToast("Export Failed", "No records available to export", "error");
    return;
  }

  const keys = Object.keys(dataArray[0]).filter(k => typeof dataArray[0][k] !== "object");
  const headerRow = keys.join(",");
  const rows = dataArray.map(item => 
    keys.map(k => `"${String(item[k] || "").replace(/"/g, '""')}"`).join(",")
  );

  const csvContent = [headerRow, ...rows].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  downloadBlob(blob, filename);
  showToast("Export Successful", `Downloaded ${filename}`, "success");
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Bulk Import Products from JSON file
 */
export async function importProductsFromJSON(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const items = JSON.parse(e.target.result);
        if (!Array.isArray(items)) throw new Error("JSON must contain an array of products");

        let count = 0;
        for (const item of items) {
          if (item.name && item.price) {
            await createProduct({
              name: item.name,
              category: item.category || "Electronics",
              brand: item.brand || "NexCart",
              sku: item.sku || `SKU-${Date.now()}-${count}`,
              price: Number(item.price),
              discountPrice: item.discountPrice ? Number(item.discountPrice) : null,
              stock: Number(item.stock || 50),
              stockQuantity: Number(item.stock || 50),
              description: item.description || "",
              imageUrl: item.imageUrl || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80",
              images: [item.imageUrl || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80"],
              rating: 4.8
            });
            count++;
          }
        }
        showToast("Import Complete", `Successfully created ${count} products in Firestore!`, "success");
        resolve(count);
      } catch (err) {
        showToast("Import Error", err.message, "error");
        reject(err);
      }
    };
    reader.readAsText(file);
  });
}
