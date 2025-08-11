require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');
const bodyParser = require('body-parser');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { calculateReturns, generateAdvice } = require('./investmentInsight');

const app = express();

// Ensure premiumUsers.json exists
if (!fs.existsSync("premiumUsers.json")) {
  fs.writeFileSync("premiumUsers.json", JSON.stringify([], null, 2));
}

// Mock DB wrapper for simplicity
const db = {
  payments: {
    findOne: async (query) => {
      const users = JSON.parse(fs.readFileSync("premiumUsers.json", "utf8"));
      return users.find(u => u.wallet_address === query.wallet_address);
    }
  }
};

// Static files and view engine
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');

// -------- STRIPE WEBHOOK ROUTE (must be before bodyParser.json) --------
app.post("/stripe-webhook", express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const wallet = session.metadata.wallet_address.toLowerCase();

    // Set expiration 30 days from now
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    let users = JSON.parse(fs.readFileSync("premiumUsers.json", "utf8"));
    const existing = users.find(u => u.wallet_address === wallet);

    if (existing) {
      existing.expires_at = expiresAt;
    } else {
      users.push({ wallet_address: wallet, expires_at: expiresAt });
    }

    fs.writeFileSync("premiumUsers.json", JSON.stringify(users, null, 2));
    console.log(`Premium access granted for wallet: ${wallet} until ${expiresAt}`);
  }

  res.json({ received: true });
});

// Body parser must come AFTER the webhook route
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

// -------- ROUTES --------

// Home page
app.get('/', (req, res) => {
  res.render('index');
});

// Handle forecast submission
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

// Check payment status
app.get("/check-payment", async (req, res) => {
  const wallet = req.query.wallet?.toLowerCase();
  if (!wallet) return res.json({ paid: false });

  const record = await db.payments.findOne({ wallet_address: wallet });
  if (record && new Date() < new Date(record.expires_at)) {
    return res.json({ paid: true, expiresAt: record.expires_at });
  }
  return res.json({ paid: false });
});

// Secure eBook download
app.get("/download-ebook", async (req, res) => {
  const wallet = req.query.wallet?.toLowerCase();
  if (!wallet) return res.status(400).send("Wallet address required");

  const record = await db.payments.findOne({ wallet_address: wallet });
  if (record && new Date() < new Date(record.expires_at)) {
    res.download(path.join(__dirname, "The Gold Rush 2025.pdf"));
  } else {
    res.status(403).send("You must have premium access to download this eBook.");
  }
});

// Start server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
