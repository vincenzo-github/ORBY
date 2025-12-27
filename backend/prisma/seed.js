import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const hashedPassword = await bcrypt.hash('demo123', 10);
  
  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@vitta.com' },
    update: {},
    create: {
      email: 'demo@vitta.com',
      name: 'Usuário Demo',
      password: hashedPassword
    }
  });

  console.log('Demo user created:', demoUser.email);

  const incomeCategories = ['Salário', 'Freelance', 'Investimentos'];
  const expenseCategories = ['Alimentação', 'Moradia', 'Transporte', 'Lazer', 'Saúde', 'Educação', 'Compras'];
  
  const transactions = [];
  for (let i = 0; i < 30; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    if (i % 7 === 0) {
      transactions.push({
        userId: demoUser.id,
        type: 'income',
        category: incomeCategories[Math.floor(Math.random() * incomeCategories.length)],
        amount: Math.floor(Math.random() * 3000) + 2000,
        description: 'Pagamento mensal',
        date
      });
    }
    
    const numExpenses = Math.floor(Math.random() * 3) + 1;
    for (let j = 0; j < numExpenses; j++) {
      transactions.push({
        userId: demoUser.id,
        type: 'expense',
        category: expenseCategories[Math.floor(Math.random() * expenseCategories.length)],
        amount: Math.floor(Math.random() * 200) + 10,
        description: `Gasto do dia ${i + 1}`,
        date
      });
    }
  }
  
  await prisma.transaction.createMany({ data: transactions });
  console.log(`Created ${transactions.length} transactions`);

  const healthRecords = [];
  const exercises = ['Caminhada', 'Corrida', 'Musculação', 'Yoga', 'Natação'];
  for (let i = 0; i < 15; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    healthRecords.push({
      userId: demoUser.id,
      date,
      exercise: Math.random() > 0.3 ? exercises[Math.floor(Math.random() * exercises.length)] : null,
      duration: Math.random() > 0.3 ? Math.floor(Math.random() * 60) + 20 : null,
      steps: Math.floor(Math.random() * 10000) + 3000,
      water: Math.round((Math.random() * 2 + 0.5) * 10) / 10,
      weight: 70 + Math.round((Math.random() * 5 - 2.5) * 10) / 10
    });
  }
  
  await prisma.healthRecord.createMany({ data: healthRecords });
  console.log(`Created ${healthRecords.length} health records`);

  const mentalRecords = [];
  for (let i = 0; i < 20; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    mentalRecords.push({
      userId: demoUser.id,
      date,
      mood: Math.floor(Math.random() * 5) + 5,
      stress: Math.floor(Math.random() * 6) + 2,
      sleep: Math.round((Math.random() * 3 + 5) * 10) / 10,
      journal: i < 5 ? `Hoje foi um dia ${['incrível', 'bom', 'produtivo', 'tranquilo', 'desafiador'][i]}. Aprendi muito e estou grato pelas oportunidades.` : null
    });
  }
  
  await prisma.mentalRecord.createMany({ data: mentalRecords });
  console.log(`Created ${mentalRecords.length} mental records`);

  const practices = ['Meditação', 'Oração', 'Leitura', 'Gratidão', 'Yoga'];
  const spiritualRecords = [];
  for (let i = 0; i < 10; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    spiritualRecords.push({
      userId: demoUser.id,
      date,
      practice: practices[Math.floor(Math.random() * practices.length)],
      duration: Math.floor(Math.random() * 30) + 10,
      notes: i < 3 ? 'Sessão muito proveitosa. Senti paz e clareza mental.' : null
    });
  }
  
  await prisma.spiritualRecord.createMany({ data: spiritualRecords });
  console.log(`Created ${spiritualRecords.length} spiritual records`);

  const goals = [
    {
      userId: demoUser.id,
      title: 'Viagem para Europa',
      description: 'Economizar para uma viagem de 15 dias pela Europa',
      category: 'financial',
      targetValue: 15000,
      currentValue: 7500,
      deadline: new Date('2025-12-31'),
      status: 'active'
    },
    {
      userId: demoUser.id,
      title: 'Comprar um carro',
      description: 'Entrada para financiamento de carro novo',
      category: 'financial',
      targetValue: 42500,
      currentValue: 8500,
      deadline: new Date('2026-06-30'),
      status: 'active'
    },
    {
      userId: demoUser.id,
      title: 'Perder 5kg',
      description: 'Atingir peso ideal com exercícios e dieta',
      category: 'health',
      targetValue: 5,
      currentValue: 2,
      deadline: new Date('2025-06-30'),
      status: 'active'
    },
    {
      userId: demoUser.id,
      title: 'Ler 12 livros',
      description: 'Ler um livro por mês durante o ano',
      category: 'personal',
      targetValue: 12,
      currentValue: 4,
      deadline: new Date('2025-12-31'),
      status: 'active'
    },
    {
      userId: demoUser.id,
      title: 'Curso de inglês',
      description: 'Concluir curso de inglês avançado',
      category: 'education',
      targetValue: 100,
      currentValue: 100,
      status: 'completed'
    }
  ];
  
  await prisma.goal.createMany({ data: goals });
  console.log(`Created ${goals.length} goals`);

  console.log('Seed completed!');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
