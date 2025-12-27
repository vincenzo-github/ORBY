function calculateFinanceScore(transactions, goals) {
  if (!transactions.length) return 50;
  
  const income = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const expenses = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  
  const savingsRate = income > 0 ? ((income - expenses) / income) * 100 : 0;
  
  let score = 50;
  if (savingsRate >= 30) score = 100;
  else if (savingsRate >= 20) score = 80;
  else if (savingsRate >= 10) score = 70;
  else if (savingsRate >= 0) score = 60;
  else score = Math.max(0, 50 + savingsRate);
  
  return Math.round(score);
}

function calculateHealthScore(records) {
  if (!records.length) return 50;
  
  const recentRecords = records.slice(0, 7);
  let score = 50;
  
  const exerciseDays = recentRecords.filter(r => r.exercise).length;
  score += exerciseDays * 5;
  
  const avgWater = recentRecords.reduce((sum, r) => sum + (r.water || 0), 0) / recentRecords.length;
  if (avgWater >= 2) score += 15;
  else if (avgWater >= 1.5) score += 10;
  
  return Math.min(100, Math.round(score));
}

function calculateMentalScore(records) {
  if (!records.length) return 50;
  
  const recentRecords = records.slice(0, 7);
  
  const avgMood = recentRecords.reduce((sum, r) => sum + r.mood, 0) / recentRecords.length;
  const avgStress = recentRecords.reduce((sum, r) => sum + r.stress, 0) / recentRecords.length;
  const avgSleep = recentRecords.reduce((sum, r) => sum + r.sleep, 0) / recentRecords.length;
  
  let score = (avgMood * 10);
  score -= (avgStress - 5) * 3;
  if (avgSleep >= 7 && avgSleep <= 9) score += 20;
  else if (avgSleep >= 6) score += 10;
  
  return Math.min(100, Math.max(0, Math.round(score)));
}

function calculateSpiritualScore(records) {
  if (!records.length) return 50;
  
  const weekRecords = records.slice(0, 7);
  const practiceCount = weekRecords.length;
  
  let score = 30 + (practiceCount * 10);
  return Math.min(100, Math.round(score));
}

function calculateGoalsScore(goals) {
  if (!goals.length) return 50;
  
  const activeGoals = goals.filter(g => g.status === 'active');
  const completedGoals = goals.filter(g => g.status === 'completed');
  
  if (!activeGoals.length && !completedGoals.length) return 50;
  
  const avgProgress = activeGoals.reduce((sum, g) => {
    const progress = g.targetValue ? (g.currentValue / g.targetValue) * 100 : 0;
    return sum + Math.min(100, progress);
  }, 0) / (activeGoals.length || 1);
  
  const completionBonus = completedGoals.length * 5;
  
  return Math.min(100, Math.round(avgProgress + completionBonus));
}

function calculateOverallScore(scores) {
  const weights = {
    finance: 0.35,
    health: 0.20,
    mental: 0.20,
    spiritual: 0.15,
    goals: 0.10
  };
  
  return Math.round(
    (scores.finance * weights.finance) +
    (scores.health * weights.health) +
    (scores.mental * weights.mental) +
    (scores.spiritual * weights.spiritual) +
    (scores.goals * weights.goals)
  );
}

function generateInsights(data) {
  const insights = [];
  
  if (data.mentalRecords.length >= 3) {
    const recentSleep = data.mentalRecords.slice(0, 3);
    const lowSleepDays = recentSleep.filter(r => r.sleep < 6).length;
    if (lowSleepDays >= 3) {
      insights.push({
        type: 'warning',
        area: 'mental',
        message: 'Você dormiu menos de 6 horas nos últimos 3 dias. Tente descansar mais!'
      });
    }
  }
  
  if (data.transactions.length >= 10) {
    const expenses = data.transactions.filter(t => t.type === 'expense');
    const avgExpense = expenses.reduce((sum, t) => sum + t.amount, 0) / expenses.length;
    const recentExpenses = expenses.slice(0, 5);
    const recentAvg = recentExpenses.reduce((sum, t) => sum + t.amount, 0) / recentExpenses.length;
    
    if (recentAvg > avgExpense * 1.3) {
      insights.push({
        type: 'alert',
        area: 'finance',
        message: 'Seus gastos recentes estão 30% acima da média. Revise seu orçamento!'
      });
    }
  }
  
  const goalsAtRisk = data.goals.filter(g => {
    if (g.status !== 'active' || !g.deadline || !g.targetValue) return false;
    const daysLeft = Math.ceil((new Date(g.deadline) - new Date()) / (1000 * 60 * 60 * 24));
    const progress = (g.currentValue / g.targetValue) * 100;
    return daysLeft < 30 && progress < 50;
  });
  
  goalsAtRisk.forEach(goal => {
    insights.push({
      type: 'warning',
      area: 'goals',
      message: `Meta "${goal.title}" está em risco! Menos de 30 dias e menos de 50% concluído.`
    });
  });
  
  if (data.healthRecords.length >= 7) {
    const exerciseDays = data.healthRecords.slice(0, 7).filter(r => r.exercise).length;
    if (exerciseDays >= 5) {
      insights.push({
        type: 'success',
        area: 'health',
        message: 'Parabéns! Você se exercitou 5+ dias esta semana!'
      });
    }
  }
  
  return insights;
}

module.exports = {
  calculateFinanceScore,
  calculateHealthScore,
  calculateMentalScore,
  calculateSpiritualScore,
  calculateGoalsScore,
  calculateOverallScore,
  generateInsights
};
