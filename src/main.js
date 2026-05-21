import './style.css';
import { marketData, getIndexData, getTopMovers, getStockDetail, fetchNews, formatIDR, searchStocks, startRealtimeEngine } from './data.js';
import { renderSparkline, renderPriceChart } from './chart-utils.js';
import { calculateTechnicals, generateAnalysisNarrative, chatWithAI } from './ai-engine.js';
import { renderMoversList, renderScreenerTable, renderWatchlistTable, renderNews, showToast, renderHeatmap } from './components.js';

// App State
const state = {
  currentPage: 'dashboard',
  user: null,
  watchlist: JSON.parse(localStorage.getItem('stockpulse_watchlist')) || [],
  currentAnalysisSymbol: 'BBCA'
};

// DOM Elements
const els = {
  app: document.getElementById('app'),
  authScreen: document.getElementById('auth-screen'),
  loadingScreen: document.getElementById('loading-screen'),
  
  // Auth
  loginForm: document.getElementById('login-form'),
  loginEmail: document.getElementById('login-email'),
  loginBtn: document.getElementById('btn-login'),
  userAvatarTxt: document.getElementById('user-avatar-txt'),
  userNameTxt: document.getElementById('user-name-txt'),
  btnLogout: document.getElementById('btn-logout'),
  
  // Navigation
  navItems: document.querySelectorAll('.nav-item'),
  pages: document.querySelectorAll('.page'),
  
  // Dashboard
  marketStatus: document.getElementById('market-status'),
  topbarClock: document.getElementById('topbar-clock'),
  topbarDate: document.getElementById('topbar-date'),
  moversTabs: document.querySelectorAll('.tab-btn'),
  
  // Screener
  screenerFilters: {
    sector: document.getElementById('filter-sector'),
    mcap: document.getElementById('filter-mcap'),
    signal: document.getElementById('filter-signal'),
    per: document.getElementById('filter-per'),
    applyBtn: document.getElementById('btn-apply-filter')
  },
  
  // Search
  searchInput: document.getElementById('stock-search'),
  searchResults: document.getElementById('search-results'),
  
  // Analysis
  analysisInput: document.getElementById('analysis-stock-input'),
  btnAnalyze: document.getElementById('btn-analyze'),
  analysisResult: document.getElementById('analysis-result'),
  quickPicks: document.querySelectorAll('.chip'),
  chartTimeframes: document.querySelectorAll('.tf-btn'),
  
  // Chat
  chatBtn: document.getElementById('ai-chat-btn'),
  chatWindow: document.getElementById('ai-chat-window'),
  chatClose: document.getElementById('chat-close'),
  chatInput: document.getElementById('chat-input'),
  chatSend: document.getElementById('chat-send'),
  chatMessages: document.getElementById('chat-messages')
};

// --- Initialization ---

const initApp = () => {
  checkAuth();
  setupClock();
  setupEventListeners();
  
  // Start Realtime engine ticking
  startRealtimeEngine(() => {
    // Only refresh the active page
    if (state.currentPage === 'dashboard') loadDashboard();
    if (state.currentPage === 'screener') applyFilters(); // apply filters updates the screener based on active filters
    if (state.currentPage === 'watchlist') loadWatchlist();
    if (state.currentPage === 'analysis' && state.currentAnalysisSymbol) runAnalysis(state.currentAnalysisSymbol);
  });
  
  // Simulate initial loading
  setTimeout(() => {
    if (els.loadingScreen) els.loadingScreen.classList.add('hidden');
    if (state.user) loadPage('dashboard');
  }, 1500);
};

// --- Auth Flow ---

const checkAuth = () => {
  const savedUser = localStorage.getItem('stockpulse_user');
  if (savedUser) {
    state.user = JSON.parse(savedUser);
    showApp();
  } else {
    showAuth();
  }
};

const showAuth = () => {
  if (els.app) els.app.classList.add('hidden');
  if (els.authScreen) els.authScreen.classList.remove('hidden');
};

const showApp = () => {
  if (els.authScreen) els.authScreen.classList.add('hidden');
  if (els.app) els.app.classList.remove('hidden');
  
  if (els.userNameTxt && state.user) {
    els.userNameTxt.textContent = state.user.name;
    els.userAvatarTxt.textContent = state.user.name.charAt(0).toUpperCase();
  }
};

