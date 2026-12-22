import express from 'express';
import {
  getPublicConfig,
  getPublicBanners,
  subscribeNewsletter,
  getUserNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  checkPincode,
  getSitemapXml,
} from '../controllers/publicController.js';
import { submitContactMessage } from '../controllers/contactController.js';
import { chatWithAssistant } from '../controllers/assistantController.js';
import { getWishlist, toggleWishlist } from '../controllers/wishlistController.js';
import {
  getAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
} from '../controllers/addressController.js';
import { protectCustomer } from '../middleware/auth.js';

const router = express.Router();

router.get('/config', getPublicConfig);
router.get('/banners', getPublicBanners);
router.post('/newsletter', subscribeNewsletter);
router.post('/contact', submitContactMessage);
router.post('/assistant/chat', chatWithAssistant);
router.post('/shipping/check-pincode', checkPincode);
router.get('/sitemap.xml', getSitemapXml);

router.get('/wishlist', protectCustomer, getWishlist);
router.post('/wishlist/toggle', protectCustomer, toggleWishlist);

router.get('/addresses', protectCustomer, getAddresses);
router.post('/addresses', protectCustomer, createAddress);
router.put('/addresses/:id', protectCustomer, updateAddress);
router.delete('/addresses/:id', protectCustomer, deleteAddress);

router.get('/notifications', protectCustomer, getUserNotifications);
router.put('/notifications/read-all', protectCustomer, markAllNotificationsRead);
router.put('/notifications/:id/read', protectCustomer, markNotificationRead);

export default router;
