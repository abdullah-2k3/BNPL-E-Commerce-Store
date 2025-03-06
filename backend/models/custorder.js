// models/order.js
import mongoose from 'mongoose';

const custorderSchema = new mongoose.Schema(
  {
    buyerID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User', // Reference to the User model (buyer)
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
      enum: ['Completed', 'Pending', 'Cancelled'], // Valid statuses
      default: 'Pending',
    },
    orderTotal: {
      type: Number,
      required: true,
    },
    items: [
      {
        productID: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product', // Reference to the Product model
          required: true,
        },
        vendorID: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User', // Reference to the Vendor model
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
        status: {
          type: String,
          required: true,
          enum: ['Completed', 'Pending', 'Cancelled'], // Valid statuses
          default: 'Pending',
        },
      },
    ],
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
    paymentDetails: {
      paymentMethod: {
        type: String,
        required: true,
        enum: ['Credit Card', 'BNPL'], // Valid payment methods
      },
      paymentStatus: {
        type: String,
        required: true,
        enum: ['Paid', 'Pending', 'Failed'], // Valid payment statuses
        default: 'Pending',
      },
      TotalInstallment: {
        type: Number,
        required: false,
      },
      installmentPaid: {
        type: Number,
        required: false,
      },
      installmentDue: {  
        type: Number,
        required: false,
      },
      installmentDate: {
        type: Date,
        required: false,
    },
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt fields
  }
);

export const Custorder = mongoose.model('Custorder', custorderSchema);