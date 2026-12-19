import express from 'express';
import { adminLogin, adminLogout, adminMe } from '../controllers/adminAuthController.js';
import {
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController.js';
import {
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController.js';
import { getAdminOrders, updateOrderStatus } from '../controllers/orderController.js';
import {
  getCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
} from '../controllers/couponController.js';
import {
  getDashboardStats,
  getCustomers,
  toggleCustomerStatus,
  adjustInventory,
  getInventoryLogs,
  getBannersAdmin,
  saveBanner,
  deleteBanner,
  getSettingsAdmin,
  updateSettingsAdmin,
  getAdminNotifications,
  getReturnsAdmin,
  processReturnAdmin,
  exportOrdersCsv,
  uploadImages,
  getSalesReports,
  getAuditLogs,
  getReviewsAdmin,
  toggleReviewApproval,
  deleteReviewAdmin,
} from '../controllers/adminController.js';
import {
  getContactMessagesAdmin,
  updateContactMessageStatus,
  deleteContactMessage,
} from '../controllers/contactController.js';
import { protectAdmin } from '../middleware/auth.js';
import { uploadMiddleware } from '../middleware/upload.js';
import { validateBody } from '../middleware/validate.js';
import { loginSchema, productSchema, couponSchema } from '../validators/schemas.js';

const router = express.Router();

router.post('/login', validateBody(loginSchema), adminLogin);
router.post('/logout', adminLogout);

router.use(protectAdmin);

router.get('/me', adminMe);
router.get('/dashboard', getDashboardStats);
router.get('/notifications', getAdminNotifications);
router.post('/upload', uploadMiddleware.array('images', 6), uploadImages);

router.post('/products', validateBody(productSchema), createProduct);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);

router.post('/categories', createCategory);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

router.get('/orders', getAdminOrders);
router.put('/orders/:id/status', updateOrderStatus);

router.get('/customers', getCustomers);
router.put('/customers/:id/toggle', toggleCustomerStatus);

router.post('/inventory/adjust', adjustInventory);
router.get('/inventory/logs', getInventoryLogs);

router.get('/coupons', getCoupons);
router.post('/coupons', validateBody(couponSchema), createCoupon);
router.put('/coupons/:id', updateCoupon);
router.delete('/coupons/:id', deleteCoupon);

router.get('/banners', getBannersAdmin);
router.post('/banners', saveBanner);
router.delete('/banners/:id', deleteBanner);

router.get('/settings', getSettingsAdmin);
router.put('/settings', updateSettingsAdmin);

router.get('/returns', getReturnsAdmin);
router.put('/returns/:id', processReturnAdmin);
router.get('/contacts', getContactMessagesAdmin);
router.put('/contacts/:id', updateContactMessageStatus);
router.delete('/contacts/:id', deleteContactMessage);
router.get('/reviews', getReviewsAdmin);
router.put('/reviews/:id/toggle', toggleReviewApproval);
router.delete('/reviews/:id', deleteReviewAdmin);
router.get('/audit-logs', getAuditLogs);
router.get('/reports', getSalesReports);
router.get('/reports/orders-csv', exportOrdersCsv);

export default router;
