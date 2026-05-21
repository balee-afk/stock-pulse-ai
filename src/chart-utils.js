import Chart from 'chart.js/auto';

// Store chart instances to destroy them before re-rendering
const chartInstances = {};

// Theme colors based on our CSS
const colors = {
  primary: '#3b82f6',
  primaryGlow: 'rgba(59, 130, 246, 0.2)',
  success: '#10b981',
  danger: '#ef4444',
  textMuted: '#64748b',
  gridLine: 'rgba(51, 65, 85, 0.5)'
};

/**
 * Render a simple sparkline chart for dashboard cards
 */
export const renderSparkline = (canvasId, data, isPositive) => {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;
  
  if (chartInstances[canvasId]) {
    chartInstances[canvasId].destroy();
  }

  const color = isPositive ? colors.success : colors.danger;
  
  chartInstances[canvasId] = new Chart(ctx, {
    type: 'line',
    data: {
      labels: data.map((_, i) => i.toString()),
      datasets: [{
        data: data,
        borderColor: color,
        borderWidth: 2,
        tension: 0.3,
        pointRadius: 0,
        pointHoverRadius: 0,
        fill: false
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { enabled: false }
      },
      scales: {
        x: { display: false },
        y: { display: false, min: Math.min(...data) * 0.99, max: Math.max(...data) * 1.01 }
      },
      layout: { padding: 0 },
      animation: { duration: 0 }
    }
  });
};

/**
 * Render the main detailed price chart in AI Analysis page
 */
export const renderPriceChart = (canvasId, dataArray, isPositive) => {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;

  if (chartInstances[canvasId]) {
    chartInstances[canvasId].destroy();
  }

  const color = isPositive ? colors.success : colors.danger;
  const gradient = ctx.getContext('2d').createLinearGradient(0, 0, 0, 400);
  gradient.addColorStop(0, isPositive ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)');
  gradient.addColorStop(1, 'rgba(15, 23, 42, 0)');

  // Generate labels (mocking past dates)
  const labels = [];
  const d = new Date();
  for (let i = dataArray.length - 1; i >= 0; i--) {
    const past = new Date(d);
    past.setDate(d.getDate() - i);
    labels.push(`${past.getDate()}/${past.getMonth()+1}`);
  }

  chartInstances[canvasId] = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: 'Harga',
        data: dataArray,
        borderColor: color,
        backgroundColor: gradient,
        borderWidth: 2,
        tension: 0.1,
        pointRadius: 0,
        pointHoverRadius: 5,
        pointHoverBackgroundColor: color,
        fill: true
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false,
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#1e293b',
          titleColor: '#f8fafc',
          bodyColor: '#f8fafc',
          borderColor: '#334155',
          borderWidth: 1,
          padding: 10,
          displayColors: false,
          callbacks: {
            label: function(context) {
              return 'Rp ' + new Intl.NumberFormat('id-ID').format(context.parsed.y);
            }
          }
        }
      },
      scales: {
        x: {
          grid: { display: false, drawBorder: false },
          ticks: { color: colors.textMuted, maxTicksLimit: 6 }
        },
        y: {
          grid: { color: colors.gridLine, drawBorder: false },
          ticks: {
            color: colors.textMuted,
            callback: function(value) {
              return 'Rp ' + new Intl.NumberFormat('id-ID').format(value);
            }
          }
        }
      }
    }
  });
};
