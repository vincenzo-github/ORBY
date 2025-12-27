import { useState, useEffect } from 'react';
import { 
  TrendingUp, TrendingDown, Wallet, Heart, Brain, Sparkles, Target,
  ArrowUpRight, ArrowDownRight, AlertTriangle, CheckCircle, Info
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import api from '../services/api';

const COLORS = ['#3b82f6', '#f472b6', '#8b5cf6', '#06b6d4', '#f59e0b'];

export default function Home() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [monthlyData, setMonthlyData] = useState([]);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const [dashRes, monthlyRes] = await Promise.all([
        api.get('/dashboard'),
        api.get('/finance/monthly')
      ]);
      setDashboard(dashRes.data);
      setMonthlyData(monthlyRes.data);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const categoryData = dashboard?.summary?.totalExpenses > 0 
    ? Object.entries(dashboard?.recentTransactions?.reduce((acc, t) => {
        if (t.type === 'expense') {
          acc[t.category] = (acc[t.category] || 0) + t.amount;
        }
        return acc;
      }, {}) || {}).map(([name, value]) => ({ name, value }))
    : [{ name: 'Sem dados', value: 1 }];

  const scoreCards = [
    { label: 'Saldo Total', value: dashboard?.summary?.totalBalance || 0, icon: Wallet, color: 'from-blue-400 to-blue-600', change: '+22%' },
    { label: 'Receitas', value: dashboard?.summary?.totalIncome || 0, icon: TrendingUp, color: 'from-green-400 to-green-600', change: '+36%' },
    { label: 'Despesas', value: dashboard?.summary?.totalExpenses || 0, icon: TrendingDown, color: 'from-orange-400 to-orange-600', change: '-11%' },
    { label: 'Score Geral', value: dashboard?.overallScore || 0, icon: Target, color: 'from-purple-400 to-purple-600', isScore: true },
  ];

  const areaCards = [
    { label: 'Financeiro', score: dashboard?.scores?.finance || 0, icon: Wallet, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Saúde', score: dashboard?.scores?.health || 0, icon: Heart, color: 'text-red-500', bg: 'bg-red-50' },
    { label: 'Mental', score: dashboard?.scores?.mental || 0, icon: Brain, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Espiritual', score: dashboard?.scores?.spiritual || 0, icon: Sparkles, color: 'text-amber-500', bg: 'bg-amber-50' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {scoreCards.map((card, idx) => (
          <div key={idx} className="bg-white rounded-2xl p-5 shadow-sm">
            <div className="flex items-start justify-between mb-3">
              <div className={`p-3 rounded-xl bg-gradient-to-br ${card.color}`}>
                <card.icon className="w-5 h-5 text-white" />
              </div>
              {card.change && (
                <span className={`text-xs font-medium ${card.change.startsWith('+') ? 'text-green-600' : 'text-red-500'}`}>
                  {card.change}
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500 mb-1">{card.label}</p>
            <p className="text-2xl font-bold text-gray-800">
              {card.isScore ? `${card.value}%` : `R$ ${card.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-gray-800">Fluxo Financeiro</h3>
            <select className="text-sm border-0 bg-gray-50 rounded-lg px-3 py-2">
              <option>Últimos 6 meses</option>
            </select>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => `R$ ${value.toLocaleString('pt-BR')}`} />
                <Line type="monotone" dataKey="income" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} name="Receitas" />
                <Line type="monotone" dataKey="expenses" stroke="#f97316" strokeWidth={2} dot={{ r: 4 }} name="Despesas" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-gray-800">Gastos por Categoria</h3>
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `R$ ${value.toLocaleString('pt-BR')}`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 mt-4">
            {categoryData.slice(0, 5).map((cat, idx) => (
              <div key={idx} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                  <span className="text-gray-600">{cat.name}</span>
                </div>
                <span className="font-medium">R$ {cat.value.toLocaleString('pt-BR')}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {areaCards.map((card, idx) => (
          <div key={idx} className="bg-white rounded-2xl p-5 shadow-sm">
            <div className={`w-10 h-10 ${card.bg} rounded-xl flex items-center justify-center mb-3`}>
              <card.icon className={`w-5 h-5 ${card.color}`} />
            </div>
            <p className="text-sm text-gray-500 mb-1">{card.label}</p>
            <div className="flex items-end gap-2">
              <span className="text-2xl font-bold text-gray-800">{card.score}</span>
              <span className="text-sm text-gray-400 mb-1">/100</span>
            </div>
            <div className="mt-2 h-2 bg-gray-100 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full ${card.score >= 70 ? 'bg-green-500' : card.score >= 40 ? 'bg-yellow-500' : 'bg-red-500'}`}
                style={{ width: `${card.score}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">Transações Recentes</h3>
            <a href="/finance" className="text-sm text-blue-600 hover:underline">Ver mais</a>
          </div>
          <div className="space-y-3">
            {(dashboard?.recentTransactions || []).slice(0, 5).map((t, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${t.type === 'income' ? 'bg-green-100' : 'bg-red-100'}`}>
                    {t.type === 'income' ? <ArrowUpRight className="text-green-600" /> : <ArrowDownRight className="text-red-500" />}
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">{t.description || t.category}</p>
                    <p className="text-xs text-gray-500">{new Date(t.date).toLocaleDateString('pt-BR')}</p>
                  </div>
                </div>
                <span className={`font-semibold ${t.type === 'income' ? 'text-green-600' : 'text-red-500'}`}>
                  {t.type === 'income' ? '+' : '-'} R$ {t.amount.toLocaleString('pt-BR')}
                </span>
              </div>
            ))}
            {(!dashboard?.recentTransactions || dashboard.recentTransactions.length === 0) && (
              <p className="text-center text-gray-500 py-4">Nenhuma transação registrada</p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">Metas Ativas</h3>
            <a href="/goals" className="text-sm text-blue-600 hover:underline">Ver mais</a>
          </div>
          <div className="space-y-4">
            {(dashboard?.recentGoals || []).map((goal, idx) => {
              const progress = goal.targetValue ? (goal.currentValue / goal.targetValue) * 100 : 0;
              return (
                <div key={idx} className="p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-gray-800">{goal.title}</span>
                    <span className="text-sm text-gray-500">{Math.round(progress)}%</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                    <span>R$ {goal.currentValue.toLocaleString('pt-BR')}</span>
                    <span>/</span>
                    <span>R$ {(goal.targetValue || 0).toLocaleString('pt-BR')}</span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-500 rounded-full transition-all"
                      style={{ width: `${Math.min(100, progress)}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
            {(!dashboard?.recentGoals || dashboard.recentGoals.length === 0) && (
              <p className="text-center text-gray-500 py-4">Nenhuma meta ativa</p>
            )}
          </div>
        </div>
      </div>

      {dashboard?.insights && dashboard.insights.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h3 className="font-semibold text-gray-800 mb-4">Insights</h3>
          <div className="space-y-3">
            {dashboard.insights.map((insight, idx) => (
              <div 
                key={idx} 
                className={`p-4 rounded-xl flex items-start gap-3 ${
                  insight.type === 'success' ? 'bg-green-50' :
                  insight.type === 'warning' ? 'bg-yellow-50' :
                  insight.type === 'alert' ? 'bg-red-50' : 'bg-blue-50'
                }`}
              >
                {insight.type === 'success' && <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />}
                {insight.type === 'warning' && <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0" />}
                {insight.type === 'alert' && <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0" />}
                {insight.type === 'info' && <Info className="w-5 h-5 text-blue-600 flex-shrink-0" />}
                <p className="text-sm text-gray-700">{insight.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
