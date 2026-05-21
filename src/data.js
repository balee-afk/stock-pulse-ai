// Simulated Data for IDX Stocks to ensure reliability without API limits
// In a real production app with backend, this would fetch from Yahoo Finance or IDX APIs

const STOCKS = [
  { symbol: 'BBCA', name: 'Bank Central Asia Tbk', sector: 'finance', mcap: 'large' },
  { symbol: 'BBRI', name: 'Bank Rakyat Indonesia Tbk', sector: 'finance', mcap: 'large' },
  { symbol: 'BMRI', name: 'Bank Mandiri (Persero) Tbk', sector: 'finance', mcap: 'large' },
  { symbol: 'TLKM', name: 'Telkom Indonesia (Persero) Tbk', sector: 'infrastructure', mcap: 'large' },
  { symbol: 'ASII', name: 'Astra International Tbk', sector: 'manufacture', mcap: 'large' },
  { symbol: 'GOTO', name: 'GoTo Gojek Tokopedia Tbk', sector: 'technology', mcap: 'large' },
  { symbol: 'UNVR', name: 'Unilever Indonesia Tbk', sector: 'consumer', mcap: 'large' },
  { symbol: 'BBNI', name: 'Bank Negara Indonesia Tbk', sector: 'finance', mcap: 'large' },
  { symbol: 'BRIS', name: 'Bank Syariah Indonesia Tbk', sector: 'finance', mcap: 'large' },
  { symbol: 'ICBP', name: 'Indofood CBP Sukses Makmur Tbk', sector: 'consumer', mcap: 'large' },
  { symbol: 'ADRO', name: 'Adaro Energy Indonesia Tbk', sector: 'mining', mcap: 'large' },
  { symbol: 'PTBA', name: 'Bukit Asam Tbk', sector: 'mining', mcap: 'mid' },
  { symbol: 'PGAS', name: 'Perusahaan Gas Negara Tbk', sector: 'infrastructure', mcap: 'mid' },
  { symbol: 'KLBF', name: 'Kalbe Farma Tbk', sector: 'consumer', mcap: 'mid' },
  { symbol: 'CPIN', name: 'Charoen Pokphand Indonesia Tbk', sector: 'agriculture', mcap: 'mid' },
  { symbol: 'INDF', name: 'Indofood Sukses Makmur Tbk', sector: 'consumer', mcap: 'mid' },
  { symbol: 'MDKA', name: 'Merdeka Copper Gold Tbk', sector: 'mining', mcap: 'mid' },
  { symbol: 'UNTR', name: 'United Tractors Tbk', sector: 'trade', mcap: 'large' },
  { symbol: 'SMGR', name: 'Semen Indonesia Tbk', sector: 'manufacture', mcap: 'mid' },
  { symbol: 'INTP', name: 'Indocement Tunggal Prakarsa Tbk', sector: 'manufacture', mcap: 'mid' },
  { symbol: 'CTRA', name: 'Ciputra Development Tbk', sector: 'property', mcap: 'mid' },
  { symbol: 'BSDE', name: 'Bumi Serpong Damai Tbk', sector: 'property', mcap: 'mid' },
  { symbol: 'PWON', name: 'Pakuwon Jati Tbk', sector: 'property', mcap: 'mid' },
  { symbol: 'ARTO', name: 'Bank Jago Tbk', sector: 'finance', mcap: 'mid' },
  { symbol: 'BUKA', name: 'Bukalapak.com Tbk', sector: 'technology', mcap: 'mid' },
  { symbol: 'SIDO', name: 'Industri Jamu dan Farmasi Sido Muncul Tbk', sector: 'consumer', mcap: 'mid' },
  { symbol: 'WIKA', name: 'Wijaya Karya Tbk', sector: 'infrastructure', mcap: 'small' },
  { symbol: 'PTPP', name: 'PP Tbk', sector: 'infrastructure', mcap: 'small' },
  { symbol: 'Waskita', name: 'Waskita Karya Tbk', sector: 'infrastructure', mcap: 'small' },
  { symbol: 'KRAS', name: 'Krakatau Steel Tbk', sector: 'manufacture', mcap: 'small' }
];

// Helper to format currency
export const formatIDR = (value) => {
  return new Intl.NumberFormat('id-ID').format(value);
};

