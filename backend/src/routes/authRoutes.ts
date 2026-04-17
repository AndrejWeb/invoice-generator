import { Router } from 'express';
import { body } from 'express-validator';
import { AuthController } from '../controllers/index.js';
import { auth, validate } from '../middleware/index.js';
import config from '../config/index.js';
import { Request, Response, NextFunction } from 'express';

const router = Router();

// Registration guard middleware
const registrationGuard = (_req: Request, res: Response, next: NextFunction): void => {
  if (!config.allowRegistration) {
    res.status(403).json({ message: 'Registration is currently disabled' });
    return;
  }
  next();
};

router.post(
  '/register',
  registrationGuard,
  [
    body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }).withMessage('Name too long'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password')
      .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
      .matches(/[A-Z]/).withMessage('Password must contain an uppercase letter')
      .matches(/[0-9]/).withMessage('Password must contain a number'),
  ],
  validate,
  AuthController.register
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validate,
  AuthController.login
);

router.get('/me', auth, AuthController.me);

router.put(
  '/profile',
  auth,
  [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty').isLength({ max: 100 }),
    body('company.name').optional().trim().isLength({ max: 200 }),
    body('company.email').optional({ values: 'falsy' }).isEmail().withMessage('Valid company email is required'),
    body('company.website').optional({ values: 'falsy' }).isURL().withMessage('Valid URL is required'),
    body('currency').optional().isLength({ min: 3, max: 3 }).withMessage('Currency must be 3-letter code'),
    body('invoicePrefix').optional().trim().isLength({ min: 1, max: 10 }).isAlphanumeric().withMessage('Prefix must be alphanumeric'),
  ],
  validate,
  AuthController.updateProfile
);

router.put(
  '/password',
  auth,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword')
      .isLength({ min: 8 }).withMessage('New password must be at least 8 characters')
      .matches(/[A-Z]/).withMessage('New password must contain an uppercase letter')
      .matches(/[0-9]/).withMessage('New password must contain a number'),
  ],
  validate,
  AuthController.changePassword
);

export default router;
