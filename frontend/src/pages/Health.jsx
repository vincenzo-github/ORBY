import { useState, useEffect } from 'react';
import { Plus, X, Dumbbell, Droplets, Scale, Footprints } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../services/api';

const EXERCISES = ['Caminhada', 'Corrida', 'Musculação', 'Natação', 'Ciclismo', 'Yoga', 'Pilates', 'Futebol', 'Outro'];

export default function Health() {
  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    exercise: '',
    duration: '',
    steps: '',
    water: '',
    weight: '',
    date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [recordsRes, summaryRes] = await Promise.all([
        api.get('/health'),
        api.get('/health/summary')
      ]);
      setRecords(recordsRes.data);
      setSummary(summaryRes.data);
    } catch (error) {
      console.error('Error fetching health data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/health', formData);
      setShowModal(false);
      setFormData({
        exercise: '',
        duration: '',
        steps: '',
        water: '',
        weight: '',
        date: new Date().toISOString().split('T')[0]
      });
      fetchData();
    } catch (error) {
      console.error('Error creating health record:', error);
    }
  };

  const chartData = records.slice(0, 14).reverse().map(r => ({
    date: new Date(r.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
    weight: r.weight,
    water: r.water,
    steps: r.steps ? r.steps / 1000 : null
  }));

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
        <h1 className="text-2xl font-bold text-gray-800">Saúde Física</h1>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-xl hover:bg-red-600 transition"
        >
          <Plus size={20} />
          Novo Registro
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
              <Dumbbell className="w-5 h-5 text-orange-600" />
            </div>
            <span className="text-sm text-gray-500">Exercícios (semana)</span>
          </div>
          <p className="text-2xl font-bold text-gray-800">{summary?.exerciseDaysThisWeek || 0} dias</p>
          <p className="text-sm text-gray-500 mt-1">{summary?.weeklyExerciseMinutes || 0} min total</p>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
              <Droplets className="w-5 h-5 text-blue-600" />
            </div>
            <span className="text-sm text-gray-500">Água (média/dia)</span>
          </div>
          <p className="text-2xl font-bold text-gray-800">{(summary?.avgDailyWater || 0).toFixed(1)} L</p>
          <div className="mt-2 h-2 bg-gray-100 rounded-full overflow-hidden">
            <div 
              className="h-full bg-blue-500 rounded-full"
              style={{ width: `${Math.min(100, ((summary?.avgDailyWater || 0) / 2) * 100)}%` }}
            ></div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
              <Scale className="w-5 h-5 text-green-600" />
            </div>
            <span className="text-sm text-gray-500">Peso Atual</span>
          </div>
          <p className="text-2xl font-bold text-gray-800">
            {summary?.currentWeight ? `${summary.currentWeight} kg` : '--'}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
              <Footprints className="w-5 h-5 text-purple-600" />
            </div>
            <span className="text-sm text-gray-500">Passos Hoje</span>
          </div>
          <p className="text-2xl font-bold text-gray-800">
            {records[0]?.steps?.toLocaleString() || '--'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h3 className="font-semibold text-gray-800 mb-4">Evolução do Peso</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData.filter(d => d.weight)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} domain={['auto', 'auto']} />
                <Tooltip />
                <Line type="monotone" dataKey="weight" stroke="#22c55e" strokeWidth={2} dot={{ r: 4 }} name="Peso (kg)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h3 className="font-semibold text-gray-800 mb-4">Consumo de Água</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData.filter(d => d.water)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="water" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} name="Água (L)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <h3 className="font-semibold text-gray-800 mb-4">Registros Recentes</h3>
        <div className="space-y-3">
          {records.slice(0, 10).map((r) => (
            <div key={r.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-4">
                <div className="text-sm text-gray-500">
                  {new Date(r.date).toLocaleDateString('pt-BR')}
                </div>
                {r.exercise && (
                  <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-lg text-sm">
                    {r.exercise} - {r.duration}min
                  </span>
                )}
                {r.water && (
                  <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-sm">
                    {r.water}L água
                  </span>
                )}
                {r.weight && (
                  <span className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-sm">
                    {r.weight}kg
                  </span>
                )}
                {r.steps && (
                  <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-lg text-sm">
                    {r.steps.toLocaleString()} passos
                  </span>
                )}
              </div>
            </div>
          ))}
          {records.length === 0 && (
            <p className="text-center text-gray-500 py-8">Nenhum registro de saúde</p>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-800">Novo Registro de Saúde</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Exercício</label>
                <select
                  value={formData.exercise}
                  onChange={(e) => setFormData({ ...formData, exercise: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-red-500 focus:border-transparent"
                >
                  <option value="">Selecione (opcional)</option>
                  {EXERCISES.map((ex) => <option key={ex}>{ex}</option>)}
                </select>
              </div>
              {formData.exercise && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Duração (minutos)</label>
                  <input
                    type="number"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    placeholder="30"
                  />
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Água (litros)</label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.water}
                  onChange={(e) => setFormData({ ...formData, water: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  placeholder="2.0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Peso (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.weight}
                  onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  placeholder="70.0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Passos</label>
                <input
                  type="number"
                  value={formData.steps}
                  onChange={(e) => setFormData({ ...formData, steps: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  placeholder="10000"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Data</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-red-500 text-white py-3 rounded-lg font-medium hover:bg-red-600 transition"
              >
                Salvar
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
