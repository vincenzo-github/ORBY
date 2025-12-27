const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getHealthRecords = async (req, res) => {
  try {
    const records = await prisma.healthRecord.findMany({
      where: { userId: req.userId },
      orderBy: { date: 'desc' },
      take: 30
    });
    res.json(records);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar registros de saúde' });
  }
};

const createHealthRecord = async (req, res) => {
  try {
    const { exercise, duration, steps, water, weight, date } = req.body;
    
    const record = await prisma.healthRecord.create({
      data: {
        userId: req.userId,
        exercise,
        duration: duration ? parseInt(duration) : null,
        steps: steps ? parseInt(steps) : null,
        water: water ? parseFloat(water) : null,
        weight: weight ? parseFloat(weight) : null,
        date: date ? new Date(date) : new Date()
      }
    });
    res.status(201).json(record);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar registro de saúde' });
  }
};

const getHealthSummary = async (req, res) => {
  try {
    const records = await prisma.healthRecord.findMany({
      where: { userId: req.userId },
      orderBy: { date: 'desc' },
      take: 7
    });
    
    const totalExercise = records.reduce((sum, r) => sum + (r.duration || 0), 0);
    const avgWater = records.length ? records.reduce((sum, r) => sum + (r.water || 0), 0) / records.length : 0;
    const latestWeight = records.find(r => r.weight)?.weight || null;
    const exerciseDays = records.filter(r => r.exercise).length;
    
    res.json({
      weeklyExerciseMinutes: totalExercise,
      avgDailyWater: avgWater,
      currentWeight: latestWeight,
      exerciseDaysThisWeek: exerciseDays
    });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar resumo de saúde' });
  }
};

module.exports = { getHealthRecords, createHealthRecord, getHealthSummary };
