import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getSpiritualRecords = async (req, res, next) => {
  try {
    const records = await prisma.spiritualRecord.findMany({
      where: { userId: req.userId },
      orderBy: { date: 'desc' },
      take: 30
    });
    res.json(records);
  } catch (error) {
    next(error);
  }
};

export const createSpiritualRecord = async (req, res, next) => {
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
    next(error);
  }
};

export const getSpiritualSummary = async (req, res, next) => {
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
    next(error);
  }
};
