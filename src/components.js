import { formatIDR } from './data.js';

export const renderMoversList = (stocks, containerId) => {
  const container = document.getElementById(containerId);
  if (!container) return;
  
  let html = '';
  stocks.forEach(stock => {
    const isPositive = stock.change >= 0;
    const colorClass = isPositive ? 'text-success' : 'text-danger';
    const icon = isPositive ? 'fa-caret-up' : 'fa-caret-down';
    const sign = isPositive ? '+' : '';
    
    html += `
      <div class="mover-item" data-symbol="${stock.symbol}">
        <div style="display:flex; flex-direction:column;">
          <span class="mi-symbol">${stock.symbol}</span>
          <span class="mi-name">${stock.name}</span>
        </div>
        <div style="display:flex; flex-direction:column; align-items:flex-end;">
          <span class="mi-price">${formatIDR(stock.price)}</span>
          <span class="mi-change ${colorClass}">
            <i class="fas ${icon}"></i> ${sign}${formatIDR(stock.change)} (${sign}${stock.changePct.toFixed(2)}%)
          </span>
        </div>
      </div>
    `;
  });
  
  container.innerHTML = html;
};

export const renderScreenerTable = (stocks, containerId) => {
  const tbody = document.getElementById(containerId);
  if (!tbody) return;
  
  let html = '';
  stocks.forEach(stock => {
    const isPositive = stock.change >= 0;
    const colorClass = isPositive ? 'text-success' : 'text-danger';
    const sign = isPositive ? '+' : '';
    const signalClass = stock.signal.replace('_', '-');
    const signalText = stock.signal.replace('_', ' ').toUpperCase();
    
    // Format volume to M/B
    const volStr = stock.volume > 1000000000 
      ? (stock.volume / 1000000000).toFixed(2) + 'B'
      : (stock.volume / 1000000).toFixed(2) + 'M';
      
    html += `
      <tr class="stock-row" data-symbol="${stock.symbol}">
        <td class="td-symbol">${stock.symbol}</td>
        <td class="td-name">${stock.name}</td>
        <td class="td-number">${formatIDR(stock.price)}</td>
        <td class="td-number ${colorClass}">${sign}${stock.changePct.toFixed(2)}%</td>
        <td class="td-number">${volStr}</td>
        <td style="text-transform: capitalize;">${stock.mcap} Cap</td>
        <td class="td-number">${stock.fundamentals.per}x</td>
        <td><span class="ai-signal-badge ${signalClass}">${signalText}</span></td>
        <td>
          <button class="btn-primary btn-sm btn-analyze-table" data-symbol="${stock.symbol}">
            <i class="fas fa-brain"></i>
          </button>
          <button class="btn-secondary btn-sm btn-add-wl-table" data-symbol="${stock.symbol}">
            <i class="fas fa-plus"></i>
          </button>
        </td>
      </tr>
    `;
  });
  
  if (stocks.length === 0) {
    html = `<tr><td colspan="9" style="text-align:center; padding: 30px;">Tidak ada saham yang sesuai kriteria filter.</td></tr>`;
  }
  
  tbody.innerHTML = html;
};

