// controllers/cart.js
import { Cart } from '../models/cart.js';
import { Product } from '../models/product.js';

// Get the user's cart
export const getCart = async (req, res) => {
  try {
    const { userId } = req.params;
    const cart = await Cart.findOne({ user: userId }).populate('items.product', 'name price image');
    if (!cart) return res.status(404).json({ error: 'Cart not found' });
    return res.status(200).json({ cart });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Add an item to the cart
export const addToCart = async (req, res) => {
  try {
    const { userId, productId, quantity, price } = req.body;

    let cart = await Cart.findOne({ user: userId });

    if (!cart) {
      cart = await Cart.create({ user: userId, items: [] });
    }

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    const existingItemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId
    );

    if (existingItemIndex !== -1) {
      cart.items[existingItemIndex].quantity += quantity;
      cart.items[existingItemIndex].price = price;
    } else {
      cart.items.push({ 
        product: productId, 
        vendorID: product.owner, // Assign the vendor ID from the product
        quantity, 
        price 
      });
    }

    await cart.save();
    return res.status(200).json({ cart });
  } catch (error) {
    console.error('Error in removeFromCart:', error.message); // Log error to console
    return res.status(500).json({ error: error.message });
  }
};


// Update the quantity of an item in the cart
export const updateCartItem = async (req, res) => {
  try {
    const { userId, productId, quantity } = req.body;

    const cart = await Cart.findOne({ user: userId });
    if (!cart) return res.status(404).json({ error: 'Cart not found' });

    const item = cart.items.find((item) => item.product.toString() === productId);
    if (!item) return res.status(404).json({ error: 'Item not found in cart' });

    item.quantity = quantity;
    await cart.save();
    return res.status(200).json({ cart });
  } catch (error) {
    console.error('Error in removeFromCart:', error.message); // Log error to console
    return res.status(500).json({ error: error.message });
  }
};

// Remove an item from the cart
export const removeFromCart = async (req, res) => {
  try {
    const { userId, productId } = req.body;

    const cart = await Cart.findOne({ user: userId });
    if (!cart) return res.status(404).json({ error: 'Cart not found' });

    cart.items = cart.items.filter((item) => item.product.toString() !== productId);
    await cart.save();
    return res.status(200).json({ cart });
  } catch (error) {
    console.error('Error in removeFromCart:', error.message); // Log error to console
    return res.status(500).json({ error: error.message });
  }
};
export const clearCart = async (req, res) => {
  try {
    const { userId } = req.body;
    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      return res.status(404).json({ error: 'Cart not found' });
    }

    // Clear items
    cart.items = [];
    await cart.save();

    res.status(200).json({ success: true, message: 'Cart cleared successfully' });
  } catch (error) {
    console.error('Error clearing cart:', error);
    res.status(500).json({ error: 'Failed to clear cart. Please try again.' });
  }
};

