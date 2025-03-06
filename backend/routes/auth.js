import express from 'express';
import { checkoutSendOtp, checkoutVerifyOtp, sendOtp, verifyOtp } from '../controllers/auth.js';

const router = express.Router();

router.post('/sendOtp', sendOtp);
router.post('/verifyOtp', verifyOtp);
router.post('/checkoutSendOtp', checkoutSendOtp);
router.post('/checkoutVerifyOtp', checkoutVerifyOtp);

export default router;
