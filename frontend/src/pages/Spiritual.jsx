import { useState, useEffect } from 'react';
import { Plus, X, Sparkles, BookOpen, Heart } from 'lucide-react';
import api from '../services/api';

const PRACTICES = [
  { id: 'meditation', label: 'Meditação', icon: '🧘' },
  { id: 'prayer', label: 'Oração', icon: '🙏' },
  { id: 'reading', label: 'Leitura Espiritual', icon: '📖' },
  { id: 'gratitude', label: 'Gratidão', icon: '💝' },
  { id: 'yoga', label: 'Yoga', icon: '🧘‍♂️' },
  { id: 'journaling', label: 'Reflexão/Escrita', icon: '✍️' },
  { id: 'nature', label: 'Contato com Natureza', icon: '🌿' },
  { id: 'other', label: 'Outro', icon: '✨' },
];

export default function Spiritual() {
  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    practice: 'meditation',
    duration: '',
    notes: '',
    date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [recordsRes, summaryRes] = await Promise.all([
        api.get('/spiritual'),
        api.get('/spiritual/summary')
      ]);
      setRecords(recordsRes.data);
      setSummary(summaryRes.data);
    } catch (error) {
      console.error('Error fetching spiritual data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/spiritual', formData);
      setShowModal(false);
      setFormData({
        practice: 'meditation',
        duration: '',
        notes: '',
        date: new Date().toISOString().split('T')[0]
      });
      fetchData();
    } catch (error) {
      console.error('Error creating spiritual record:', error);
    }
  };

  const getPracticeInfo = (practice) => {
    return PRACTICES.find(p => p.id === practice) || { label: practice, icon: '✨' };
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
        <h1 className="text-2xl font-bold text-gray-800">Espiritual</h1>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-amber-500 text-white px-4 py-2 rounded-xl hover:bg-amber-600 transition"
        >
          <Plus size={20} />
          Nova Prática
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-amber-600" />
            </div>
            <span className="text-sm text-gray-500">Práticas (semana)</span>
          </div>
          <p className="text-2xl font-bold text-gray-800">{summary?.weeklyPractices || 0}</p>
          <div className="mt-2 flex gap-1">
            {[...Array(7)].map((_, i) => (
              <div 
                key={i}
                className={`flex-1 h-2 rounded-full ${i < (summary?.weeklyPractices || 0) ? 'bg-amber-500' : 'bg-gray-200'}`}
              ></div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
              <span className="text-xl">⏱️</span>
            </div>
            <span className="text-sm text-gray-500">Minutos (semana)</span>
          </div>
          <p className="text-2xl font-bold text-gray-800">{summary?.weeklyMinutes || 0} min</p>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
              <Heart className="w-5 h-5 text-green-600" />
            </div>
            <span className="text-sm text-gray-500">Sequência</span>
          </div>
          <p className="text-2xl font-bold text-gray-800">
            {records.length > 0 ? Math.min(7, records.length) : 0} dias
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <h3 className="font-semibold text-gray-800 mb-4">Práticas Mais Frequentes</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(summary?.practiceTypes || {}).map(([practice, count]) => {
            const info = getPracticeInfo(practice);
            return (
              <div key={practice} className="p-4 bg-gray-50 rounded-xl text-center">
                <span className="text-3xl mb-2 block">{info.icon}</span>
                <p className="font-medium text-gray-800">{info.label}</p>
                <p className="text-sm text-gray-500">{count}x esta semana</p>
              </div>
            );
          })}
          {Object.keys(summary?.practiceTypes || {}).length === 0 && (
            <p className="col-span-4 text-center text-gray-500 py-4">Nenhuma prática registrada</p>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <h3 className="font-semibold text-gray-800 mb-4">Histórico de Práticas</h3>
        <div className="space-y-3">
          {records.slice(0, 15).map((r) => {
            const info = getPracticeInfo(r.practice);
            return (
              <div key={r.id} className="flex items-start justify-between p-4 bg-gray-50 rounded-xl">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">{info.icon}</span>
                  <div>
                    <p className="font-medium text-gray-800">{info.label}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(r.date).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
                      {r.duration && ` • ${r.duration} min`}
                    </p>
                    {r.notes && (
                      <p className="text-sm text-gray-600 mt-2">{r.notes}</p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          {records.length === 0 && (
            <p className="text-center text-gray-500 py-8">Nenhuma prática registrada</p>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-800">Nova Prática Espiritual</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Tipo de Prática</label>
                <div className="grid grid-cols-2 gap-2">
                  {PRACTICES.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, practice: p.id })}
                      className={`p-3 rounded-xl flex items-center gap-2 transition ${
                        formData.practice === p.id
                          ? 'bg-amber-100 border-2 border-amber-500'
                          : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                      }`}
                    >
                      <span className="text-xl">{p.icon}</span>
                      <span className="text-sm font-medium">{p.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Duração (minutos)</label>
                <input
                  type="number"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                  placeholder="15"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reflexões/Notas</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                  rows={3}
                  placeholder="O que você sentiu ou aprendeu..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Data</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-amber-500 text-white py-3 rounded-lg font-medium hover:bg-amber-600 transition"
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
