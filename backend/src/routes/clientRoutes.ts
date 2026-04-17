import { Router } from 'express';
import { body } from 'express-validator';
import { ClientController } from '../controllers/index.js';
import { auth, validate } from '../middleware/index.js';

const router = Router();

router.use(auth);

const clientValidation = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 200 }),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('phone').optional({ values: 'falsy' }).trim().isLength({ max: 30 }),
  body('company').optional({ values: 'falsy' }).trim().isLength({ max: 200 }),
  body('address.street').optional({ values: 'falsy' }).trim().isLength({ max: 300 }),
  body('address.city').optional({ values: 'falsy' }).trim().isLength({ max: 100 }),
  body('address.state').optional({ values: 'falsy' }).trim().isLength({ max: 100 }),
  body('address.zip').optional({ values: 'falsy' }).trim().isLength({ max: 20 }),
  body('address.country').optional({ values: 'falsy' }).trim().isLength({ max: 100 }),
  body('taxId').optional({ values: 'falsy' }).trim().isLength({ max: 50 }),
  body('notes').optional({ values: 'falsy' }).trim().isLength({ max: 1000 }),
];

router.get('/', ClientController.list);
router.get('/:id', ClientController.getById);
router.post('/', clientValidation, validate, ClientController.create);
router.put('/:id', clientValidation, validate, ClientController.update);
router.delete('/:id', ClientController.delete);

export default router;
