// apiService.js - Centralized functions for interacting with the backend API
const API_URL = 'http://localhost:5000/api';

const fetcher = async (url, options = {}) => {
    try {
        const response = await fetch(url, options);
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `HTTP error! Status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error("API Fetch Error:", error.message);
        throw error;
    }
};

// GET /api/products
export const getProducts = () => {
    return fetcher(`${API_URL}/products`);
};

// GET /api/cart
export const getCart = () => {
    return fetcher(`${API_URL}/cart`);
};

// POST /api/cart
export const updateCartItem = (productId, qtyDelta) => {
    return fetcher(`${API_URL}/cart`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, qtyDelta })
    });
};

// DELETE /api/cart/:id
export const removeItemFromCart = (productId) => {
    return fetcher(`${API_URL}/cart/${productId}`, {
        method: 'DELETE',
    });
};

// POST /api/checkout
export const checkout = (name, email) => {
    return fetcher(`${API_URL}/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email })
    });
};