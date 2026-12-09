import { Router } from 'express';
import {
  createAdminCategory,
  createAdminProduct,
  deleteAdminCategory,
  deleteAdminProduct,
  deleteAdminUser,
  getAdminOverview,
  listAdminOrders,
  listAdminUsers,
  updateAdminOrderStatus,
  updateAdminUserRole,
} from '../controllers/admin.js';
import { requireAdmin, requireAuth } from '../controllers/auth.js';

const router = Router();

router.use('/admin', requireAuth, requireAdmin);
router.get('/admin/overview', getAdminOverview);
router.get('/admin/orders', listAdminOrders);
router.patch('/admin/orders/:id', updateAdminOrderStatus);
router.get('/admin/users', listAdminUsers);
router.patch('/admin/users/:id', updateAdminUserRole);
router.delete('/admin/users/:id', deleteAdminUser);
router.post('/admin/products', createAdminProduct);
router.delete('/admin/products/:id', deleteAdminProduct);
router.post('/admin/categories', createAdminCategory);
router.delete('/admin/categories/:id', deleteAdminCategory);

export default router;