export const renderWatchlistTable = (stocks, containerId) => {
  const tbody = document.getElementById(containerId);
  if (!tbody) return;
  
  let html = '';
  stocks.forEach(stock => {
    const isPositive = stock.change >= 0;
    const colorClass = isPositive ? 'text-success' : 'text-danger';
    const sign = isPositive ? '+' : '';
    const signalClass = stock.signal.replace('_', '-');
    const signalText = stock.signal.replace('_', ' ').toUpperCase();
    
    const volStr = stock.volume > 1000000000 
      ? (stock.volume / 1000000000).toFixed(2) + 'B'
      : (stock.volume / 1000000).toFixed(2) + 'M';
      
    html += `
      <tr class="stock-row" data-symbol="${stock.symbol}">
        <td class="td-symbol">${stock.symbol}</td>
        <td class="td-name">${stock.name}</td>
        <td class="td-number">${formatIDR(stock.price)}</td>
        <td class="td-number ${colorClass}">${sign}${stock.changePct.toFixed(2)}%</td>
        <td class="td-number">${volStr}</td>
        <td><span class="ai-signal-badge ${signalClass}">${signalText}</span></td>
        <td>
          <button class="btn-primary btn-sm btn-analyze-table" data-symbol="${stock.symbol}">
            <i class="fas fa-chart-line"></i>
          </button>
          <button class="btn-secondary btn-sm text-danger btn-remove-wl" data-symbol="${stock.symbol}" style="margin-left:5px;">
            <i class="fas fa-trash"></i>
          </button>
        </td>
      </tr>
    `;
  });
  
  if (stocks.length === 0) {
    html = `<tr><td colspan="7" style="text-align:center; padding: 40px;">
      <i class="fas fa-star" style="font-size:3rem; color:var(--text-muted); margin-bottom:15px; display:block;"></i>
      Watchlist Anda masih kosong.<br>Tambahkan saham untuk memantau.
    </td></tr>`;
  }
  
  tbody.innerHTML = html;
};

export const renderNews = (newsList, containerId) => {
  const container = document.getElementById(containerId);
  if (!container) return;
  
  let html = '';
  newsList.forEach(news => {
    let sentimentIcon, sentimentColor;
    if (news.sentiment === 'bullish') { sentimentIcon = 'fa-arrow-trend-up'; sentimentColor = 'text-success'; }
    else if (news.sentiment === 'bearish') { sentimentIcon = 'fa-arrow-trend-down'; sentimentColor = 'text-danger'; }
    else { sentimentIcon = 'fa-minus'; sentimentColor = 'text-warning'; }
    
    html += `
      <div class="news-card">
        <img src="${news.img}" alt="News Image" class="news-img" loading="lazy">
        <div class="news-content">
          <div class="news-meta">
            <span class="news-source">${news.source}</span>
            <span class="news-time">${news.time}</span>
          </div>
          <a href="#" class="news-title">${news.title}</a>
          <div>
            <span class="news-sentiment ${sentimentColor}">
              <i class="fas ${sentimentIcon}"></i> AI: ${news.sentiment.toUpperCase()}
            </span>
          </div>
        </div>
      </div>
    `;
  });
  
  container.innerHTML = html;
};

export const showToast = (message, type = 'success') => {
  const container = document.getElementById('toast-container');
  if (!container) return;
  
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  const icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle';
  
  toast.innerHTML = `
    <i class="fas ${icon}"></i>
    <span>${message}</span>
  `;
  
  container.appendChild(toast);
  
  setTimeout(() => {
    toast.style.animation = 'slideIn 0.3s ease reverse forwards';
    setTimeout(() => {
      if (container.contains(toast)) {
        container.removeChild(toast);
      }
    }, 300);
  }, 3000);
};

export const renderHeatmap = (stocks, containerId) => {
  const container = document.getElementById(containerId);
  if (!container) return;
  
  // Sort by mcap/volume for heatmap importance (just using top 12 for UI fit)
  const sorted = [...stocks].sort((a,b) => b.volume - a.volume).slice(0, 12);
  
  let html = '';
  sorted.forEach(stock => {
    // Generate color based on performance
    // Deep red to bright green
    let bg = '#1e293b'; // neutral default
    if (stock.changePct > 2) bg = '#047857'; // strong green
    else if (stock.changePct > 0.5) bg = '#10b981'; // green
    else if (stock.changePct > 0) bg = '#34d399'; // light green
    else if (stock.changePct < -2) bg = '#be123c'; // strong red
    else if (stock.changePct < -0.5) bg = '#ef4444'; // red
    else if (stock.changePct < 0) bg = '#f87171'; // light red
    
    html += `
      <div class="heatmap-node" style="background-color: ${bg};" data-symbol="${stock.symbol}">
        <span class="hn-name">${stock.symbol}</span>
        <span class="hn-value">${stock.changePct > 0 ? '+' : ''}${stock.changePct.toFixed(1)}%</span>
      </div>
    `;
  });
  
  container.innerHTML = html;
};
