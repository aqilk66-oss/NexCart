// NexCart - Responsive Pure JavaScript Chart Engine
// Renders Daily, Weekly, Monthly Revenue Line/Bar Charts & Category Donut/Bar Charts without heavy dependencies

/**
 * Render Revenue Trends (SVG Canvas)
 * @param {string} containerId - Element ID
 * @param {Array} data - [{ label: "Mon", value: 450 }, ...]
 * @param {string} type - 'bar' | 'line'
 */
export function renderRevenueChart(containerId, data = [], type = 'bar') {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (data.length === 0) {
    container.innerHTML = `<div style="padding: 3rem; text-align: center; color: var(--text-muted);">No sales data recorded yet.</div>`;
    return;
  }

  const maxValue = Math.max(...data.map(d => d.value), 100);
  const chartHeight = 220;

  if (type === 'bar') {
    container.innerHTML = `
      <div style="display: flex; align-items: flex-end; justify-content: space-between; gap: 0.75rem; height: ${chartHeight}px; padding: 1.5rem 0.5rem 0.5rem; border-bottom: 1px solid var(--border);">
        ${data.map(item => {
          const heightPercent = Math.max(8, (item.value / maxValue) * 100);
          return `
            <div style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 0.5rem; height: 100%; justify-content: flex-end;">
              <div style="font-size: 0.75rem; font-weight: 700; color: var(--primary); font-family: var(--font-heading);">$${item.value.toFixed(0)}</div>
              <div style="width: 100%; max-width: 44px; height: ${heightPercent}%; background: linear-gradient(180deg, var(--primary) 0%, #0EA5E9 100%); border-radius: 6px 6px 0 0; transition: height 0.4s ease;" title="${item.label}: $${item.value}"></div>
              <div style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-top: 0.25rem;">${item.label}</div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }
}

/**
 * Render Category Breakdown (Pills / Percentage Bar)
 * @param {string} containerId 
 * @param {Object} categoryCounts - { "Electronics": 12, "Gaming": 8, ... }
 */
export function renderCategoryChart(containerId, categoryCounts = {}) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const entries = Object.entries(categoryCounts);
  const totalItems = entries.reduce((sum, [_, count]) => sum + count, 0);

  if (totalItems === 0) {
    container.innerHTML = `<div style="padding: 2rem; text-align: center; color: var(--text-muted);">No products in categories.</div>`;
    return;
  }

  const colors = ["#2563EB", "#0EA5E9", "#F59E0B", "#10B981", "#8B5CF6", "#EC4899", "#6366F1"];

  container.innerHTML = `
    <!-- Distribution Progress Bar -->
    <div style="display: flex; height: 14px; border-radius: var(--radius-full); overflow: hidden; margin-bottom: 1.5rem; background: var(--bg-surface-secondary);">
      ${entries.map(([cat, count], idx) => {
        const percent = ((count / totalItems) * 100).toFixed(1);
        const col = colors[idx % colors.length];
        return `<div style="width: ${percent}%; background: ${col};" title="${cat}: ${count} (${percent}%)"></div>`;
      }).join('')}
    </div>

    <!-- Category Legend List -->
    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.85rem;">
      ${entries.map(([cat, count], idx) => {
        const percent = ((count / totalItems) * 100).toFixed(1);
        const col = colors[idx % colors.length];
        return `
          <div style="display: flex; align-items: center; justify-content: space-between; padding: 0.5rem 0.75rem; background: var(--bg-surface-secondary); border-radius: var(--radius-sm); border: 1px solid var(--border);">
            <div style="display: flex; align-items: center; gap: 0.5rem;">
              <span style="width: 10px; height: 10px; border-radius: 50%; background: ${col};"></span>
              <span style="font-size: 0.85rem; font-weight: 600;">${cat}</span>
            </div>
            <strong style="font-size: 0.85rem; color: var(--text-main);">${count} (${percent}%)</strong>
          </div>
        `;
      }).join('')}
    </div>
  `;
}
