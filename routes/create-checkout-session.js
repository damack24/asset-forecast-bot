// routes/create-checkout-session.js
const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const router = express.Router();

router.post('/create-checkout-session', async (req, res) => {
  const { walletAddress } = req.body; // Sent from frontend

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card', 'usdc', 'crypto'], // Add crypto if enabled
      line_items: [
        {
          price: process.env.STRIPE_PRICE_ID, // Subscription or product ID from Stripe
          quantity: 1,
        },
      ],
      mode: 'payment', // or 'subscription'
      success_url: `${process.env.DOMAIN}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.DOMAIN}/cancel`,
      metadata: {
        wallet_address: walletAddress.toLowerCase(), // This will reach the webhook
      },
    });

    res.json({ url: session.url });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
