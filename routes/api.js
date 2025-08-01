const express = require('express');
const router = express.Router();
const axios = require('axios');

router.get('/price/:slug', async (req, res) => {
  const { slug } = req.params;

  try {
    const response = await axios.get(`https://api.opensea.io/api/v2/collections/${slug}/stats`, {
      headers: {
        'x-api-key': process.env.OPENSEA_API_KEY,
      },
    });

    const floorPrice = response.data?.total?.floor_price;

    res.json({ floorPrice });
  } catch (error) {
    console.error('Error fetching OpenSea floor price:', error.message);
    res.status(500).json({ error: 'Failed to fetch floor price' });
  }
});

module.exports = router;
