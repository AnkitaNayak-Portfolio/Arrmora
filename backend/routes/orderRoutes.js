import express from 'express';
import {
  createOrder,
  getMyOrders,
  getOrderById,
  requestReturn,
  cancelMyOrder,
  getOrderInvoice,
} from '../controllers/orderController.js';
import { protectCustomer } from '../middleware/auth.js';
import { validateBody, validateObjectId } from '../middleware/validate.js';
import { createOrderSchema } from '../validators/schemas.js';

const router = express.Router();

router.use(protectCustomer);
router.post('/', validateBody(createOrderSchema), createOrder);
router.get('/my-orders', getMyOrders);
router.get('/:id', validateObjectId('id'), getOrderById);
router.get('/:id/invoice', validateObjectId('id'), getOrderInvoice);
router.put('/:id/cancel', validateObjectId('id'), cancelMyOrder);
router.post('/:id/return', validateObjectId('id'), requestReturn);

export default router;
