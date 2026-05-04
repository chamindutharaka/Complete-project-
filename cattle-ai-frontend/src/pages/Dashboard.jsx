import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Plus,
  Users,
  Thermometer,
  Weight,
  Beef,
  Stethoscope,
  Search,
  AlertCircle,
  X
} from 'lucide-react';
import { cattleAPI } from '../services/api';

const emptyStats = {
  total: 0,
  avg_temp: 0,
  avg_weight: 0,
  lumpy_alerts: 0
};

const Dashboard = () => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [cattleList, setCattleList] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [stats, setStats] = useState(emptyStats);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    tag_id: '',
    breed: '',
    weight: '',
    temperature: '38.5'
  });

  const fetchDashboardData = useCallback(async (showLoader = false) => {
    if (showLoader) setLoading(true);
    setError('');

    try {
      const [cattleResponse, statsResponse, alertsResponse] = await Promise.all([
        cattleAPI.getAll(),
        cattleAPI.getStats(),
        cattleAPI.getAlerts()
      ]);

      setCattleList(cattleResponse.data || []);
      setStats(statsResponse.data || emptyStats);
      setAlerts(alertsResponse.data || []);
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Unable to load dashboard data.');
    } finally {
      if (showLoader) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData(true);
    const refreshTimer = setInterval(() => fetchDashboardData(false), 10000);
    return () => clearInterval(refreshTimer);
  }, [fetchDashboardData]);

  const filteredCattle = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return cattleList;

    return cattleList.filter((cattle) =>
      String(cattle.tag_id || cattle.id || '').toLowerCase().includes(query)
    );
  }, [cattleList, searchTerm]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddCattle = async (e) => {
    e.preventDefault();
    if (!formData.tag_id || !formData.breed) {
      setError('Please fill in Tag ID and Breed.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      await cattleAPI.add({
        tag_id: formData.tag_id,
        breed: formData.breed,
        weight: Number(formData.weight),
        temperature: Number(formData.temperature)
      });

      setFormData({ tag_id: '', breed: '', weight: '', temperature: '38.5' });
      setShowAddForm(false);
      await fetchDashboardData(false);
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Unable to add cattle record.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans text-slate-900">
      {/* HEADER SECTION */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">CattleHealth Dashboard</h1>
          <p className="text-slate-500 font-medium">
            {loading ? 'Loading herd data...' : `Monitoring ${stats.total} Head of Cattle`}
          </p>
        </div>

        <div className="flex gap-3 w-full md:w-auto">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-2.5 text-slate-400 w-5 h-5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search Tag ID..."
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            />
          </div>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className={`${showAddForm ? 'bg-slate-200 text-slate-700' : 'bg-blue-600 text-white'} px-5 py-2 rounded-xl flex items-center gap-2 font-bold transition-all shadow-sm`}
          >
            {showAddForm ? <X size={20} /> : <Plus size={20} />}
            {showAddForm ? 'Cancel' : 'Add Cattle'}
          </button>
        </div>
      </header>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          {error}
        </div>
      )}

      {/* KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-6 mb-10">
        <StatCard label="Total Herd" value={loading ? '...' : stats.total} icon={<Users />} color="text-blue-600" bg="bg-blue-100" />
        <StatCard label="Avg Temp" value={loading ? '...' : `${stats.avg_temp}°C`} icon={<Thermometer />} color="text-orange-600" bg="bg-orange-100" />
        <StatCard label="Avg Weight" value={loading ? '...' : `${stats.avg_weight}kg`} icon={<Weight />} color="text-emerald-600" bg="bg-emerald-100" />
        <StatCard label="Lumpy Alerts" value={loading ? '...' : stats.lumpy_alerts} icon={<AlertCircle />} color="text-red-600" bg="bg-red-100" />
        <StatCard label="Feed Consumed" value="1.2 Tons" icon={<Beef />} color="text-amber-600" bg="bg-amber-100" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* LEFT COLUMN: FORM & TABLE */}
        <div className="lg:col-span-2 space-y-6">
          {showAddForm && (
            <div className="bg-white p-6 rounded-2xl shadow-xl border border-blue-100 animate-in slide-in-from-top-4 duration-300">
              <h2 className="text-xl font-bold mb-4 text-slate-800">Register New Animal</h2>
              <form onSubmit={handleAddCattle} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Tag ID</label>
                  <input name="tag_id" value={formData.tag_id} onChange={handleInputChange} type="text" placeholder="e.g. C-201" className="w-full p-2.5 border rounded-lg focus:border-blue-500 outline-none" required />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Breed</label>
                  <input name="breed" value={formData.breed} onChange={handleInputChange} type="text" placeholder="e.g. Brahman" className="w-full p-2.5 border rounded-lg focus:border-blue-500 outline-none" required />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Weight (kg)</label>
                  <input name="weight" value={formData.weight} onChange={handleInputChange} type="number" placeholder="700" className="w-full p-2.5 border rounded-lg focus:border-blue-500 outline-none" required />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Current Temp (°C)</label>
                  <input name="temperature" value={formData.temperature} onChange={handleInputChange} type="number" step="0.1" className="w-full p-2.5 border rounded-lg focus:border-blue-500 outline-none" required />
                </div>
                <button type="submit" disabled={submitting} className="md:col-span-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white py-3 rounded-lg font-bold mt-2 shadow-lg shadow-blue-200 transition-all">
                  {submitting ? 'Saving...' : 'Confirm Registration'}
                </button>
              </form>
            </div>
          )}

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-5 border-b flex justify-between items-center bg-slate-50/50">
              <h3 className="font-bold text-slate-700 flex items-center gap-2">
                <Activity size={18} className="text-blue-500" /> Herd Health Logs
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-slate-400 text-xs uppercase">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Tag ID</th>
                    <th className="px-6 py-4 font-semibold">Breed</th>
                    <th className="px-6 py-4 font-semibold text-center">Weight</th>
                    <th className="px-6 py-4 font-semibold text-center">Vitals</th>
                    <th className="px-6 py-4 font-semibold text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading && (
                    <tr>
                      <td colSpan="5" className="px-6 py-8 text-center text-sm font-semibold text-slate-400">Loading cattle records...</td>
                    </tr>
                  )}

                  {!loading && filteredCattle.length === 0 && (
                    <tr>
                      <td colSpan="5" className="px-6 py-8 text-center text-sm font-semibold text-slate-400">No cattle records found.</td>
                    </tr>
                  )}

                  {!loading && filteredCattle.map((cattle) => (
                    <tr key={cattle.id || cattle.tag_id} className="hover:bg-blue-50/30 transition-colors group">
                      <td className="px-6 py-4 font-bold text-slate-700">{cattle.tag_id}</td>
                      <td className="px-6 py-4 text-slate-500">{cattle.breed}</td>
                      <td className="px-6 py-4 text-center font-medium">{Number(cattle.weight || 0)}kg</td>
                      <td className="px-6 py-4 text-center">
                        <span className={`font-mono text-sm px-2 py-1 rounded ${Number(cattle.temperature) > 39 ? 'text-red-600 bg-red-50' : 'text-slate-600'}`}>
                          {Number(cattle.temperature || 0).toFixed(1)}°C
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <StatusBadge status={cattle.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: VETS & ALERTS */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h2 className="font-bold text-slate-800 mb-5 flex items-center gap-2">
              <Stethoscope size={20} className="text-blue-600" /> On-Call Vets
            </h2>
            <div className="space-y-4">
              <VetItem name="Dr. Sarah Miller" role="Senior Vet" initial="SM" />
              <VetItem name="Dr. James Wilson" role="Nutritionist" initial="JW" />
              <button className="w-full py-2 border-2 border-dashed border-slate-200 rounded-xl text-slate-400 text-sm font-bold hover:bg-slate-50 transition-all">
                + Add New Contact
              </button>
            </div>
          </div>

          <div className="bg-gradient-to-br from-red-500 to-red-600 p-6 rounded-2xl text-white shadow-lg shadow-red-100">
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle size={24} />
              <h2 className="font-bold text-lg">System Alerts</h2>
            </div>

            <div className="space-y-3 mb-4">
              {loading && <p className="text-red-100 text-sm">Loading alerts...</p>}
              {!loading && alerts.length === 0 && <p className="text-red-100 text-sm">No fever or lumpy disease alerts.</p>}

              {!loading && alerts.map((alert) => (
                <AlertItem key={alert.id || alert.tag_id} alert={alert} />
              ))}
            </div>

            <button onClick={() => fetchDashboardData(false)} className="w-full bg-white/20 hover:bg-white/30 backdrop-blur-md py-2.5 rounded-xl text-sm font-bold transition-all">
              Refresh Alerts
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatusBadge = ({ status }) => {
  const styles = {
    Healthy: 'bg-emerald-100 text-emerald-700',
    'Fever Alert': 'bg-orange-100 text-orange-700',
    'Lumpy Alert': 'bg-red-100 text-red-800 ring-2 ring-red-300 animate-pulse'
  };

  const dotStyles = {
    Healthy: 'bg-emerald-500',
    'Fever Alert': 'bg-orange-500 animate-pulse',
    'Lumpy Alert': 'bg-red-600 animate-ping'
  };

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${styles[status] || styles.Healthy}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dotStyles[status] || dotStyles.Healthy}`}></span>
      {status || 'Healthy'}
    </span>
  );
};

const AlertItem = ({ alert }) => {
  const isLumpy = alert.status === 'Lumpy Alert' || alert.prediction === 'Lumpy Skin Disease' || alert.prediction === 'Lumpy Disease';
  const temperature = Number(alert.temperature || 0).toFixed(1);

  return (
    <div className={`${isLumpy ? 'bg-white text-red-700 animate-pulse' : 'bg-white/15 text-white'} rounded-xl p-3`}>
      <p className="text-sm font-black">
        {isLumpy ? 'HIGH PRIORITY: Lumpy disease alert' : 'Fever alert'}
      </p>
      <p className={`${isLumpy ? 'text-red-600' : 'text-red-100'} text-sm leading-relaxed`}>
        Tag <b>{alert.tag_id}</b> has {isLumpy ? `prediction ${alert.prediction}` : `temperature ${temperature}°C`}. Quarantine is advised.
      </p>
    </div>
  );
};

// Reusable Components
const StatCard = ({ label, value, icon, color, bg }) => (
  <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 transition-transform hover:scale-[1.02]">
    <div className={`p-4 rounded-xl ${bg} ${color}`}>
      {React.cloneElement(icon, { size: 24 })}
    </div>
    <div>
      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</p>
      <h3 className="text-2xl font-black text-slate-800">{value}</h3>
    </div>
  </div>
);

const VetItem = ({ name, role, initial }) => (
  <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer">
    <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white text-sm">
      {initial}
    </div>
    <div>
      <p className="text-sm font-bold text-slate-800">{name}</p>
      <p className="text-xs text-slate-500 font-medium">{role}</p>
    </div>
  </div>
);

export default Dashboard;
