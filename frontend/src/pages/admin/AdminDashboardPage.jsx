import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import {
  Users,
  Briefcase,
  Layers,
  Database,
  TrendingUp,
  Cpu,
  ShieldCheck,
  CheckCircle2,
  RefreshCw,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from 'recharts';

const AdminDashboardPage = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [mlMetrics, setMlMetrics] = useState(null);

  const fetchAdminStats = async () => {
    try {
      setLoading(true);
      const [dashRes, metricsRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/ml-metrics')
      ]);

      if (dashRes.data.success) {
        setData(dashRes.data.data);
      }
      if (metricsRes.data.success) {
        setMlMetrics(metricsRes.data.data);
      }
    } catch (err) {
      toast.error('Failed to load admin telemetry data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminStats();
  }, []);

  const COLORS = ['#6366f1', '#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#14b8a6'];

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 bg-slate-800 rounded-2xl"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-72 bg-slate-800 rounded-2xl"></div>
          <div className="h-72 bg-slate-800 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  const stats = data?.stats || {};
  const categoriesChart = data?.categories_chart || [];
  const skillsChart = data?.skills_chart || [];
  const recentUsers = data?.recent_users || [];

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Administrator Telemetry & Control Plane
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            System overview, Machine Learning evaluation benchmarks, and database health.
          </p>
        </div>

        <button
          onClick={fetchAdminStats}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl border border-slate-700 flex items-center space-x-2 transition self-start md:self-auto"
        >
          <RefreshCw size={14} />
          <span>Refresh Telemetry</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Users</span>
            <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
              <Users size={18} />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-black text-white">{stats.total_users || 0}</span>
            <p className="text-xs text-slate-400 mt-1">Registered accounts</p>
          </div>
        </div>

        <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Jobs</span>
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <Briefcase size={18} />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-black text-white">{stats.total_jobs || 0}</span>
            <p className="text-xs text-slate-400 mt-1">Indexed in corpus</p>
          </div>
        </div>

        <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Job Domains</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <Layers size={18} />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-black text-white">{stats.categories_count || 0}</span>
            <p className="text-xs text-slate-400 mt-1">Distinct industries</p>
          </div>
        </div>

        <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Recommendations</span>
            <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
              <Cpu size={18} />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-black text-white">{stats.total_recommendations || 0}</span>
            <p className="text-xs text-slate-400 mt-1">ML Matches generated</p>
          </div>
        </div>
      </div>

      {/* Academic ML Evaluation Metrics Box */}
      {mlMetrics && (
        <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950/40 p-6 md:p-8 rounded-3xl border border-indigo-500/30 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-indigo-400 font-bold text-sm">
              <Sparkles size={18} />
              <span>Academic Machine Learning Evaluation Metrics (Verified Test Suite)</span>
            </div>
            <span className="text-xs font-mono text-slate-400">
              Vocabulary Size: {mlMetrics.vocabulary_size} terms
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
            <div className="p-4 bg-slate-900/80 rounded-2xl border border-slate-800">
              <span className="text-[11px] font-bold text-slate-400 uppercase block mb-1">
                Recommendation Precision@5
              </span>
              <span className="text-2xl font-black text-emerald-400">
                {(mlMetrics.recommendation_ranking?.['precision@5'] * 100).toFixed(1)}%
              </span>
              <p className="text-[10px] text-slate-500 mt-1">Relevant items in Top 5</p>
            </div>

            <div className="p-4 bg-slate-900/80 rounded-2xl border border-slate-800">
              <span className="text-[11px] font-bold text-slate-400 uppercase block mb-1">
                Recommendation Recall@5
              </span>
              <span className="text-2xl font-black text-indigo-400">
                {(mlMetrics.recommendation_ranking?.['recall@5'] * 100).toFixed(1)}%
              </span>
              <p className="text-[10px] text-slate-500 mt-1">Domain coverage in Top 5</p>
            </div>

            <div className="p-4 bg-slate-900/80 rounded-2xl border border-slate-800">
              <span className="text-[11px] font-bold text-slate-400 uppercase block mb-1">
                Ranking Quality (NDCG@5)
              </span>
              <span className="text-2xl font-black text-amber-400">
                {mlMetrics.recommendation_ranking?.['ndcg@5']}
              </span>
              <p className="text-[10px] text-slate-500 mt-1">Normalized Discounted Gain</p>
            </div>

            <div className="p-4 bg-slate-900/80 rounded-2xl border border-slate-800">
              <span className="text-[11px] font-bold text-slate-400 uppercase block mb-1">
                Skill Extraction F1-Score
              </span>
              <span className="text-2xl font-black text-emerald-400">
                {(mlMetrics.skill_extraction?.f1_score * 100).toFixed(1)}%
              </span>
              <p className="text-[10px] text-slate-500 mt-1">
                Precision: {(mlMetrics.skill_extraction?.precision * 100).toFixed(1)}%
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Jobs by Category */}
        <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 space-y-4">
          <h3 className="font-bold text-white text-base">Job Postings by Category</h3>
          <p className="text-xs text-slate-400">Distribution of available positions across categories</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoriesChart}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                >
                  {categoriesChart.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Most Required Skills */}
        <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 space-y-4">
          <h3 className="font-bold text-white text-base">Most Required Skills Across Dataset</h3>
          <p className="text-xs text-slate-400">Top 10 in-demand technical competencies</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={skillsChart} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis dataKey="skill" type="category" tick={{ fill: '#94a3b8', fontSize: 11 }} width={80} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                />
                <Bar dataKey="count" fill="#6366f1" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Users Table */}
      <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="font-bold text-white text-base">Recently Registered Candidates</h3>
          <Link to="/admin/users" className="text-xs font-semibold text-amber-400 hover:underline">
            Manage All Users &rarr;
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-slate-400 border-b border-slate-800">
                <th className="pb-3 font-semibold">User</th>
                <th className="pb-3 font-semibold">Email</th>
                <th className="pb-3 font-semibold">Role</th>
                <th className="pb-3 font-semibold">Registered</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {recentUsers.map((u) => (
                <tr key={u.id} className="hover:bg-slate-900/50">
                  <td className="py-3 font-bold text-white">{u.full_name}</td>
                  <td className="py-3 text-slate-300 font-mono">{u.email}</td>
                  <td className="py-3">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                        u.role === 'admin'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 text-slate-400">
                    {u.created_at ? new Date(u.created_at).toLocaleDateString() : 'N/A'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
