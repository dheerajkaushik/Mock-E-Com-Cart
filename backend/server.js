const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./db'); // Import the mock database functions

const app = express();
const PORT = 5000;

// Middleware
app.use(cors()); // Allows frontend running on different port (like 3000) to connect
app.use(bodyParser.json());

// --- API Endpoints ---

// GET /api/products: 5-10 mock items
app.get('/api/products', (req, res) => {
    console.log('GET /api/products requested');
    res.json(db.getProducts());
});

// GET /api/cart: Get cart contents + total
app.get('/api/cart', (req, res) => {
    console.log('GET /api/cart requested');
    res.json(db.getCart());
});

// POST /api/cart: Add {productId, qtyDelta}. (We use qtyDelta = 1 for add-to-cart click)
app.post('/api/cart', (req, res) => {
    const { productId, qtyDelta } = req.body;
    
    if (!productId || typeof qtyDelta === 'undefined') {
        return res.status(400).json({ error: 'Missing productId or qtyDelta in request body.' });
    }

    try {
        const updatedCart = db.updateCart(productId, qtyDelta);
        res.status(200).json(updatedCart);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update cart.' });
    }
});

// DELETE /api/cart/:id: Remove item entirely
app.delete('/api/cart/:id', (req, res) => {
    const productId = req.params.id;
    
    try {
        const updatedCart = db.removeItemFromCart(productId);
        res.status(200).json(updatedCart);
    } catch (error) {
        res.status(500).json({ error: 'Failed to remove item.' });
    }
});

// POST /api/checkout: {name, email} -> mock receipt
app.post('/api/checkout', (req, res) => {
    const { name, email } = req.body;

    if (!name || !email) {
        return res.status(400).json({ error: 'Missing name or email for checkout.' });
    }

    try {
        const receipt = db.processCheckout({ name, email });
        res.status(201).json(receipt);
    } catch (error) {
        if (error.message === 'Cart is empty.') {
            return res.status(400).json({ error: error.message });
        }
        res.status(500).json({ error: 'Checkout failed.' });
    }
});

// Start the server
app.listen(PORT, () => {
    console.log(`Vibe Commerce Backend running on http://localhost:${PORT}`);
});