const { PrismaClient } = require('@prisma/client');
const {
  calculateFinanceScore,
  calculateHealthScore,
  calculateMentalScore,
  calculateSpiritualScore,
  calculateGoalsScore,
  calculateOverallScore,
  generateInsights
} = require('../utils/calculations');

const prisma = new PrismaClient();

const getDashboard = async (req, res) => {
  try {
    const [transactions, healthRecords, mentalRecords, spiritualRecords, goals] = await Promise.all([
      prisma.transaction.findMany({
        where: { userId: req.userId },
        orderBy: { date: 'desc' }
      }),
      prisma.healthRecord.findMany({
        where: { userId: req.userId },
        orderBy: { date: 'desc' }
      }),
      prisma.mentalRecord.findMany({
        where: { userId: req.userId },
        orderBy: { date: 'desc' }
      }),
      prisma.spiritualRecord.findMany({
        where: { userId: req.userId },
        orderBy: { date: 'desc' }
      }),
      prisma.goal.findMany({
        where: { userId: req.userId }
      })
    ]);
    
    const scores = {
      finance: calculateFinanceScore(transactions, goals),
      health: calculateHealthScore(healthRecords),
      mental: calculateMentalScore(mentalRecords),
      spiritual: calculateSpiritualScore(spiritualRecords),
      goals: calculateGoalsScore(goals)
    };
    
    const overallScore = calculateOverallScore(scores);
    
    const insights = generateInsights({
      transactions,
      healthRecords,
      mentalRecords,
      spiritualRecords,
      goals
    });
    
    const income = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const expenses = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    
    const activeGoals = goals.filter(g => g.status === 'active').slice(0, 5);
    
    res.json({
      overallScore,
      scores,
      insights,
      summary: {
        totalBalance: income - expenses,
        totalIncome: income,
        totalExpenses: expenses,
        activeGoals: activeGoals.length,
        completedGoals: goals.filter(g => g.status === 'completed').length
      },
      recentGoals: activeGoals,
      recentTransactions: transactions.slice(0, 5)
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Erro ao buscar dashboard' });
  }
};

module.exports = { getDashboard };
