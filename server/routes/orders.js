import { Router } from 'express';
import { requireAuth } from '../controllers/auth.js';
import { createOrder, getOrder, listMyOrders } from '../controllers/orders.js';

const router = Router();

router.post('/orders', requireAuth, createOrder);
router.get('/orders', requireAuth, listMyOrders);
router.get('/orders/:id', requireAuth, getOrder);

export default router;
