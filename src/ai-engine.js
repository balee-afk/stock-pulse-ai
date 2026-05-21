// AI Engine & Technical Analysis Logic

/**
 * Calculate Technical Indicators based on price history
 * Note: These are simplified calculations for demonstration purposes
 */
export const calculateTechnicals = (historyArray) => {
  if (!historyArray || historyArray.length < 14) return null;
  
  const currentPrice = historyArray[historyArray.length - 1];
  
  // Simple Moving Averages
  const ma5 = historyArray.slice(-5).reduce((a, b) => a + b, 0) / 5;
  const ma20 = historyArray.slice(-20).reduce((a, b) => a + b, 0) / 20;
  
  // RSI (Relative Strength Index) - 14 periods sim
  let gains = 0; let losses = 0;
  for (let i = historyArray.length - 14; i < historyArray.length; i++) {
    const diff = historyArray[i] - historyArray[i-1];
    if (diff >= 0) gains += diff;
    else losses -= diff;
  }
  const avgGain = gains / 14;
  const avgLoss = (losses === 0) ? 0.001 : losses / 14;
  const rs = avgGain / avgLoss;
  const rsi = 100 - (100 / (1 + rs));
  
  // MACD Sim
  const macdVal = (ma5 - ma20) / currentPrice * 100; // Simplified
  
  // Support & Resistance (Local min/max)
  const sorted = [...historyArray].sort((a,b) => a - b);
  const support = sorted[Math.floor(sorted.length * 0.1)]; // 10th percentile
  const resistance = sorted[Math.floor(sorted.length * 0.9)]; // 90th percentile
  
  return {
    rsi: Math.round(rsi),
    ma5: Math.round(ma5),
    ma20: Math.round(ma20),
    macd: macdVal.toFixed(2),
    trend: ma5 > ma20 ? 'Bullish' : 'Bearish',
    support,
    resistance
  };
};

/**
 * Generate AI Narrative based on stock data
 */
export const generateAnalysisNarrative = (stock, technicals) => {
  const { symbol, name, fundamentals, signal } = stock;
  
  let narrative = `<p><strong>StockPulse AI Analysis:</strong> ${name} (${symbol}) saat ini menunjukkan sinyal <strong>${signal.replace('_', ' ').toUpperCase()}</strong>.</p>`;
  
  // Technical view
  narrative += `<p>Secara teknikal, pergerakan harga berada dalam tren ${technicals.trend.toLowerCase()}. `;
  if (technicals.rsi > 70) narrative += `Indikator RSI di level ${technicals.rsi} menunjukkan kondisi <em>overbought</em> (jenuh beli), rawan koreksi jangka pendek. `;
  else if (technicals.rsi < 30) narrative += `Indikator RSI di level ${technicals.rsi} menunjukkan kondisi <em>oversold</em> (jenuh jual), ada potensi teknikal rebound. `;
  else narrative += `Indikator RSI netral di level ${technicals.rsi}. `;
  
  narrative += `Garis MA-5 (${technicals.ma5}) ${technicals.ma5 > technicals.ma20 ? 'berada di atas' : 'berada di bawah'} MA-20 (${technicals.ma20}), mengonfirmasi momentum pergerakan.</p>`;
  
  // Fundamental view
  narrative += `<p>Secara fundamental, valuasi berada di PER ${fundamentals.per}x dan PBV ${fundamentals.pbv}x. `;
  if (fundamentals.per < 15 && fundamentals.roe > 15) {
    narrative += `Valuasi tergolong sangat menarik (undervalued) dengan profitabilitas yang kuat (ROE ${fundamentals.roe}%). `;
  } else if (fundamentals.per > 25) {
    narrative += `Valuasi tergolong cukup mahal (premium) dibandingkan rata-rata industrinya. `;
  }
  
  if (fundamentals.der > 1.5) {
    narrative += `Perlu diwaspadai tingkat hutang yang cukup tinggi (DER ${fundamentals.der}x).`;
  } else {
    narrative += `Tingkat hutang (DER ${fundamentals.der}x) masih dalam batas wajar dan aman.`;
  }
  narrative += `</p>`;
  
  return narrative;
};

/**
 * Chat Assistant Logic
 * Uses mock responses for safety if API key is not provided.
 * In a real app, you would hit the Gemini API here.
 */
export const chatWithAI = async (message) => {
  // Artificial delay to simulate network
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  const msgLower = message.toLowerCase();
  
  if (msgLower.includes('bbca')) {
    return "BBCA (Bank Central Asia) adalah saham bluechip terbesar di IHSG. Saat ini trennya sangat stabil. Secara fundamental, meskipun valuasinya premium (PBV tinggi), BBCA menawarkan ROE yang sangat solid dan manajemen risiko yang sangat baik. Cocok untuk investasi jangka panjang.";
  }
  
  if (msgLower.includes('rekomendasi') || msgLower.includes('beli apa')) {
    return "Berdasarkan algoritma StockPulse AI hari ini, beberapa saham yang masuk radar 'Strong Buy' dari segi teknikal dan fundamental adalah: \n1. BBRI (Oversold, fundamental kuat)\n2. TLKM (Valuasi menarik, dividen tinggi)\n3. ASII (Rebound teknikal)\n\n*Disclaimer: Ini bukan saran finansial pasti, selalu lakukan riset pribadi (DYOR).*";
  }
  
  if (msgLower.includes('ihsg')) {
    return "IHSG saat ini sedang mencoba menembus level resistance kuat di 7300. Sentimen pendorong utama adalah ekspektasi penurunan suku bunga BI dan aliran dana asing (foreign inflow) yang mulai masuk ke sektor perbankan besar.";
  }
  
  if (msgLower.includes('cara kerja') || msgLower.includes('analisa')) {
    return "StockPulse AI menganalisa ribuan titik data secara real-time. Saya menggabungkan indikator teknikal (seperti MA, RSI, MACD, Bollinger Bands) dengan metrik fundamental (PER, PBV, ROE) untuk memberikan skor probabilitas pergerakan arah harga saham. Ada yang bisa saya bantu analisa hari ini?";
  }
  
  return `Menarik! Sebagai asisten AI StockPulse, saya melihat data terkait hal tersebut. Untuk analisis lebih spesifik, coba sebutkan kode saham (misal: BBRI, GOTO) atau tanyakan tentang sektor tertentu.`;
};
