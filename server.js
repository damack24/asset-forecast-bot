const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const app = express();
const { calculateReturns, generateAdvice } = require('./investmentInsight');

// Middleware
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

// Root form page
app.get('/', (req, res) => {
  res.render('index');
});

// Handle form submission
app.post('/forecast', (req, res) => {
  const { assetName: asset, currentPrice: price, years } = req.body;

  if (!asset || !price) {
    return res.status(400).send('Asset and price are required');
  }

  const parsedPrice = parseFloat(price);
  const parsedYears = parseInt(years) || 1;

  let baseGrowth = 1.2;
  const assetName = asset.toLowerCase();

  if (assetName.includes('eth')) baseGrowth = 1.5;
  else if (assetName.includes('btc')) baseGrowth = 1.4;
  else if (assetName.includes('sol')) baseGrowth = 1.3;
  else baseGrowth = 1.1 + (parsedPrice % 0.1);

  const predictedValue = parsedPrice * Math.pow(baseGrowth, parsedYears);

  let confidence = 'Low';
  if (parsedPrice >= 1) confidence = 'Medium';
  if (parsedPrice >= 10) confidence = 'High';

  const forecast = {
    asset,
    price: parsedPrice,
    predictedValue,
    years: parsedYears,
    confidence
  };

  // Simulate past low/high prices
  const low = parsedPrice * 0.6;
  const high = parsedPrice * 1.8;
  const pastPrice = parsedPrice / Math.pow(baseGrowth, parsedYears);

  const returnIfInvested = calculateReturns(pastPrice, parsedPrice);
  const advice = generateAdvice(low, high);

  res.render('dashboard', {
    forecast,
    returnIfInvested,
    advice
  });
});

// Start server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
