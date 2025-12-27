import { useState, useEffect } from 'react';
import { Plus, X, Target, Edit2, Trash2, Check } from 'lucide-react';
import api from '../services/api';

const CATEGORIES = [
  { id: 'financial', label: 'Financeiro', color: 'blue' },
  { id: 'health', label: 'Saúde', color: 'red' },
  { id: 'personal', label: 'Pessoal', color: 'purple' },
  { id: 'career', label: 'Carreira', color: 'green' },
  { id: 'education', label: 'Educação', color: 'yellow' },
  { id: 'spiritual', label: 'Espiritual', color: 'amber' },
];

export default function Goals() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [filter, setFilter] = useState('all');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'financial',
    targetValue: '',
    currentValue: 0,
    deadline: ''
  });

  useEffect(() => {
    fetchGoals();
  }, [filter]);

  const fetchGoals = async () => {
    try {
      const params = filter !== 'all' ? `?status=${filter}` : '';
      const response = await api.get(`/goals${params}`);
      setGoals(response.data);
    } catch (error) {
      console.error('Error fetching goals:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingGoal) {
        await api.put(`/goals/${editingGoal.id}`, formData);
      } else {
        await api.post('/goals', formData);
      }
      setShowModal(false);
      setEditingGoal(null);
      setFormData({
        title: '',
        description: '',
        category: 'financial',
        targetValue: '',
        currentValue: 0,
        deadline: ''
      });
      fetchGoals();
    } catch (error) {
      console.error('Error saving goal:', error);
    }
  };

  const handleEdit = (goal) => {
    setEditingGoal(goal);
    setFormData({
      title: goal.title,
      description: goal.description || '',
      category: goal.category,
      targetValue: goal.targetValue || '',
      currentValue: goal.currentValue,
      deadline: goal.deadline ? goal.deadline.split('T')[0] : ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Deseja excluir esta meta?')) return;
    try {
      await api.delete(`/goals/${id}`);
      fetchGoals();
    } catch (error) {
      console.error('Error deleting goal:', error);
    }
  };

  const handleComplete = async (id) => {
    try {
      await api.put(`/goals/${id}`, { status: 'completed' });
      fetchGoals();
    } catch (error) {
      console.error('Error completing goal:', error);
    }
  };

  const handleUpdateProgress = async (id, currentValue) => {
    try {
      await api.put(`/goals/${id}`, { currentValue: parseFloat(currentValue) });
      fetchGoals();
    } catch (error) {
      console.error('Error updating progress:', error);
    }
  };

  const getCategoryInfo = (categoryId) => {
    return CATEGORIES.find(c => c.id === categoryId) || { label: categoryId, color: 'gray' };
  };

  const getColorClasses = (color) => {
    const colors = {
      blue: 'bg-blue-100 text-blue-700',
      red: 'bg-red-100 text-red-700',
      purple: 'bg-purple-100 text-purple-700',
      green: 'bg-green-100 text-green-700',
      yellow: 'bg-yellow-100 text-yellow-700',
      amber: 'bg-amber-100 text-amber-700',
      gray: 'bg-gray-100 text-gray-700',
    };
    return colors[color] || colors.gray;
  };

  const getProgressColor = (progress) => {
    if (progress >= 75) return 'bg-green-500';
    if (progress >= 50) return 'bg-blue-500';
    if (progress >= 25) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Metas</h1>
        <button
          onClick={() => {
            setEditingGoal(null);
            setFormData({
              title: '',
              description: '',
              category: 'financial',
              targetValue: '',
              currentValue: 0,
              deadline: ''
            });
            setShowModal(true);
          }}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 transition"
        >
          <Plus size={20} />
          Nova Meta
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {['all', 'active', 'completed'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition ${
              filter === status
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            {status === 'all' ? 'Todas' : status === 'active' ? 'Ativas' : 'Concluídas'}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {goals.map((goal) => {
          const category = getCategoryInfo(goal.category);
          const progress = goal.targetValue ? (goal.currentValue / goal.targetValue) * 100 : 0;
          
          return (
            <div key={goal.id} className="bg-white rounded-2xl p-5 shadow-sm">
              <div className="flex items-start justify-between mb-3">
                <span className={`px-3 py-1 rounded-lg text-xs font-medium ${getColorClasses(category.color)}`}>
                  {category.label}
                </span>
                <div className="flex gap-1">
                  {goal.status === 'active' && (
                    <button
                      onClick={() => handleComplete(goal.id)}
                      className="p-1 text-gray-400 hover:text-green-500 transition"
                      title="Marcar como concluída"
                    >
                      <Check size={16} />
                    </button>
                  )}
                  <button
                    onClick={() => handleEdit(goal)}
                    className="p-1 text-gray-400 hover:text-blue-500 transition"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(goal.id)}
                    className="p-1 text-gray-400 hover:text-red-500 transition"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <h3 className="font-semibold text-gray-800 mb-1">{goal.title}</h3>
              {goal.description && (
                <p className="text-sm text-gray-500 mb-3">{goal.description}</p>
              )}

              {goal.targetValue && (
                <div className="mb-3">
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-gray-500">
                      R$ {goal.currentValue.toLocaleString('pt-BR')} / R$ {goal.targetValue.toLocaleString('pt-BR')}
                    </span>
                    <span className="font-medium text-gray-800">{Math.round(progress)}%</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all ${getProgressColor(progress)}`}
                      style={{ width: `${Math.min(100, progress)}%` }}
                    ></div>
                  </div>
                </div>
              )}

              {goal.status === 'active' && goal.targetValue && (
                <div className="flex gap-2 mt-3">
                  <input
                    type="number"
                    placeholder="Atualizar valor"
                    className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleUpdateProgress(goal.id, e.target.value);
                        e.target.value = '';
                      }
                    }}
                  />
                </div>
              )}

              {goal.deadline && (
                <p className="text-xs text-gray-400 mt-3">
                  Prazo: {new Date(goal.deadline).toLocaleDateString('pt-BR')}
                </p>
              )}

              {goal.status === 'completed' && (
                <span className="inline-flex items-center gap-1 text-xs text-green-600 mt-2">
                  <Check size={14} />
                  Concluída
                </span>
              )}
            </div>
          );
        })}
      </div>

      {goals.length === 0 && (
        <div className="text-center py-12">
          <Target className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">Nenhuma meta encontrada</p>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-800">
                {editingGoal ? 'Editar Meta' : 'Nova Meta'}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Título</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ex: Economizar para viagem"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={2}
                  placeholder="Detalhes da meta..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Categoria</label>
                <div className="grid grid-cols-2 gap-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, category: cat.id })}
                      className={`p-2 rounded-lg text-sm font-medium transition ${
                        formData.category === cat.id
                          ? getColorClasses(cat.color) + ' ring-2 ring-offset-2'
                          : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Valor Alvo (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.targetValue}
                    onChange={(e) => setFormData({ ...formData, targetValue: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="10000"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Valor Atual (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.currentValue}
                    onChange={(e) => setFormData({ ...formData, currentValue: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="0"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Prazo</label>
                <input
                  type="date"
                  value={formData.deadline}
                  onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition"
              >
                {editingGoal ? 'Salvar Alterações' : 'Criar Meta'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