if (els.loginBtn) {
  els.loginBtn.addEventListener('click', (e) => {
    e.preventDefault();
    const email = els.loginEmail?.value || 'user@example.com';
    const name = email.split('@')[0];
    state.user = { email, name };
    localStorage.setItem('stockpulse_user', JSON.stringify(state.user));
    showToast(`Selamat datang kembali, ${name}!`, 'success');
    showApp();
    loadPage('dashboard');
  });
}

if (els.btnLogout) {
  els.btnLogout.addEventListener('click', () => {
    localStorage.removeItem('stockpulse_user');
    state.user = null;
    showAuth();
  });
}

// --- Navigation & Routing ---

const loadPage = (pageId) => {
  state.currentPage = pageId;
  
  // Update Nav UI
  els.navItems.forEach(item => {
    if (item.dataset.page === pageId) item.classList.add('active');
    else item.classList.remove('active');
  });
  
  // Update Page UI
  els.pages.forEach(page => {
    if (page.id === `page-${pageId}`) page.classList.add('active');
    else page.classList.remove('active');
  });
  
  // Load Page Data
  if (pageId === 'dashboard') loadDashboard();
  if (pageId === 'screener') loadScreener();
  if (pageId === 'analysis') {
    // If opening analysis directly without search, just show empty state or default
    if (els.analysisInput && els.analysisInput.value) {
       runAnalysis(els.analysisInput.value);
    }
  }
  if (pageId === 'watchlist') loadWatchlist();
  if (pageId === 'news') loadNews();
};

// --- Page Loaders ---

const loadDashboard = () => {
  // Update Market Cards
  const indices = getIndexData();
  const indexElements = ['ihsg', 'lq45', 'jii', 'vol'];
  
  indexElements.forEach((id) => {
    const elValue = document.getElementById(`${id}-value`);
    const elChange = document.getElementById(`${id}-change`);
    if (!elValue || !elChange) return;
    
    let data;
    if (id === 'ihsg') data = indices.IHSG;
    else if (id === 'lq45') data = indices.LQ45;
    else if (id === 'jii') data = indices.JII;
    else if (id === 'vol') data = indices.Volume;
    
    if (id === 'vol') {
      elValue.textContent = `${data.value.toFixed(2)} T`;
      elChange.textContent = 'Triliun Rupiah';
      elChange.className = 'mc-change text-muted';
      renderSparkline(`${id}-sparkline`, [10, 11, 10.5, 12, 11.5, data.value], true);
      return;
    }
    
    const isPositive = data.change >= 0;
    const sign = isPositive ? '+' : '';
    const colorClass = isPositive ? 'text-success' : 'text-danger';
    const icon = isPositive ? 'fa-caret-up' : 'fa-caret-down';
    
    elValue.textContent = formatIDR(data.value);
    elChange.innerHTML = `<i class="fas ${icon}"></i> ${sign}${data.change.toFixed(2)}%`;
    elChange.className = `mc-change ${colorClass}`;
    
    // Sparkline mock data
    const sparkData = Array.from({length: 10}, () => data.value + (Math.random()*10-5));
    sparkData.push(data.value);
    renderSparkline(`${id}-sparkline`, sparkData, isPositive);
  });
  
  // Load Top Movers
  const gainers = getTopMovers('gainers');
  renderMoversList(gainers, 'movers-list');
  
  // Load Heatmap
  renderHeatmap(Object.values(marketData), 'sector-heatmap');
  
  // Load Insights (Mock)
  const insightsHtml = `
    <div class="insight-item bullish">
      <div class="insight-header">
        <span class="insight-symbol">BBRI</span>
        <span class="insight-time">2 mnt lalu</span>
      </div>
      <div class="insight-text">Sinyal MACD Golden Cross terdeteksi. Volume meningkat 120% dari rata-rata 5 hari.</div>
    </div>
    <div class="insight-item bearish">
      <div class="insight-header">
        <span class="insight-symbol">GOTO</span>
        <span class="insight-time">15 mnt lalu</span>
      </div>
      <div class="insight-text">Menembus support kuat di 60. Risiko penurunan berlanjut. Hati-hati.</div>
    </div>
    <div class="insight-item bullish">
      <div class="insight-header">
        <span class="insight-symbol">TLKM</span>
        <span class="insight-time">1 jam lalu</span>
      </div>
      <div class="insight-text">Valuasi PER mendekati level terendah 5 tahun. Akumulasi asing terdeteksi masif.</div>
    </div>
  `;
  const elInsights = document.getElementById('ai-insights');
  if(elInsights) elInsights.innerHTML = insightsHtml;
};

const loadScreener = () => {
  // Initial load with all data
  const allStocks = Object.values(marketData);
  renderScreenerTable(allStocks, 'screener-tbody');
};

