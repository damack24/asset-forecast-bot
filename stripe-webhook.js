const express = require('express');
const bodyParser = require('body-parser');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);  // Use your Stripe secret key here
const app = express();

app.use(bodyParser.raw({ type: 'application/json' }));

// Webhook route to listen for Stripe events
app.post('/stripe-webhook', async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    // Verify the webhook signature to ensure it's from Stripe
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the checkout.session.completed event
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const walletAddress = session.metadata.wallet_address.toLowerCase(); // Assuming you passed wallet address as metadata
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);  // Add 30 days to expiration

    // Update the payment record in your DB (assuming a MongoDB setup)
    await db.payments.updateOne(
      { wallet_address: walletAddress },
      { $set: { paid: true, expires_at: expiresAt, payment_date: new Date() } },
      { upsert: true }
    );

    console.log(`Payment successful for wallet: ${walletAddress}`);
  }

  // Return a 200 response to acknowledge the receipt of the event
  res.json({ received: true });
});

app.listen(3000, () => {
  console.log('Webhook server is listening on port 3000');
});
