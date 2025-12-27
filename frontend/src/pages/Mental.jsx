import { useState, useEffect } from 'react';
import { Plus, X, Smile, Frown, Meh, Moon, Brain } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../services/api';

const MOOD_EMOJIS = ['😢', '😔', '😕', '😐', '🙂', '😊', '😄', '😁', '🤩', '🥳'];

export default function Mental() {
  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    mood: 5,
    stress: 5,
    sleep: 7,
    journal: '',
    date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [recordsRes, summaryRes] = await Promise.all([
        api.get('/mental'),
        api.get('/mental/summary')
      ]);
      setRecords(recordsRes.data);
      setSummary(summaryRes.data);
    } catch (error) {
      console.error('Error fetching mental data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/mental', formData);
      setShowModal(false);
      setFormData({
        mood: 5,
        stress: 5,
        sleep: 7,
        journal: '',
        date: new Date().toISOString().split('T')[0]
      });
      fetchData();
    } catch (error) {
      console.error('Error creating mental record:', error);
    }
  };

  const chartData = records.slice(0, 14).reverse().map(r => ({
    date: new Date(r.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
    mood: r.mood,
    stress: r.stress,
    sleep: r.sleep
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
        <h1 className="text-2xl font-bold text-gray-800">Saúde Mental</h1>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-xl hover:bg-purple-700 transition"
        >
          <Plus size={20} />
          Check-in Diário
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-yellow-100 rounded-xl flex items-center justify-center">
              <span className="text-2xl">{MOOD_EMOJIS[Math.round(summary?.avgMood || 5) - 1]}</span>
            </div>
            <span className="text-sm text-gray-500">Humor Médio</span>
          </div>
          <p className="text-2xl font-bold text-gray-800">{summary?.avgMood || 5}/10</p>
          <div className="mt-2 h-2 bg-gray-100 rounded-full overflow-hidden">
            <div 
              className="h-full bg-yellow-500 rounded-full"
              style={{ width: `${((summary?.avgMood || 5) / 10) * 100}%` }}
            ></div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
              <Brain className="w-5 h-5 text-red-600" />
            </div>
            <span className="text-sm text-gray-500">Estresse Médio</span>
          </div>
          <p className="text-2xl font-bold text-gray-800">{summary?.avgStress || 5}/10</p>
          <div className="mt-2 h-2 bg-gray-100 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full ${(summary?.avgStress || 5) > 7 ? 'bg-red-500' : (summary?.avgStress || 5) > 4 ? 'bg-yellow-500' : 'bg-green-500'}`}
              style={{ width: `${((summary?.avgStress || 5) / 10) * 100}%` }}
            ></div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
              <Moon className="w-5 h-5 text-indigo-600" />
            </div>
            <span className="text-sm text-gray-500">Sono Médio</span>
          </div>
          <p className="text-2xl font-bold text-gray-800">{summary?.avgSleep || 7}h</p>
          <div className="mt-2 h-2 bg-gray-100 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full ${(summary?.avgSleep || 7) >= 7 ? 'bg-green-500' : (summary?.avgSleep || 7) >= 6 ? 'bg-yellow-500' : 'bg-red-500'}`}
              style={{ width: `${Math.min(100, ((summary?.avgSleep || 7) / 9) * 100)}%` }}
            ></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h3 className="font-semibold text-gray-800 mb-4">Evolução do Humor</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis domain={[1, 10]} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="mood" stroke="#eab308" strokeWidth={2} dot={{ r: 4 }} name="Humor" />
                <Line type="monotone" dataKey="stress" stroke="#ef4444" strokeWidth={2} dot={{ r: 4 }} name="Estresse" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h3 className="font-semibold text-gray-800 mb-4">Qualidade do Sono</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 12]} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="sleep" stroke="#6366f1" strokeWidth={2} dot={{ r: 4 }} name="Horas de sono" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <h3 className="font-semibold text-gray-800 mb-4">Diário</h3>
        <div className="space-y-4">
          {records.filter(r => r.journal).slice(0, 5).map((r) => (
            <div key={r.id} className="p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-2xl">{MOOD_EMOJIS[r.mood - 1]}</span>
                <div>
                  <p className="font-medium text-gray-800">
                    {new Date(r.date).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
                  </p>
                  <p className="text-xs text-gray-500">
                    Humor: {r.mood}/10 | Estresse: {r.stress}/10 | Sono: {r.sleep}h
                  </p>
                </div>
              </div>
              <p className="text-gray-600 text-sm">{r.journal}</p>
            </div>
          ))}
          {records.filter(r => r.journal).length === 0 && (
            <p className="text-center text-gray-500 py-8">Nenhuma entrada no diário</p>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-800">Check-in Diário</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Como você está se sentindo? {MOOD_EMOJIS[formData.mood - 1]}
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={formData.mood}
                  onChange={(e) => setFormData({ ...formData, mood: parseInt(e.target.value) })}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>Péssimo</span>
                  <span>{formData.mood}/10</span>
                  <span>Ótimo</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Nível de estresse
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={formData.stress}
                  onChange={(e) => setFormData({ ...formData, stress: parseInt(e.target.value) })}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>Relaxado</span>
                  <span>{formData.stress}/10</span>
                  <span>Muito estressado</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Horas de sono</label>
                <input
                  type="number"
                  step="0.5"
                  value={formData.sleep}
                  onChange={(e) => setFormData({ ...formData, sleep: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="7"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Diário (como foi seu dia?)
                </label>
                <textarea
                  value={formData.journal}
                  onChange={(e) => setFormData({ ...formData, journal: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  rows={4}
                  placeholder="Escreva seus pensamentos..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Data</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-purple-600 text-white py-3 rounded-lg font-medium hover:bg-purple-700 transition"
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
