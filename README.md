Vibe Commerce Mock Shopping Cart

This project fulfills the full-stack shopping cart assignment requirements, simulating an e-commerce flow with separate Frontend and Backend services.

Tech Stack

Frontend: React, JavaScript, Tailwind CSS (configured via PostCSS).

Backend: Node.js, Express.js.

Database: Simulated in-memory database (backend/db.js).

Communication: REST APIs.

🚀 Local Development Setup

To run the application, you must start both the backend API and the frontend client simultaneously.

Prerequisites

Node.js (v14+) and npm installed.

Two separate terminal windows.

1. Backend Setup (API)

The API runs on Port 5000 and handles product data, cart logic, and mock checkout processing.

Navigate to the backend directory:

cd vibe-commerce-cart/backend


Install dependencies:

npm install


Start the API server:

npm start


(Keep this terminal window open. You should see the message: "Vibe Commerce Backend running on http://localhost:5000")

2. Frontend Setup (React App)

The React app runs on the default development server port (typically Port 3000) and handles the UI.

Navigate to the frontend directory (in a new terminal):

cd vibe-commerce-cart/frontend


Install dependencies:

npm install


Start the React development server:

npm start


The application should automatically open in your browser, correctly styled with Tailwind CSS.

API Endpoints

The Node/Express backend exposes the following REST endpoints:

Method

Path

Description

Request Body

GET

/api/products

Retrieves the mock product list.

None

GET

/api/cart

Retrieves current cart contents and total.

None

POST

/api/cart

Adds or updates item quantity.

{ productId: string, qtyDelta: number }

DELETE

/api/cart/:id

Removes an item entirely from the cart.

None

POST

/api/checkout

Processes the mock order.

{ name: string, email: string }

Frontend Components

The user interface implements the following required features:

Product Grid: Displays all products from the API with Add to Cart buttons.

Cart View: Shows detailed items, quantities, subtotals, and the final total. Allows incrementing, decrementing, and removing items.

Checkout: A simple form to collect customer details (name/email) before finalizing the mock purchase.

Receipt Modal: Displays a confirmation and a mock receipt (including a timestamp and total) after successful checkout.

Note: The mock database (backend/db.js) is reset every time the Node server is restarted, so your cart will be empty upon server reboot.

Screenshots:

<img width="1823" height="870" alt="image" src="https://github.com/user-attachments/assets/5195ef40-5a92-4ae0-b16c-4603f0f049df" />
<br>

<img width="1797" height="731" alt="image" src="https://github.com/user-attachments/assets/d4afb4af-0276-4782-8057-3f6e7a951cf6" />
<br>
<img width="865" height="624" alt="image" src="https://github.com/user-attachments/assets/d0d69e1a-75b5-4adf-9840-b969323fd9c6" />
<br>
<img width="777" height="727" alt="image" src="https://github.com/user-attachments/assets/2b8008b4-04b8-475f-9dbe-f37700c64c9f" />


