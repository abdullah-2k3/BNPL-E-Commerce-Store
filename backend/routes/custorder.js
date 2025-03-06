import express from 'express';
import { storeOrder, getOrderDetails, getCustomerOrders, getVendorOrders, completeOrder } from '../controllers/custorder.js';

export const custorderRouter = express.Router();

custorderRouter.post('/storeOrder', storeOrder);
custorderRouter.get('/customerOrders/:userId', getCustomerOrders); // Updated param name
custorderRouter.get('/getOrderDetails/:id', getOrderDetails);
custorderRouter.get('/vendorOrders/:userId', getVendorOrders);
custorderRouter.put('/completeOrder/:venderOrderId', completeOrder);
// custorderRouter.get('/getOrdersByVendor/:vendorId', getOrdersByVendor);