// Generate chart data array ending at current price
const generateChartData = (currentPrice, days) => {
  let data = [];
  let price = currentPrice;
  for (let i = 0; i < days; i++) {
    data.unshift(price);
    const vol = 0.02;
    price = Math.round(price / (1 + ((Math.random() * vol * 2) - vol)));
  }
  return data;
};

// Generate realistic simulated price data
const generateMarketData = () => {
  const data = {};
  STOCKS.forEach(stock => {
    let basePrice = 1000;
    if (stock.symbol === 'BBCA') basePrice = 9800;
    if (stock.symbol === 'BBRI') basePrice = 4800;
    if (stock.symbol === 'TLKM') basePrice = 3000;
    if (stock.symbol === 'GOTO') basePrice = 65;
    if (stock.symbol === 'ASII') basePrice = 5200;
    if (stock.symbol === 'BMRI') basePrice = 6100;
    
    const vol = 0.03;
    const changePct = (Math.random() * vol * 2) - vol;
    const price = Math.round(basePrice * (1 + changePct));
    const change = price - basePrice;
    
    const per = (Math.random() * 20 + 5).toFixed(2);
    const pbv = (Math.random() * 3 + 0.5).toFixed(2);
    const roe = (Math.random() * 25 + 5).toFixed(2);
    const der = (Math.random() * 2 + 0.1).toFixed(2);
    
    const volume = Math.round(Math.random() * 500000000 + 10000000);
    
    let signal = 'hold';
    if (changePct > 0.015 && per < 15) signal = 'strong_buy';
    else if (changePct > 0) signal = 'buy';
    else if (changePct < -0.015) signal = 'sell';
    
    data[stock.symbol] = {
      ...stock,
      basePrice,
      price,
      change,
      changePct: changePct * 100,
      volume,
      fundamentals: { per, pbv, roe, der },
      signal,
      history: generateChartData(price, 30)
    };
  });
  return data;
};

// Global State
export let marketData = generateMarketData(); // Start with fallback

// Flag to track if live data is loaded
let isLiveData = false;

// Function to fetch live Yahoo Finance data via Vite Proxy
export const fetchLiveYahooData = async () => {
  try {
    const symbols = STOCKS.map(s => s.symbol + '.JK').join(',');
    // Fetch live quotes via local proxy
    const res = await fetch(`/api/yahoo/v7/finance/quote?symbols=${symbols}`);
    if (!res.ok) throw new Error('API Error');
    const json = await res.json();
    const results = json.quoteResponse.result;
    
    if (results && results.length > 0) {
      isLiveData = true;
      results.forEach(q => {
        const symbol = q.symbol.replace('.JK', '');
        const baseStock = STOCKS.find(s => s.symbol === symbol);
        
        if (baseStock && marketData[symbol]) {
          const price = q.regularMarketPrice;
          const change = q.regularMarketChange;
          const changePct = q.regularMarketChangePercent;
          const volume = q.regularMarketVolume;
          const basePrice = q.regularMarketPreviousClose;
          
          let signal = 'hold';
          if (changePct > 1.5) signal = 'strong_buy';
          else if (changePct > 0) signal = 'buy';
          else if (changePct < -1.5) signal = 'sell';
          
          marketData[symbol] = {
            ...marketData[symbol],
            price,
            change,
            changePct,
            volume,
            basePrice,
            signal
          };
          
          // Append live price to history if it changed
          const history = marketData[symbol].history;
          if (history[history.length - 1] !== price) {
            history.push(price);
            if(history.length > 30) history.shift();
          }
        }
      });
    }
  } catch (err) {
    console.error("Gagal mengambil live data (fallback ke simulasi):", err);
  }
};

