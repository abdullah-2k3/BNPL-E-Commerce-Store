// controllers/custorders.js
import { Custorder } from "../models/custorder.js";
import { Venderorder } from "../models/vendorder.js";
import { Cart } from "../models/cart.js";
import { Product } from "../models/product.js";

export const storeOrder = async (req, res) => {
  try {
    const { userId, shippingDetails, paymentDetails } = req.body;

    // Find the cart for the user
    const cart = await Cart.findOne({ user: userId }).populate("items.product");

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ error: "Cart is empty or not found" });
    }

    // Calculate order total
    let orderTotal = 0;
    const orderItems = cart.items.map((item) => {
      const totalPrice = item.quantity * item.price;
      orderTotal += totalPrice;
      return {
        productID: item.product._id,
        vendorID: item.vendorID,
        productName: item.product.name,
        quantity: item.quantity,
        unitPrice: item.price,
        totalPrice,
        status: "Pending",
      };
    });

    // Store customer order
    const newCustOrder = new Custorder({
      buyerID: userId,
      orderTotal,
      items: orderItems,
      shippingDetails,
      paymentDetails,
      orderStatus: "Pending",
    });

    await newCustOrder.save();

    // Store each vendor's order separately
    for (const item of orderItems) {
      const newVenderOrder = new Venderorder({
        customerOrderID: newCustOrder._id, // Link with customer order
        vendorID: item.vendorID,
        buyerID: userId,
        orderDate: new Date(),
        orderStatus: "Pending",
        orderTotal: item.totalPrice,
        productID: item.productID,
        productName: item.productName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalPrice: item.totalPrice,
        shippingDetails, // Copy shipping details
      });

      await newVenderOrder.save();
    }

    // Clear user's cart after order is placed
    cart.items = [];
    await cart.save();

    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      customerOrder: newCustOrder,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const getOrderDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Custorder.findOne({ _id: id }) // Fixed ID reference
      .populate("buyerID", "name email")
      .populate("items.productID", "name price image")
      .populate("items.vendorID", "name email");

    if (!order) return res.status(404).json({ error: "Order not found" });

    return res.status(200).json({ success: true, order });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const getCustomerOrders = async (req, res) => {
  try {
    const { userId } = req.params;

    console.log("Getting customer orders...");
    const orders = await Custorder.find({ buyerID: userId }).sort({
      orderDate: -1,
    });

    if (!orders.length) {
      return res
        .status(200)
        .json({ message: "No orders found for this customer", orders: [] });
    }

    return res.status(200).json({ orders });
  } catch (error) {
    console.log("Error fetching orders:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

// Get all orders for a specific vendor
export const getVendorOrders = async (req, res) => {
  try {
    const { userId } = req.params;

    // Fetch all orders where userId matches
    const vendorOrders = await Venderorder.find({ vendorID: userId })
      .populate(
        "buyerID",
        "firstName surname username email contactNo age city province country"
      ) // Populating buyer details
      .populate("productID", "name description price") // Populating product details
      .sort({ orderDate: -1 }); // Sorting orders by latest first

    if (!vendorOrders.length) {
      return res
        .status(404)
        .json({ success: false, message: "No orders found for this vendor" });
    }

    return res.status(200).json({ success: true, orders: vendorOrders });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

export const completeOrder = async (req, res) => {
  const { venderOrderId } = req.params; // Get vendor order ID from URL parameters

  try {
    // Update vendor order status to 'Completed'
    const venderOrder = await Venderorder.findByIdAndUpdate(
      venderOrderId,
      { orderStatus: "Completed" },
      { new: true }
    );

    if (!venderOrder) {
      return res.status(404).json({ message: "Vendor order not found" });
    }

    // Update the status of the corresponding item in Custorder's items array
    const custOrder = await Custorder.findOne({
      "items.productID": venderOrder.productID,
      buyerID: venderOrder.buyerID,
      _id: venderOrder.customerOrderID,
    });

    if (!custOrder) {
      return res.status(404).json({ message: "Customer order not found" });
    }

    // Update the item status to 'Completed' in Custorder
    const itemIndex = custOrder.items.findIndex(
      (item) => item.productID.toString() === venderOrder.productID.toString()
    );

    if (itemIndex !== -1) {
      custOrder.items[itemIndex].status = "Completed";

      // Check if all items in the order are 'Completed'
      const allItemsCompleted = custOrder.items.every(
        (item) => item.status === "Completed"
      );

      if (allItemsCompleted) {
        // If all items are completed, update the order status to 'Completed'
        custOrder.orderStatus = "Completed";
      }

      // Save the updated customer order
      await custOrder.save();
    }

    // Decrease inventory of the product
    const product = await Product.findById(venderOrder.productID);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (product.inventory_left < venderOrder.quantity) {
      return res.status(400).json({ message: "Insufficient inventory" });
    }

    product.inventory_left -= venderOrder.quantity;
    await product.save();

    res
      .status(200)
      .json({ message: "Order completed successfully, inventory updated" });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Error completing order", error: err.message });
  }
};

// // Controller function to get all orders for a vendor
// export const getOrdersByVendor = async (req, res) => {
//   const vendorId = req.params.vendorId; // Get vendorId from request parameters

//   try {
//     // Find all orders that contain items from the vendor
//     const orders = await Custorder.find({
//       'items.vendorID': vendorId
//     })
//       .populate('items.productID') // Populate product details
//       .populate('buyerID') // Populate buyer details
//       .populate('items.vendorID'); // Populate vendor details for each item

//     // If no orders found, return a message
//     if (!orders || orders.length === 0) {
//       return res.status(404).json({ message: 'No orders found for this vendor.' });
//     }

//     // Return the list of orders for the vendor
//     return res.status(200).json({ orders });
//   } catch (error) {
//     // Handle errors
//     return res.status(500).json({ message: 'Error fetching orders. Please try again later.' });
//   }
// };
