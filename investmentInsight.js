// investmentInsights.js

function calculateReturns(pastPrice, currentPrice, investedAmount = 100) {
  const returnRatio = currentPrice / pastPrice;
  const result = investedAmount * returnRatio;
  return result.toFixed(2);
}

function generateAdvice(low, high) {
  const volatility = high - low;
  const lowVolThreshold = 0.2 * low;
  const highVolThreshold = 0.5 * low;

  if (volatility < lowVolThreshold) {
    return "✅ Stable investment: Low volatility with good long-term potential.";
  } else if (volatility > highVolThreshold) {
    return "⚠️ High-risk investment: Significant volatility. Be cautious.";
  } else {
    return "🟡 Balanced: Moderate volatility, do your own research.";
  }
}

module.exports = { calculateReturns, generateAdvice };
