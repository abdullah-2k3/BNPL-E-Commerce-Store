// routes/cart.js
import express from 'express';
import { addToCart, getCart, updateCartItem, removeFromCart } from '../controllers/cart.js';
import { clearCart } from '../controllers/cart.js';

export const cartRouter = express.Router();

cartRouter.get('/:userId', getCart); // Get the user's cart
cartRouter.post('/add', addToCart); // Add item to cart
cartRouter.put('/update', updateCartItem); // Update cart item quantity
cartRouter.post('/remove', removeFromCart); // Remove item from cart
// import express from 'express';


// const cartRouter = express.Router();

// Clear cart after payment
cartRouter.post('/clear', clearCart);

// export { cartRouter };

