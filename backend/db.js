// This file simulates a persistent database (like MongoDB or SQLite) using JavaScript memory.

const MOCK_PRODUCTS = [
    { id: 'vibe001', name: 'Cosmic Mug', price: 19.99, image: 'mug.png' },
    { id: 'vibe002', name: 'Zen Hoodie', price: 69.50, image: 'hoodie.png' },
    { id: 'vibe003', name: 'LED Desk Mat', price: 45.00, image: 'mat.png' },
    { id: 'vibe004', name: 'Aura Candle', price: 22.00, image: 'candle.png' },
    { id: 'vibe005', name: 'Nebula Stickers', price: 9.99, image: 'stickers.png' },
];

let cartItems = []; // Array of { productId: string, qty: number }
let receiptIdCounter = 1000;

// Helper to get product details (simulates a DB lookup)
const getProductById = (productId) => MOCK_PRODUCTS.find(p => p.id === productId);

// Helper to calculate cart total
const calculateCartTotal = (items) => {
    return items.reduce((total, item) => {
        const product = getProductById(item.productId);
        if (product) {
            return total + (product.price * item.qty);
        }
        return total;
    }, 0);
};

// GET /api/products
const getProducts = () => MOCK_PRODUCTS;

// GET /api/cart
const getCart = () => {
    const detailedCart = cartItems.map(item => {
        const product = getProductById(item.productId);
        return {
            productId: item.productId,
            name: product ? product.name : 'Unknown Item',
            price: product ? product.price : 0,
            qty: item.qty,
            subtotal: product ? (product.price * item.qty) : 0,
        };
    }).filter(item => item.qty > 0);

    const total = calculateCartTotal(cartItems);

    return { items: detailedCart, total: total.toFixed(2) };
};

// POST /api/cart: Add/Update item
const updateCart = (productId, qtyDelta) => {
    const index = cartItems.findIndex(item => item.productId === productId);
    
    if (index > -1) {
        // Update existing item
        cartItems[index].qty += qtyDelta;
        // If qty drops to 0 or less, remove it
        if (cartItems[index].qty <= 0) {
            cartItems.splice(index, 1);
        }
    } else if (qtyDelta > 0) {
        // Add new item only if qtyDelta is positive
        cartItems.push({ productId, qty: qtyDelta });
    }
    
    return getCart(); // Return the updated cart
};

// DELETE /api/cart/:id
const removeItemFromCart = (productId) => {
    cartItems = cartItems.filter(item => item.productId !== productId);
    return getCart();
};

// POST /api/checkout
const processCheckout = (customerDetails) => {
    const cart = getCart();
    
    if (cart.items.length === 0) {
        throw new Error('Cart is empty.');
    }

    const receipt = {
        receiptId: `VIBE-${receiptIdCounter++}`,
        timestamp: new Date().toISOString(),
        customer: customerDetails,
        items: cart.items,
        total: cart.total,
        status: 'Processed (Mock)'
    };
    
    // Clear the cart after successful checkout
    cartItems = [];

    return receipt;
};

module.exports = {
    getProducts,
    getCart,
    updateCart,
    removeItemFromCart,
    processCheckout
};