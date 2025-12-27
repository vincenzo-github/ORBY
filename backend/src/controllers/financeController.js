const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getTransactions = async (req, res) => {
  try {
    const transactions = await prisma.transaction.findMany({
      where: { userId: req.userId },
      orderBy: { date: 'desc' },
      take: 50
    });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar transações' });
  }
};

const createTransaction = async (req, res) => {
  try {
    const { type, category, amount, description, date } = req.body;
    
    if (!type || !category || !amount) {
      return res.status(400).json({ error: 'Tipo, categoria e valor são obrigatórios' });
    }
    
    const transaction = await prisma.transaction.create({
      data: {
        userId: req.userId,
        type,
        category,
        amount: parseFloat(amount),
        description,
        date: date ? new Date(date) : new Date()
      }
    });
    res.status(201).json(transaction);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar transação' });
  }
};

const deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const transaction = await prisma.transaction.findFirst({
      where: { id, userId: req.userId }
    });
    if (!transaction) {
      return res.status(404).json({ error: 'Transação não encontrada' });
    }
    await prisma.transaction.delete({ where: { id } });
    res.json({ message: 'Transação excluída' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao excluir transação' });
  }
};

const getFinanceSummary = async (req, res) => {
  try {
    const transactions = await prisma.transaction.findMany({
      where: { userId: req.userId }
    });
    
    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const balance = income - expenses;
    
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    const monthlyTransactions = transactions.filter(t => new Date(t.date) >= startOfMonth);
    const monthlyIncome = monthlyTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    const monthlyExpenses = monthlyTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const categoryBreakdown = {};
    transactions.filter(t => t.type === 'expense').forEach(t => {
      categoryBreakdown[t.category] = (categoryBreakdown[t.category] || 0) + t.amount;
    });
    
    res.json({
      totalBalance: balance,
      totalIncome: income,
      totalExpenses: expenses,
      monthlyIncome,
      monthlyExpenses,
      monthlyBalance: monthlyIncome - monthlyExpenses,
      categoryBreakdown
    });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar resumo financeiro' });
  }
};

const getMonthlyData = async (req, res) => {
  try {
    const transactions = await prisma.transaction.findMany({
      where: { userId: req.userId },
      orderBy: { date: 'asc' }
    });
    
    const monthlyData = {};
    transactions.forEach(t => {
      const monthKey = new Date(t.date).toISOString().slice(0, 7);
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = { month: monthKey, income: 0, expenses: 0 };
      }
      if (t.type === 'income') {
        monthlyData[monthKey].income += t.amount;
      } else {
        monthlyData[monthKey].expenses += t.amount;
      }
    });
    
    res.json(Object.values(monthlyData).slice(-6));
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar dados mensais' });
  }
};

module.exports = { getTransactions, createTransaction, deleteTransaction, getFinanceSummary, getMonthlyData };
