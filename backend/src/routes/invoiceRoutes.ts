import { Router } from 'express';
import { body } from 'express-validator';
import { InvoiceController } from '../controllers/index.js';
import { PaymentController } from '../controllers/index.js';
import { auth, validate } from '../middleware/index.js';

const router = Router();

router.use(auth);

const invoiceValidation = [
  body('clientId').notEmpty().withMessage('Client ID is required'),
  body('issueDate').notEmpty().isISO8601().withMessage('Valid issue date is required'),
  body('dueDate').notEmpty().isISO8601().withMessage('Valid due date is required'),
  body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
  body('items.*.description').notEmpty().withMessage('Item description is required').isLength({ max: 500 }),
  body('items.*.quantity').isNumeric().withMessage('Item quantity must be a number'),
  body('items.*.unitPrice').isNumeric().withMessage('Item unit price must be a number'),
  body('items.*.taxRate').optional().isNumeric().withMessage('Tax rate must be a number'),
  body('notes').optional({ values: 'falsy' }).trim().isLength({ max: 2000 }),
  body('terms').optional({ values: 'falsy' }).trim().isLength({ max: 2000 }),
  body('discount.type').optional().isIn(['percentage', 'fixed']).withMessage('Discount type must be percentage or fixed'),
  body('discount.value').optional().isNumeric().withMessage('Discount value must be a number'),
];

const invoiceUpdateValidation = [
  body('clientId').optional().notEmpty().withMessage('Client ID cannot be empty'),
  body('issueDate').optional().isISO8601().withMessage('Valid issue date is required'),
  body('dueDate').optional().isISO8601().withMessage('Valid due date is required'),
  body('items').optional().isArray({ min: 1 }).withMessage('At least one item is required'),
  body('items.*.description').optional().notEmpty().withMessage('Item description is required').isLength({ max: 500 }),
  body('items.*.quantity').optional().isNumeric().withMessage('Item quantity must be a number'),
  body('items.*.unitPrice').optional().isNumeric().withMessage('Item unit price must be a number'),
  body('items.*.taxRate').optional().isNumeric().withMessage('Tax rate must be a number'),
  body('notes').optional({ values: 'falsy' }).trim().isLength({ max: 2000 }),
  body('terms').optional({ values: 'falsy' }).trim().isLength({ max: 2000 }),
  body('discount.type').optional().isIn(['percentage', 'fixed']).withMessage('Discount type must be percentage or fixed'),
  body('discount.value').optional().isNumeric().withMessage('Discount value must be a number'),
];

const validStatuses = ['draft', 'sent', 'paid', 'overdue', 'cancelled'];

router.get('/', InvoiceController.list);
router.get('/:id', InvoiceController.getById);
router.post('/', invoiceValidation, validate, InvoiceController.create);
router.put('/:id', invoiceUpdateValidation, validate, InvoiceController.update);
router.delete('/:id', InvoiceController.delete);
router.put(
  '/:id/status',
  [body('status').notEmpty().isIn(validStatuses).withMessage(`Status must be one of: ${validStatuses.join(', ')}`)],
  validate,
  InvoiceController.changeStatus
);
router.get('/:id/pdf', InvoiceController.generatePdf);

// Payment routes under invoices
router.get('/:id/payments', PaymentController.list);
router.post(
  '/:id/payments',
  [
    body('amount').isNumeric().withMessage('Amount is required').custom((value) => {
      if (parseFloat(value) <= 0) throw new Error('Amount must be greater than 0');
      return true;
    }),
    body('paymentMethod').notEmpty().isIn(['cash', 'bank_transfer', 'credit_card', 'paypal', 'check', 'other']).withMessage('Valid payment method is required'),
    body('paymentDate').notEmpty().isISO8601().withMessage('Valid payment date is required'),
    body('reference').optional({ values: 'falsy' }).trim().isLength({ max: 200 }),
    body('notes').optional({ values: 'falsy' }).trim().isLength({ max: 1000 }),
  ],
  validate,
  PaymentController.create
);

export default router;
