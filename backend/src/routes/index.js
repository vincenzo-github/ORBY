import express from 'express';
import { body } from 'express-validator';
import { authenticateToken } from '../middleware/auth.js';

import * as authController from '../controllers/authController.js';
import * as financeController from '../controllers/financeController.js';
import * as healthController from '../controllers/healthController.js';
import * as mentalController from '../controllers/mentalController.js';
import * as spiritualController from '../controllers/spiritualController.js';
import * as goalsController from '../controllers/goalsController.js';
import * as dashboardController from '../controllers/dashboardController.js';

const router = express.Router();

const registerValidation = [
  body('email').isEmail().withMessage('Email inválido'),
  body('password').isLength({ min: 6 }).withMessage('Senha deve ter no mínimo 6 caracteres'),
  body('name').notEmpty().withMessage('Nome é obrigatório')
];

const loginValidation = [
  body('email').isEmail().withMessage('Email inválido'),
  body('password').notEmpty().withMessage('Senha é obrigatória')
];

router.post('/auth/register', registerValidation, authController.register);
router.post('/auth/login', loginValidation, authController.login);
router.get('/auth/me', authenticateToken, authController.getMe);
router.get('/auth/profile', authenticateToken, authController.getProfile);

router.get('/dashboard', authenticateToken, dashboardController.getDashboard);

router.get('/transactions', authenticateToken, financeController.getTransactions);
router.post('/transactions', authenticateToken, financeController.createTransaction);
router.delete('/transactions/:id', authenticateToken, financeController.deleteTransaction);
router.get('/finance/summary', authenticateToken, financeController.getFinanceSummary);
router.get('/finance/monthly', authenticateToken, financeController.getMonthlyData);

router.get('/health', authenticateToken, healthController.getHealthRecords);
router.post('/health', authenticateToken, healthController.createHealthRecord);
router.get('/health/summary', authenticateToken, healthController.getHealthSummary);

router.get('/mental', authenticateToken, mentalController.getMentalRecords);
router.post('/mental', authenticateToken, mentalController.createMentalRecord);
router.get('/mental/summary', authenticateToken, mentalController.getMentalSummary);

router.get('/spiritual', authenticateToken, spiritualController.getSpiritualRecords);
router.post('/spiritual', authenticateToken, spiritualController.createSpiritualRecord);
router.get('/spiritual/summary', authenticateToken, spiritualController.getSpiritualSummary);

router.get('/goals', authenticateToken, goalsController.getGoals);
router.post('/goals', authenticateToken, goalsController.createGoal);
router.put('/goals/:id', authenticateToken, goalsController.updateGoal);
router.delete('/goals/:id', authenticateToken, goalsController.deleteGoal);

export default router;