const applyFilters = () => {
  const { sector, mcap, signal, per } = els.screenerFilters;
  const sVal = sector.value;
  const mVal = mcap.value;
  const sigVal = signal.value;
  const perVal = per.value ? parseFloat(per.value) : null;
  
  const allStocks = Object.values(marketData);
  const filtered = allStocks.filter(stock => {
    let match = true;
    if (sVal && stock.sector !== sVal) match = false;
    if (mVal && stock.mcap !== mVal) match = false;
    if (sigVal && stock.signal !== sigVal) match = false;
    if (perVal && parseFloat(stock.fundamentals.per) > perVal) match = false;
    return match;
  });
  
  renderScreenerTable(filtered, 'screener-tbody');
  showToast(`Ditemukan ${filtered.length} saham sesuai kriteria`);
};

const loadWatchlist = () => {
  const wlStocks = state.watchlist.map(sym => marketData[sym]).filter(Boolean);
  renderWatchlistTable(wlStocks, 'watchlist-tbody');
};

const loadNews = async () => {
  const news = await fetchNews();
  renderNews(news, 'news-container');
};

// --- Analysis Flow ---

const runAnalysis = (symbol) => {
  const stock = getStockDetail(symbol);
  if (!stock) {
    showToast(`Saham ${symbol} tidak ditemukan`, 'error');
    return;
  }
  
  state.currentAnalysisSymbol = stock.symbol;
  if(els.analysisInput) els.analysisInput.value = stock.symbol;
  
  // Show Result container
  if(els.analysisResult) els.analysisResult.classList.remove('hidden');
  
  // Header
  document.getElementById('ah-symbol').textContent = stock.symbol;
  document.getElementById('ah-name').textContent = stock.name;
  
  const isPositive = stock.change >= 0;
  const sign = isPositive ? '+' : '';
  const colorClass = isPositive ? 'positive' : 'negative text-danger';
  const icon = isPositive ? 'fa-caret-up' : 'fa-caret-down';
  
  document.getElementById('ah-price').textContent = formatIDR(stock.price);
  const elChange = document.getElementById('ah-change');
  elChange.innerHTML = `<i class="fas ${icon}"></i> ${sign}${formatIDR(stock.change)} (${sign}${stock.changePct.toFixed(2)}%)`;
  elChange.className = `ah-change ${isPositive ? 'text-success' : 'text-danger'}`;
  
  // Verdict
  const elVerdict = document.getElementById('ai-verdict');
  const verdictVal = elVerdict.querySelector('.verdict-value');
  const signalText = stock.signal.replace('_', ' ').toUpperCase();
  const signalClass = stock.signal.replace('_', '-');
  verdictVal.textContent = signalText;
  verdictVal.className = `verdict-value ${signalClass}`;
  
  // Calculate Technicals
  const technicals = calculateTechnicals(stock.history);
  
  // Render Indicators
  if(technicals) {
    const rsiStatus = technicals.rsi > 70 ? 'Overbought' : (technicals.rsi < 30 ? 'Oversold' : 'Neutral');
    const rsiColor = technicals.rsi > 70 ? 'text-danger' : (technicals.rsi < 30 ? 'text-success' : '');
    
    document.getElementById('technical-indicators').innerHTML = `
      <div class="indicator-item">
        <span class="ind-name">RSI (14)</span>
        <div><span class="ind-val">${technicals.rsi}</span> <span class="ind-status ${rsiColor}">${rsiStatus}</span></div>
      </div>
      <div class="indicator-item">
        <span class="ind-name">MACD</span>
        <div><span class="ind-val">${technicals.macd}</span> <span class="ind-status">Signal</span></div>
      </div>
      <div class="indicator-item">
        <span class="ind-name">Trend (MA)</span>
        <div><span class="ind-val">${technicals.trend}</span> <span class="ind-status ${technicals.trend==='Bullish'?'text-success':'text-danger'}"></span></div>
      </div>
    `;
    
    // Support/Resistance
    document.getElementById('support-resistance').innerHTML = `
      <div style="display:flex; justify-content:space-between; margin-bottom:10px;">
        <span class="text-secondary">Resistance</span>
        <span class="font-mono" style="color:var(--danger)">Rp ${formatIDR(technicals.resistance)}</span>
      </div>
      <div style="display:flex; justify-content:space-between; margin-bottom:10px;">
        <span class="text-secondary">Harga Saat Ini</span>
        <span class="font-mono font-bold">Rp ${formatIDR(stock.price)}</span>
      </div>
      <div style="display:flex; justify-content:space-between;">
        <span class="text-secondary">Support Kuat</span>
        <span class="font-mono" style="color:var(--success)">Rp ${formatIDR(technicals.support)}</span>
      </div>
    `;
    
    // Narrative
    document.getElementById('ai-analysis-text').innerHTML = generateAnalysisNarrative(stock, technicals);
  }
  
  // Fundamentals
  document.getElementById('fundamental-data').innerHTML = `
    <div class="fund-item"><div class="fund-label">PER</div><div class="fund-val">${stock.fundamentals.per}x</div></div>
    <div class="fund-item"><div class="fund-label">PBV</div><div class="fund-val">${stock.fundamentals.pbv}x</div></div>
    <div class="fund-item"><div class="fund-label">ROE</div><div class="fund-val">${stock.fundamentals.roe}%</div></div>
    <div class="fund-item"><div class="fund-label">DER</div><div class="fund-val">${stock.fundamentals.der}x</div></div>
  `;
  
  // Chart
  renderPriceChart('price-chart', stock.history, isPositive);
};