export const getIndexData = () => {
  // Aggregate live market cap weight for IHSG proxy if live
  let ihsgVal = 0, ihsgChange = 0;
  let lqVal = 0, lqChange = 0;
  
  if (isLiveData) {
    // Quick estimation based on our 30 stocks
    const stocks = Object.values(marketData);
    const avgChange = stocks.reduce((sum, s) => sum + s.changePct, 0) / stocks.length;
    return {
      IHSG: { value: 7350 * (1 + avgChange/100), change: avgChange },
      LQ45: { value: 980 * (1 + avgChange/100), change: avgChange * 1.1 },
      JII: { value: 520 * (1 + avgChange/100), change: avgChange * 0.9 },
      Volume: { value: stocks.reduce((sum, s) => sum + s.volume, 0) / 1000000000, change: 0 }
    };
  }
  
  // Fallback simulation calculation
  let ihsgBase = 7200;
  let ihsgValue = ihsgBase;
  let lq45Base = 980;
  let lq45Value = lq45Base;
  
  // Create dynamic movement
  const rIHSG = (Math.random() * 0.01) - 0.005; // -0.5% to +0.5% today
  const rLQ45 = rIHSG * 1.2; 
  
  return {
    IHSG: { value: ihsgBase * (1 + rIHSG), change: rIHSG * 100 },
    LQ45: { value: lq45Base * (1 + rLQ45), change: rLQ45 * 100 },
    JII: { value: 520.30 * (1 + ((Math.random()*0.01)-0.005)), change: (Math.random()*1 - 0.5) },
    Volume: { value: 12.5 + Math.random()*2, change: 0 }
  };
};

export const getTopMovers = (type = 'gainers') => {
  const stocksList = Object.values(marketData);
  if (type === 'gainers') {
    return stocksList.sort((a, b) => b.changePct - a.changePct).slice(0, 5);
  } else if (type === 'losers') {
    return stocksList.sort((a, b) => a.changePct - b.changePct).slice(0, 5);
  } else {
    return stocksList.sort((a, b) => b.volume - a.volume).slice(0, 5);
  }
};

export const searchStocks = (query) => {
  if (!query) return [];
  query = query.toLowerCase();
  return Object.values(marketData)
    .filter(s => s.symbol.toLowerCase().includes(query) || s.name.toLowerCase().includes(query))
    .slice(0, 5);
};

export const getStockDetail = (symbol) => {
  return marketData[symbol.toUpperCase()] || null;
};

// Realtime Engine: Fetch live data every 10 seconds
export const startRealtimeEngine = (onTick) => {
  // Initial fetch
  fetchLiveYahooData().then(() => {
    if (typeof onTick === 'function') onTick();
  });
  
  setInterval(async () => {
    await fetchLiveYahooData();
    
    // If API fails and we are not live, fallback to ticking simulation
    if (!isLiveData) {
      Object.values(marketData).forEach(stock => {
        const tick = (Math.random() * 0.01) - 0.005;
        const newPrice = Math.round(stock.price * (1 + tick));
        stock.price = newPrice;
        stock.change = newPrice - stock.basePrice;
        stock.changePct = (stock.change / stock.basePrice) * 100;
        stock.volume += Math.round(Math.random() * 50000);
        
        if (tick > 0.002) stock.signal = 'buy';
        if (tick < -0.002) stock.signal = 'sell';
        if (stock.changePct > 2) stock.signal = 'strong_buy';
        
        stock.history[stock.history.length - 1] = newPrice;
      });
    }
    
    // Trigger UI re-render
    if (typeof onTick === 'function') onTick();
  }, 10000); // Poll Yahoo API every 10 seconds
};

// Fetch Live News via RSS to JSON
let cachedNews = null;
export const fetchNews = async () => {
  if (cachedNews) return cachedNews;
  
  try {
    const rssUrl = 'https://www.cnbcindonesia.com/market/rss';
    const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`;
    
    const res = await fetch(apiUrl);
    const data = await res.json();
    
    if (data.status === 'ok') {
      cachedNews = data.items.map(item => {
        // Sentiment analysis basic logic
        const titleL = item.title.toLowerCase();
        let sentiment = 'neutral';
        if (titleL.includes('naik') || titleL.includes('cuan') || titleL.includes('positif') || titleL.includes('rekor')) sentiment = 'bullish';
        if (titleL.includes('turun') || titleL.includes('anjlok') || titleL.includes('merah') || titleL.includes('koreksi')) sentiment = 'bearish';
        
        return {
          title: item.title,
          source: 'CNBC Indonesia',
          time: item.pubDate,
          sentiment: sentiment,
          img: item.thumbnail || "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&q=80&w=500"
        };
      });
      return cachedNews;
    }
  } catch (err) {
    console.error("News fetch error", err);
  }
  
  // Fallback
  return [
    { title: "Koneksi ke portal berita terputus", source: "System", time: "Baru saja", sentiment: "neutral", img: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&q=80&w=500" }
  ];
};
