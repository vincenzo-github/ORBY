const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');

const authController = require('../controllers/authController');
const financeController = require('../controllers/financeController');
const healthController = require('../controllers/healthController');
const mentalController = require('../controllers/mentalController');
const spiritualController = require('../controllers/spiritualController');
const goalsController = require('../controllers/goalsController');
const dashboardController = require('../controllers/dashboardController');

router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);
router.get('/auth/profile', authMiddleware, authController.getProfile);

router.get('/dashboard', authMiddleware, dashboardController.getDashboard);

router.get('/transactions', authMiddleware, financeController.getTransactions);
router.post('/transactions', authMiddleware, financeController.createTransaction);
router.delete('/transactions/:id', authMiddleware, financeController.deleteTransaction);
router.get('/finance/summary', authMiddleware, financeController.getFinanceSummary);
router.get('/finance/monthly', authMiddleware, financeController.getMonthlyData);

router.get('/health', authMiddleware, healthController.getHealthRecords);
router.post('/health', authMiddleware, healthController.createHealthRecord);
router.get('/health/summary', authMiddleware, healthController.getHealthSummary);

router.get('/mental', authMiddleware, mentalController.getMentalRecords);
router.post('/mental', authMiddleware, mentalController.createMentalRecord);
router.get('/mental/summary', authMiddleware, mentalController.getMentalSummary);

router.get('/spiritual', authMiddleware, spiritualController.getSpiritualRecords);
router.post('/spiritual', authMiddleware, spiritualController.createSpiritualRecord);
router.get('/spiritual/summary', authMiddleware, spiritualController.getSpiritualSummary);

router.get('/goals', authMiddleware, goalsController.getGoals);
router.post('/goals', authMiddleware, goalsController.createGoal);
router.put('/goals/:id', authMiddleware, goalsController.updateGoal);
router.delete('/goals/:id', authMiddleware, goalsController.deleteGoal);

module.exports = router;