// --- Event Listeners ---

const setupEventListeners = () => {
  // Sidebar Nav
  els.navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      loadPage(item.dataset.page);
      
      // Close mobile menu if open
      document.getElementById('sidebar')?.classList.remove('open');
    });
  });
  
  // Mobile Menu Toggle
  document.getElementById('mobile-menu-toggle')?.addEventListener('click', () => {
    document.getElementById('sidebar')?.classList.toggle('open');
  });
  
  // Dashboard Tabs
  els.moversTabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      els.moversTabs.forEach(t => t.classList.remove('active'));
      e.target.classList.add('active');
      const data = getTopMovers(e.target.dataset.tab);
      renderMoversList(data, 'movers-list');
    });
  });
  
  // Screener Apply
  if (els.screenerFilters.applyBtn) {
    els.screenerFilters.applyBtn.addEventListener('click', applyFilters);
  }
  
  // Analysis Search & Chips
  if (els.btnAnalyze && els.analysisInput) {
    els.btnAnalyze.addEventListener('click', () => {
      if (els.analysisInput.value) {
        runAnalysis(els.analysisInput.value);
      }
    });
    
    els.analysisInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' && els.analysisInput.value) {
        runAnalysis(els.analysisInput.value);
      }
    });
  }
  
  els.quickPicks.forEach(chip => {
    chip.addEventListener('click', (e) => {
      runAnalysis(e.target.dataset.symbol);
    });
  });
  
  // Global Search
  if (els.searchInput && els.searchResults) {
    let debounceTimer;
    els.searchInput.addEventListener('input', (e) => {
      clearTimeout(debounceTimer);
      const query = e.target.value.trim();
      
      if (query.length < 2) {
        els.searchResults.classList.add('hidden');
        return;
      }
      
      debounceTimer = setTimeout(() => {
        const results = searchStocks(query);
        if (results.length > 0) {
          let html = '';
          results.forEach(res => {
            html += `<div class="search-result-item" data-symbol="${res.symbol}">
              <span class="sr-symbol">${res.symbol}</span>
              <span class="sr-name">${res.name}</span>
            </div>`;
          });
          els.searchResults.innerHTML = html;
          els.searchResults.classList.remove('hidden');
        } else {
          els.searchResults.innerHTML = `<div style="padding: 15px; text-align: center; color: var(--text-muted)">Tidak ditemukan</div>`;
          els.searchResults.classList.remove('hidden');
        }
      }, 300);
    });
    
    // Handle Search Click
    els.searchResults.addEventListener('click', (e) => {
      const item = e.target.closest('.search-result-item');
      if (item) {
        const symbol = item.dataset.symbol;
        els.searchInput.value = '';
        els.searchResults.classList.add('hidden');
        
        // Go to analysis
        loadPage('analysis');
        runAnalysis(symbol);
      }
    });
    
    // Close search on click outside
    document.addEventListener('click', (e) => {
      if (!e.target.closest('#search-container')) {
        els.searchResults.classList.add('hidden');
      }
    });
  }
  
  // Dynamic table buttons delegation
  document.addEventListener('click', (e) => {
    // Analyze from table
    const analyzeBtn = e.target.closest('.btn-analyze-table');
    if (analyzeBtn) {
      loadPage('analysis');
      runAnalysis(analyzeBtn.dataset.symbol);
      return;
    }
    
    // Add to Watchlist
    const addWlBtn = e.target.closest('.btn-add-wl-table');
    if (addWlBtn) {
      const symbol = addWlBtn.dataset.symbol;
      if (!state.watchlist.includes(symbol)) {
        state.watchlist.push(symbol);
        localStorage.setItem('stockpulse_watchlist', JSON.stringify(state.watchlist));
        showToast(`${symbol} ditambahkan ke Watchlist`);
      } else {
        showToast(`${symbol} sudah ada di Watchlist`, 'error');
      }
      return;
    }
    
    // Remove from Watchlist
    const rmWlBtn = e.target.closest('.btn-remove-wl');
    if (rmWlBtn) {
      const symbol = rmWlBtn.dataset.symbol;
      state.watchlist = state.watchlist.filter(s => s !== symbol);
      localStorage.setItem('stockpulse_watchlist', JSON.stringify(state.watchlist));
      showToast(`${symbol} dihapus dari Watchlist`);
      loadWatchlist();
      return;
    }
  });
  
  // Add Watchlist Modal (Simple implementation via prompt for now if button clicked)
  document.getElementById('btn-add-watchlist')?.addEventListener('click', () => {
    const symbol = prompt('Masukkan kode saham (contoh: BBCA):');
    if (symbol) {
      const symUpper = symbol.toUpperCase();
      if (marketData[symUpper]) {
        if (!state.watchlist.includes(symUpper)) {
          state.watchlist.push(symUpper);
          localStorage.setItem('stockpulse_watchlist', JSON.stringify(state.watchlist));
          showToast(`${symUpper} ditambahkan ke Watchlist`);
          loadWatchlist();
        } else {
          showToast(`Saham sudah ada di Watchlist`, 'error');
        }
      } else {
        showToast(`Saham ${symUpper} tidak ditemukan`, 'error');
      }
    }
  });
  
  // Chat Assistant
  if (els.chatBtn && els.chatWindow) {
    els.chatBtn.addEventListener('click', () => {
      els.chatWindow.classList.toggle('open');
    });
    
    els.chatClose?.addEventListener('click', () => {
      els.chatWindow.classList.remove('open');
    });
    
    const sendChatMessage = async () => {
      if (!els.chatInput.value.trim()) return;
      
      const msg = els.chatInput.value.trim();
      els.chatInput.value = '';
      
      // Append user msg
      const userDiv = document.createElement('div');
      userDiv.className = 'chat-msg user';
      userDiv.textContent = msg;
      els.chatMessages.appendChild(userDiv);
      els.chatMessages.scrollTop = els.chatMessages.scrollHeight;
      
      // Show loading
      const loadDiv = document.createElement('div');
      loadDiv.className = 'chat-msg bot';
      loadDiv.innerHTML = '<i class="fas fa-ellipsis-h fa-fade"></i> AI sedang berpikir...';
      els.chatMessages.appendChild(loadDiv);
      els.chatMessages.scrollTop = els.chatMessages.scrollHeight;
      
      // Get AI response
      const response = await chatWithAI(msg);
      
      // Replace loading with response
      els.chatMessages.removeChild(loadDiv);
      const botDiv = document.createElement('div');
      botDiv.className = 'chat-msg bot';
      // simple line break formatting
      botDiv.innerHTML = response.replace(/\n/g, '<br>');
      els.chatMessages.appendChild(botDiv);
      els.chatMessages.scrollTop = els.chatMessages.scrollHeight;
    };
    
    els.chatSend?.addEventListener('click', sendChatMessage);
    els.chatInput?.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') sendChatMessage();
    });
  }
};

// --- Utils ---
const setupClock = () => {
  if (!els.topbarClock || !els.topbarDate) return;
  
  const updateTime = () => {
    const now = new Date();
    els.topbarClock.textContent = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    els.topbarDate.textContent = now.toLocaleDateString('id-ID', options);
    
    // Update Market Status (Simulated hours 09:00 - 16:00)
    const hour = now.getHours();
    const day = now.getDay();
    const isOpen = (day >= 1 && day <= 5) && (hour >= 9 && hour < 16);
    
    if (els.marketStatus) {
      if (isOpen) {
        els.marketStatus.classList.add('open');
        els.marketStatus.querySelector('span').textContent = 'Pasar Buka';
      } else {
        els.marketStatus.classList.remove('open');
        els.marketStatus.querySelector('span').textContent = 'Pasar Tutup';
      }
    }
  };
  
  updateTime();
  setInterval(updateTime, 1000);
};

// Boot
document.addEventListener('DOMContentLoaded', initApp);
