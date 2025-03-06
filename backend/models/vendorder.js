// models/order.js
import mongoose from 'mongoose';

const vendorderSchema = new mongoose.Schema({
  customerOrderID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Custorder',
    required: true,
  },
  vendorID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Vendor
    required: true,
  },
  buyerID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Customer
    required: true,
  },
  orderDate: {
    type: Date,
    required: true,
    default: Date.now,
  },
  orderStatus: {
    type: String,
    required: true,
    enum: ['Completed', 'Pending', 'Cancelled'],
    default: 'Pending',
  },
  orderTotal: {
    type: Number,
    required: true,
  },
  productID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  productName: {
    type: String,
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
  unitPrice: {
    type: Number,
    required: true,
  },
  totalPrice: {
    type: Number,
    required: true,
  },
  shippingDetails: {
    address: {
      type: String,
      required: true,
    },
    city: {
      type: String,
      required: true,
    },
    province: {
      type: String,
      required: true,
    },
    postalCode: {
      type: String,
      required: true,
    },
    country: {
      type: String,
      required: true,
    },
  },
}, { timestamps: true });

export const Venderorder = mongoose.model('Venderorder', vendorderSchema);