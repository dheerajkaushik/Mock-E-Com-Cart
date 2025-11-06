import React, { useState, useEffect, useMemo, useCallback } from 'react';
import * as api from './apiService'; // Import the dedicated API service

// Context-like component for UI consistency
const Card = ({ children, className = '' }) => (
    <div className={`bg-white p-6 shadow-xl rounded-xl transition-all ${className}`}>
        {children}
    </div>
);

// --- Core Application Component ---
const App = () => {
    // App State
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState({ items: [], total: '0.00' });
    const [view, setView] = useState('products'); // 'products', 'cart', 'checkout'
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [receipt, setReceipt] = useState(null); // Used for the receipt modal

    // --- Data Fetching ---

    // 1. Fetch Products (GET /api/products)
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const productList = await api.getProducts(); 
                setProducts(productList);
            } catch (e) {
                // Check for a specific error message if the API call fails
                setError("Failed to load products. Ensure the Node backend server is running on http://localhost:5000.");
            }
        };
        fetchProducts();
    }, []);

    // 2. Fetch Cart (GET /api/cart)
    const fetchCart = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const currentCart = await api.getCart(); 
            setCart(currentCart);
        } catch (e) {
            setError("Failed to sync cart data. Ensure the Node backend server is running on http://localhost:5000.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCart();
    }, [fetchCart]);


    // --- Core Cart Logic ---

    /**
     * Simulates POST /api/cart to add or update an item.
     * @param {string} productId 
     * @param {number} delta - +1 (Add) or -1 (Decrement/Remove)
     */
    const handleUpdateCart = async (productId, delta) => {
        setLoading(true);
        setError(null);
        try {
            const updatedCart = await api.updateCartItem(productId, delta); 
            setCart(updatedCart);
        } catch (e) {
            setError("Failed to update cart quantity.");
        } finally {
            setLoading(false);
        }
    };

    /**
     * Simulates DELETE /api/cart/:id
     * @param {string} productId 
     */
    const handleRemoveItem = async (productId) => {
        setLoading(true);
        setError(null);
        try {
            const updatedCart = await api.removeItemFromCart(productId); 
            setCart(updatedCart);
        } catch (e) {
            setError("Failed to remove item from cart.");
        } finally {
            setLoading(false);
        }
    };

    // --- Checkout Logic (Simulates POST /api/checkout) ---
    const handleCheckout = async (name, email) => {
        setLoading(true);
        setError(null);

        try {
            const receiptData = await api.checkout(name, email); 
            setReceipt(receiptData);
            setCart({ items: [], total: '0.00' }); // Clear local cart state
            setView('products'); // Return to product view

        } catch (e) {
            setError(e.message || "Checkout failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    // --- Rendering Logic ---

    const Header = () => (
        <header className="bg-indigo-600 text-white shadow-lg p-4 sticky top-0 z-10">
            <div className="max-w-7xl mx-auto flex justify-between items-center">
                <h1 className="text-3xl font-extrabold tracking-tight">Vibe Commerce</h1>
                <nav className="flex items-center space-x-4">
                    <button 
                        onClick={() => setView('products')} 
                        className={`px-3 py-1 rounded-full text-sm font-medium ${view === 'products' ? 'bg-indigo-800' : 'hover:bg-indigo-500'}`}
                    >
                        Products
                    </button>
                    <button 
                        onClick={() => setView('cart')} 
                        className={`px-3 py-1 rounded-full text-sm font-medium transition-all flex items-center ${view === 'cart' ? 'bg-indigo-800' : 'bg-indigo-500 hover:bg-indigo-400'}`}
                    >
                        <svg className="w-5 h-5 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M3 1a1 1 0 000 2h1.22l.305 1.258A4 4 0 007 9h10a1 1 0 00.82-1.574L17.18 5H6.53a2 2 0 01-.132-.012l.142-.008zM17 10H7l-.142-.578A2 2 0 005.53 4H4v10a2 2 0 002 2h8a2 2 0 002-2v-4zM7 17a1 1 0 110-2 1 1 0 010 2zm8 0a1 1 0 110-2 1 1 0 010 2z" clipRule="evenodd" fillRule="evenodd"></path>
                        </svg>
                        Cart ({cart.items.length})
                    </button>
                </nav>
            </div>
        </header>
    );

    const ProductGrid = () => (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 p-4">
            {products.map(product => (
                <Card key={product.id} className="flex flex-col">
                    <img 
                        // The backend mock DB uses generic image names (e.g., 'mug.png'). 
                        // Since we can't serve local images, we use placeholders.
                        src={`https://placehold.co/128x128/A78BFA/ffffff?text=${product.name.split(' ')[0]}`}
                        alt={product.name} 
                        className="w-full h-32 object-cover mb-4 rounded-lg bg-gray-100" 
                    />
                    <h3 className="text-xl font-semibold mb-1">{product.name}</h3>
                    <p className="text-gray-600 mb-4">${product.price.toFixed(2)}</p>
                    <button
                        onClick={() => handleUpdateCart(product.id, 1)}
                        disabled={loading}
                        className="mt-auto w-full bg-green-500 text-white py-2 rounded-lg hover:bg-green-600 transition-colors font-medium disabled:opacity-50"
                    >
                        {loading ? 'Adding...' : 'Add to Cart'}
                    </button>
                </Card>
            ))}
        </div>
    );

    const CartView = () => {
        const cartItems = cart.items;

        if (loading && cartItems.length === 0) {
            return <div className="p-8 text-center text-lg text-gray-500">Loading cart...</div>;
        }

        if (cartItems.length === 0) {
            return (
                <div className="p-8 text-center">
                    <p className="text-xl text-gray-600 mb-4">Your cart is empty.</p>
                    <button 
                        onClick={() => setView('products')} 
                        className="bg-indigo-500 text-white px-4 py-2 rounded-full hover:bg-indigo-600 transition-colors"
                    >
                        Start Shopping
                    </button>
                </div>
            );
        }

        return (
            <div className="p-4 max-w-4xl mx-auto">
                <Card>
                    <h2 className="text-2xl font-bold mb-6 border-b pb-2">Your Shopping Cart</h2>
                    <div className="space-y-4">
                        {cartItems.map(item => (
                            <div key={item.productId} className="flex items-center justify-between border-b last:border-b-0 py-2">
                                <div className="flex items-center">
                                    <img 
                                        src={`https://placehold.co/48x48/ccc/333?text=${item.name.split(' ')[0]}`}
                                        alt={item.name} 
                                        className="w-12 h-12 object-cover rounded-md mr-4 bg-gray-100"
                                    />
                                    <div>
                                        <p className="font-medium text-lg">{item.name}</p>
                                        <p className="text-sm text-gray-500">${item.price.toFixed(2)} each</p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-4">
                                    <div className="flex items-center border rounded-lg overflow-hidden">
                                        <button 
                                            onClick={() => handleUpdateCart(item.productId, -1)} 
                                            disabled={loading || item.qty <= 1}
                                            className="px-3 py-1 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 transition-colors"
                                        >
                                            -
                                        </button>
                                        <span className="px-3 py-1 font-medium">{item.qty}</span>
                                        <button 
                                            onClick={() => handleUpdateCart(item.productId, 1)} 
                                            disabled={loading}
                                            className="px-3 py-1 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 transition-colors"
                                        >
                                            +
                                        </button>
                                    </div>
                                    <p className="font-semibold w-20 text-right">${item.subtotal.toFixed(2)}</p>
                                    <button 
                                        onClick={() => handleRemoveItem(item.productId)}
                                        disabled={loading}
                                        className="text-red-500 hover:text-red-700 transition-colors"
                                    >
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-8 pt-4 border-t-2 border-dashed flex justify-between items-center">
                        <p className="text-2xl font-bold">Total:</p>
                        <p className="text-3xl font-extrabold text-indigo-600">${cart.total}</p>
                    </div>

                    <div className="mt-6 flex justify-end">
                        <button
                            onClick={() => setView('checkout')}
                            disabled={loading || cartItems.length === 0}
                            className="bg-indigo-600 text-white px-8 py-3 text-lg rounded-xl shadow-lg hover:bg-indigo-700 transition-all disabled:opacity-50"
                        >
                            Proceed to Checkout
                        </button>
                    </div>
                </Card>
            </div>
        );
    };

    const CheckoutForm = () => {
        const [name, setName] = useState('');
        const [email, setEmail] = useState('');

        const handleSubmit = (e) => {
            e.preventDefault();
            handleCheckout(name, email);
        };

        return (
            <div className="p-4 max-w-lg mx-auto">
                <Card>
                    <h2 className="text-2xl font-bold mb-6 border-b pb-2">Checkout Details</h2>
                    <p className="text-xl font-extrabold mb-4">Cart Total: <span className="text-indigo-600">${cart.total}</span></p>
                    
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-gray-700">Full Name</label>
                            <input
                                type="text"
                                id="name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3 focus:ring-indigo-500 focus:border-indigo-500"
                            />
                        </div>
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email Address</label>
                            <input
                                type="email"
                                id="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3 focus:ring-indigo-500 focus:border-indigo-500"
                            />
                        </div>
                        <div className="flex justify-between items-center pt-4">
                            <button
                                type="button"
                                onClick={() => setView('cart')}
                                className="text-gray-600 hover:text-gray-800 transition-colors"
                            >
                                &larr; Back to Cart
                            </button>
                            <button
                                type="submit"
                                disabled={loading || parseFloat(cart.total) <= 0}
                                className="bg-indigo-600 text-white px-6 py-3 text-lg rounded-xl shadow-lg hover:bg-indigo-700 transition-all disabled:opacity-50"
                            >
                                {loading ? 'Processing...' : `Pay $${cart.total} (Mock)`}
                            </button>
                        </div>
                    </form>
                </Card>
            </div>
        );
    };

    const ReceiptModal = ({ receiptData }) => (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center z-50 p-4">
            <Card className="max-w-xl w-full">
                <div className="text-center">
                    <svg className="w-16 h-16 text-green-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                    <h2 className="text-3xl font-bold text-green-600 mb-2">Order Confirmed!</h2>
                    <p className="text-gray-600 mb-6">Your mock order has been successfully processed.</p>
                </div>

                <div className="border-t border-b py-4 mb-4 space-y-2 text-sm">
                    <div className="flex justify-between">
                        <span className="font-medium">Receipt ID:</span>
                        <span className="font-mono text-gray-600 truncate">{receiptData.receiptId}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="font-medium">Customer:</span>
                        <span>{receiptData.customer.name} ({receiptData.customer.email})</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="font-medium">Date:</span>
                        <span>{new Date(receiptData.timestamp).toLocaleString()}</span>
                    </div>
                </div>

                <h3 className="text-lg font-semibold mb-2">Items Purchased:</h3>
                <ul className="space-y-1 text-sm max-h-40 overflow-y-auto mb-4">
                    {receiptData.items.map((item, index) => (
                        <li key={index} className="flex justify-between border-b last:border-b-0 pb-1">
                            <span>{item.name} x {item.qty}</span>
                            <span>${item.subtotal.toFixed(2)}</span>
                        </li>
                    ))}
                </ul>

                <div className="flex justify-between items-center text-xl font-extrabold pt-4 border-t-2 border-indigo-200">
                    <span>Final Total:</span>
                    <span className="text-indigo-600">${receiptData.total}</span>
                </div>

                <div className="mt-6 flex justify-end">
                    <button
                        onClick={() => setReceipt(null)}
                        className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                        Close & Continue Shopping
                    </button>
                </div>
            </Card>
        </div>
    );


    let content;
    if (error) {
        content = <div className="p-8 text-center text-red-500 bg-red-100 border border-red-400 rounded-lg max-w-md mx-auto">{error}</div>;
    } else {
        switch (view) {
            case 'products':
                content = <ProductGrid />;
                break;
            case 'cart':
                content = <CartView />;
                break;
            case 'checkout':
                content = <CheckoutForm />;
                break;
            default:
                content = <ProductGrid />;
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
            {/* Tailwind CSS is now handled by the build process via src/globals.css */}
            
            <Header />
            <main className="max-w-7xl mx-auto py-8">
                {content}
            </main>
            
            {receipt && <ReceiptModal receiptData={receipt} />}
            
            {/* Loading Indicator */}
            {loading && (
                <div className="fixed inset-0 bg-gray-800 bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white p-4 rounded-lg shadow-xl flex items-center">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span className="font-medium text-indigo-600">Communicating with backend...</span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default App;