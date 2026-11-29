import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import WorkflowFlowBar from '../components/WorkflowFlowBar';
import {
  Briefcase,
  Compass,
  FileText,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  ArrowRight,
  Sparkles,
  ExternalLink,
  Target,
  Zap,
  BookOpen,
  MapPin,
  Clock,
  Award,
  Layers,
  ChevronRight
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell
} from 'recharts';

const DashboardPage = () => {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [careers, setCareers] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [profRes, recRes, careerRes] = await Promise.all([
          api.get('/profile'),
          api.get('/recommendations?top_n=6'),
          api.get('/career/recommendations')
        ]);

        if (profRes.data.success) {
          setProfileData(profRes.data.data);
        }
        if (recRes.data.success) {
          setRecommendations(recRes.data.data.recommendations || []);
        }
        if (careerRes.data.success) {
          setCareers(careerRes.data.data.careers?.slice(0, 3) || []);
        }
      } catch (err) {
        console.error('Error loading dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const completionPct = profileData?.completion_percentage || 20;
  const skillsCount = profileData?.skills?.length || 0;
  const bestMatch = recommendations.length > 0 ? recommendations[0] : null;

  // Chart data from recommendations
  const matchChartData = recommendations.map((r) => ({
    name: r.title.length > 14 ? r.title.slice(0, 14) + '...' : r.title,
    match: r.match_percentage,
    fullTitle: r.title,
    company: r.company
  }));

  const cleanSkills = (list) => {
    if (!list) return [];
    const out = [];
    list.forEach((item) => {
      if (typeof item === 'string') {
        item.split(/[;,]/).forEach((s) => {
          const t = s.trim();
          if (t && !out.includes(t)) out.push(t);
        });
      }
    });
    return out;
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-14 bg-slate-200/70 rounded-2xl w-full"></div>
        <div className="h-44 bg-slate-200/80 rounded-3xl w-full"></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 bg-slate-200/70 rounded-2xl"></div>
          ))}
        </div>
        <div className="h-72 bg-slate-200/60 rounded-3xl"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Visual Workflow Pipeline Stepper */}
      <WorkflowFlowBar currentStep="jobs" />

      {/* Hero Welcome & Profile Status Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-600 to-violet-700 p-6 md:p-8 text-white shadow-xl shadow-indigo-600/15">
        {/* Subtle decorative circles */}
        <div className="absolute -right-12 -top-12 w-64 h-64 rounded-full bg-white/10 blur-2xl pointer-events-none"></div>
        <div className="absolute right-48 -bottom-16 w-56 h-56 rounded-full bg-indigo-400/20 blur-xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-xl">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold text-white/95 border border-white/20">
              <Sparkles size={14} className="text-amber-300" />
              <span>Real Machine Learning Engine Active &bull; 400 Jobs Indexed</span>
            </div>

            <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white leading-tight">
              Welcome back, {user?.full_name || 'Job Seeker'}! 👋
            </h1>

            <p className="text-sm text-indigo-100 leading-relaxed">
              Your profile is matched dynamically against 400 verified openings across Pakistan using TF-IDF feature vectorization and Cosine Similarity ranking.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/recommendations"
                className="px-5 py-2.5 bg-white text-indigo-700 hover:bg-indigo-50 font-bold rounded-xl text-xs transition shadow-md flex items-center space-x-2"
              >
                <Briefcase size={15} />
                <span>Explore Top Matches ({recommendations.length})</span>
              </Link>
              {bestMatch?.job_id && (
                <Link
                  to={`/skill-gap/${bestMatch.job_id}`}
                  className="px-4 py-2.5 bg-indigo-500/40 hover:bg-indigo-500/60 text-white font-bold rounded-xl text-xs border border-white/20 transition flex items-center space-x-1.5"
                >
                  <Compass size={15} />
                  <span>Analyze Gap for #{1} Match &rarr;</span>
                </Link>
              )}
            </div>
          </div>

          {/* Profile Completion Dial Card */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/20 flex flex-col justify-between w-full lg:w-72 shrink-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white/90 uppercase tracking-wider">Profile Strength</span>
              <span className="text-xs font-extrabold px-2 py-0.5 rounded-full bg-white/20 text-white">
                {completionPct}% Complete
              </span>
            </div>

            <div className="w-full bg-white/20 rounded-full h-2.5 my-3 overflow-hidden">
              <div
                className="bg-gradient-to-r from-emerald-400 to-teal-300 h-2.5 rounded-full transition-all duration-700"
                style={{ width: `${completionPct}%` }}
              ></div>
            </div>

            <div className="flex items-center justify-between text-xs text-white/80">
              <span>{skillsCount} Skills Added</span>
              <Link to="/profile" className="text-amber-300 font-bold hover:underline flex items-center space-x-1">
                <span>Edit Profile</span>
                <ChevronRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Metric Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md hover:border-indigo-200 transition-all duration-300 group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Recommended Jobs</span>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Briefcase size={20} />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-slate-900">{recommendations.length}</span>
            <span className="text-xs text-slate-500 font-medium ml-2">from 400 total</span>
          </div>
          <div className="mt-2 flex items-center text-[11px] text-blue-600 font-semibold">
            <span>Ranked by TF-IDF similarity</span>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md hover:border-indigo-200 transition-all duration-300 group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Top Match Score</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Target size={20} />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-emerald-600">
              {bestMatch ? `${bestMatch.match_percentage}%` : 'N/A'}
            </span>
            <span className="text-xs text-slate-500 font-medium ml-2">
              {bestMatch ? bestMatch.title.slice(0, 16) : 'Calculating'}
            </span>
          </div>
          <div className="mt-2 flex items-center text-[11px] text-emerald-600 font-semibold">
            <span>Highest vector alignment</span>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md hover:border-indigo-200 transition-all duration-300 group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Matched Skills</span>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <CheckCircle2 size={20} />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-slate-900">
              {bestMatch?.matched_skills?.length || skillsCount}
            </span>
            <span className="text-xs text-slate-500 font-medium ml-2">verified skills</span>
          </div>
          <div className="mt-2 flex items-center text-[11px] text-indigo-600 font-semibold">
            <span>Ready for target roles</span>
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md hover:border-indigo-200 transition-all duration-300 group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Skill Gap Roadmap</span>
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <AlertCircle size={20} />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-rose-600">
              {bestMatch?.missing_skills?.length || 0}
            </span>
            <span className="text-xs text-slate-500 font-medium ml-2">skills to acquire</span>
          </div>
          <div className="mt-2 flex items-center text-[11px] text-rose-600 font-semibold">
            <Link to="/learning-roadmap" className="hover:underline flex items-center space-x-1">
              <span>View Learning Modules &rarr;</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Grid: ML Match Chart + Recommended Career Roles */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ML Match Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Content Similarity Distribution</h2>
              <p className="text-xs text-slate-500">Cosine similarity score (%) across your top matching job vectors</p>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200">
              TF-IDF Top 6
            </span>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={matchChartData} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  angle={-15}
                  textAnchor="end"
                  interval={0}
                />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-slate-900 text-white p-3 rounded-xl text-xs shadow-xl space-y-1">
                          <p className="font-bold text-white">{data.fullTitle}</p>
                          <p className="text-slate-400">{data.company}</p>
                          <p className="text-emerald-400 font-extrabold text-sm">{data.match}% Match</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="match" radius={[8, 8, 0, 0]}>
                  {matchChartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={index === 0 ? '#4f46e5' : index === 1 ? '#6366f1' : '#818cf8'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Career Paths Card */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-2xs space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <Sparkles size={18} className="text-amber-500" />
                <h3 className="font-bold text-sm text-slate-900">Career Trajectory</h3>
              </div>
              <Link to="/career-paths" className="text-xs font-bold text-indigo-600 hover:underline">
                View All &rarr;
              </Link>
            </div>

            <p className="text-xs text-slate-500 mt-2">
              Based on your verified skills, these career tracks offer the highest long-term market synergy:
            </p>

            <div className="mt-4 space-y-3">
              {careers.map((career, idx) => (
                <div
                  key={career.title}
                  className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70 hover:border-indigo-300 transition group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 group-hover:text-indigo-600 transition">
                      {career.title}
                    </span>
                    <span className="text-xs font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-100">
                      {career.match_score || career.match_percentage || 85}%
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">{career.reason}</p>
                </div>
              ))}
            </div>
          </div>

          <Link
            to="/learning-roadmap"
            className="w-full py-2.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm transition flex items-center justify-center space-x-2"
          >
            <BookOpen size={14} />
            <span>Open Learning Roadmap</span>
          </Link>
        </div>
      </div>

      {/* Recent Recommendations Preview */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Top Recommended Positions</h2>
            <p className="text-xs text-slate-500">Real vacancies in Pakistan matching your background</p>
          </div>
          <Link
            to="/recommendations"
            className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center space-x-1"
          >
            <span>View All 30+ Positions</span>
            <ChevronRight size={15} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recommendations.slice(0, 3).map((job) => (
            <div
              key={job.title + job.company}
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md hover:border-indigo-200 transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {job.match_percentage}% Match
                  </span>
                  <span className="text-[11px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                    {job.employment_type || 'Full-time'}
                  </span>
                </div>

                <h3 className="font-bold text-slate-900 text-sm group-hover:text-indigo-600 transition line-clamp-1">
                  {job.title}
                </h3>
                <p className="text-xs text-slate-500 font-medium mt-0.5">{job.company}</p>

                <div className="flex items-center space-x-3 text-[11px] text-slate-500 mt-2.5">
                  <span className="flex items-center space-x-1">
                    <MapPin size={12} className="text-slate-400" />
                    <span>{job.location}</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <Clock size={12} className="text-slate-400" />
                    <span>{job.experience}</span>
                  </span>
                </div>

                {/* Skills tags preview */}
                <div className="flex flex-wrap gap-1 mt-3">
                  {cleanSkills(job.matched_skills).slice(0, 3).map((s) => (
                    <span
                      key={s}
                      className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-medium"
                    >
                      {s}
                    </span>
                  ))}
                  {cleanSkills(job.missing_skills).slice(0, 2).map((s) => (
                    <span
                      key={s}
                      className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-medium"
                    >
                      +{s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                {job.job_id && (
                  <>
                    <Link
                      to={`/jobs/${job.job_id}`}
                      className="flex-1 py-1.5 px-3 text-center text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-xl transition border border-slate-200"
                    >
                      Details
                    </Link>
                    <Link
                      to={`/skill-gap/${job.job_id}`}
                      className="flex-1 py-1.5 px-3 text-center text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-2xs transition"
                    >
                      Skill Gap
                    </Link>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
