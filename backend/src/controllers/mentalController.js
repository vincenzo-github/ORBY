import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getMentalRecords = async (req, res, next) => {
  try {
    const records = await prisma.mentalRecord.findMany({
      where: { userId: req.userId },
      orderBy: { date: 'desc' },
      take: 30
    });
    res.json(records);
  } catch (error) {
    next(error);
  }
};

export const createMentalRecord = async (req, res, next) => {
  try {
    const { mood, stress, sleep, journal, date } = req.body;
    
    if (!mood || !stress || !sleep) {
      return res.status(400).json({ error: 'Humor, estresse e sono são obrigatórios' });
    }
    
    const record = await prisma.mentalRecord.create({
      data: {
        userId: req.userId,
        mood: parseInt(mood),
        stress: parseInt(stress),
        sleep: parseFloat(sleep),
        journal,
        date: date ? new Date(date) : new Date()
      }
    });
    res.status(201).json(record);
  } catch (error) {
    next(error);
  }
};

export const getMentalSummary = async (req, res, next) => {
  try {
    const records = await prisma.mentalRecord.findMany({
      where: { userId: req.userId },
      orderBy: { date: 'desc' },
      take: 7
    });
    
    if (!records.length) {
      return res.json({ avgMood: 5, avgStress: 5, avgSleep: 7 });
    }
    
    const avgMood = records.reduce((sum, r) => sum + r.mood, 0) / records.length;
    const avgStress = records.reduce((sum, r) => sum + r.stress, 0) / records.length;
    const avgSleep = records.reduce((sum, r) => sum + r.sleep, 0) / records.length;
    
    res.json({
      avgMood: Math.round(avgMood * 10) / 10,
      avgStress: Math.round(avgStress * 10) / 10,
      avgSleep: Math.round(avgSleep * 10) / 10,
      recordsCount: records.length
    });
  } catch (error) {
    next(error);
  }
};
