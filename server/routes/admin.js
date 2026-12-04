import { Router } from 'express';
import {
  createAdminProduct,
  deleteAdminProduct,
  getAdminOverview,
  listAdminOrders,
  listAdminUsers,
  updateAdminOrderStatus,
} from '../controllers/admin.js';
import { requireAdmin, requireAuth } from '../controllers/auth.js';

const router = Router();

router.use('/admin', requireAuth, requireAdmin);
router.get('/admin/overview', getAdminOverview);
router.get('/admin/orders', listAdminOrders);
router.patch('/admin/orders/:id', updateAdminOrderStatus);
router.get('/admin/users', listAdminUsers);
router.post('/admin/products', createAdminProduct);
router.delete('/admin/products/:id', deleteAdminProduct);

export default router;
