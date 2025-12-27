const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getSpiritualRecords = async (req, res) => {
  try {
    const records = await prisma.spiritualRecord.findMany({
      where: { userId: req.userId },
      orderBy: { date: 'desc' },
      take: 30
    });
    res.json(records);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar registros espirituais' });
  }
};

const createSpiritualRecord = async (req, res) => {
  try {
    const { practice, duration, notes, date } = req.body;
    
    if (!practice) {
      return res.status(400).json({ error: 'Prática é obrigatória' });
    }
    
    const record = await prisma.spiritualRecord.create({
      data: {
        userId: req.userId,
        practice,
        duration: duration ? parseInt(duration) : null,
        notes,
        date: date ? new Date(date) : new Date()
      }
    });
    res.status(201).json(record);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar registro espiritual' });
  }
};

const getSpiritualSummary = async (req, res) => {
  try {
    const records = await prisma.spiritualRecord.findMany({
      where: { userId: req.userId },
      orderBy: { date: 'desc' },
      take: 7
    });
    
    const totalMinutes = records.reduce((sum, r) => sum + (r.duration || 0), 0);
    const practiceTypes = {};
    records.forEach(r => {
      practiceTypes[r.practice] = (practiceTypes[r.practice] || 0) + 1;
    });
    
    res.json({
      weeklyPractices: records.length,
      weeklyMinutes: totalMinutes,
      practiceTypes
    });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar resumo espiritual' });
  }
};

module.exports = { getSpiritualRecords, createSpiritualRecord, getSpiritualSummary };
