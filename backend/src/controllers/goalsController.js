const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getGoals = async (req, res) => {
  try {
    const { status, category } = req.query;
    const where = { userId: req.userId };
    
    if (status) where.status = status;
    if (category) where.category = category;
    
    const goals = await prisma.goal.findMany({
      where,
      orderBy: { createdAt: 'desc' }
    });
    res.json(goals);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar metas' });
  }
};

const createGoal = async (req, res) => {
  try {
    const { title, description, category, targetValue, deadline } = req.body;
    
    if (!title || !category) {
      return res.status(400).json({ error: 'Título e categoria são obrigatórios' });
    }
    
    const goal = await prisma.goal.create({
      data: {
        userId: req.userId,
        title,
        description,
        category,
        targetValue: targetValue ? parseFloat(targetValue) : null,
        deadline: deadline ? new Date(deadline) : null
      }
    });
    res.status(201).json(goal);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar meta' });
  }
};

const updateGoal = async (req, res) => {
  try {
    const { id } = req.params;
    const { currentValue, status, title, description, targetValue, deadline } = req.body;
    
    const goal = await prisma.goal.update({
      where: { id, userId: req.userId },
      data: {
        ...(currentValue !== undefined && { currentValue: parseFloat(currentValue) }),
        ...(status && { status }),
        ...(title && { title }),
        ...(description !== undefined && { description }),
        ...(targetValue !== undefined && { targetValue: parseFloat(targetValue) }),
        ...(deadline !== undefined && { deadline: deadline ? new Date(deadline) : null })
      }
    });
    res.json(goal);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao atualizar meta' });
  }
};

const deleteGoal = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.goal.delete({
      where: { id, userId: req.userId }
    });
    res.json({ message: 'Meta excluída' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao excluir meta' });
  }
};

module.exports = { getGoals, createGoal, updateGoal, deleteGoal };
