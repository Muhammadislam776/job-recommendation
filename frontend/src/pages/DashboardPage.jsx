import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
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
  BookOpen
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  AreaChart,
  Area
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
    name: r.title.length > 15 ? r.title.slice(0, 15) + '...' : r.title,
    match: r.match_percentage,
    fullTitle: r.title,
    company: r.company
  }));

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-28 bg-slate-200/80 rounded-2xl w-full"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 bg-slate-200/70 rounded-2xl"></div>
          ))}
        </div>
        <div className="h-72 bg-slate-200/60 rounded-2xl"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome & Profile Completion Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-600 via-indigo-600 to-indigo-700 p-6 md:p-8 text-white shadow-lg shadow-brand-500/15">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold">
              <Sparkles size={14} className="text-amber-300" />
              <span>Machine Learning Job Intelligence Active</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Welcome back, {user?.full_name}!
            </h1>
            <p className="text-brand-100 text-sm leading-relaxed">
              Your profile is matched against real-time job listings using TF-IDF feature vectors. 
              Upload your latest resume to refine your match score.
            </p>
          </div>

          {/* Profile Completion Box */}
          <div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl w-full md:w-72 shrink-0">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-white">Profile Strength</span>
              <span className="text-sm font-black text-amber-300">{completionPct}%</span>
            </div>
            <div className="w-full bg-black/20 h-2.5 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-amber-300 to-emerald-400 h-full rounded-full transition-all duration-700"
                style={{ width: `${completionPct}%` }}
              ></div>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-brand-100">
              <span>{skillsCount} Skills Registered</span>
              <Link to="/profile" className="font-semibold underline hover:text-white transition">
                Complete &rarr;
              </Link>
            </div>
          </div>
        </div>

        {/* Decorative background circle */}
        <div className="absolute -right-10 -bottom-10 w-64 h-64 rounded-full bg-white/5 pointer-events-none"></div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Top Match</span>
            <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
              <Target size={18} />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-slate-900">{bestMatch ? `${bestMatch.match_percentage}%` : 'N/A'}</span>
            <p className="text-xs text-slate-500 mt-1 truncate">{bestMatch ? bestMatch.title : 'Configure your profile'}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Recommended Jobs</span>
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Briefcase size={18} />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-slate-900">{recommendations.length}</span>
            <p className="text-xs text-slate-500 mt-1">High-confidence openings</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Active Skills</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 size={18} />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-slate-900">{skillsCount}</span>
            <p className="text-xs text-slate-500 mt-1">Extracted & verified</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Missing Skills Target</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <AlertCircle size={18} />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-slate-900">
              {bestMatch?.missing_skills ? bestMatch.missing_skills.length : 0}
            </span>
            <p className="text-xs text-slate-500 mt-1">For top matching role</p>
          </div>
        </div>
      </div>

      {/* Main Grid: Chart & Best Match Spotlight */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Match Scores Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-slate-900 text-base">ML Recommendation Match Distribution</h3>
              <p className="text-xs text-slate-500">Vector cosine similarity percentage across top opportunities</p>
            </div>
            <Link
              to="/recommendations"
              className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center space-x-1"
            >
              <span>View All</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {matchChartData.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={matchChartData} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                  />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const d = payload[0].payload;
                        return (
                          <div className="bg-slate-900 text-white p-3 rounded-xl text-xs shadow-xl border border-slate-800">
                            <p className="font-bold text-sm text-brand-300">{d.fullTitle}</p>
                            <p className="text-slate-400 mt-0.5">{d.company}</p>
                            <p className="mt-2 text-emerald-400 font-bold">Match Score: {d.match}%</p>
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
                        fill={index === 0 ? '#4f46e5' : '#818cf8'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-slate-400">
              <Briefcase size={36} className="mb-2 opacity-50" />
              <p className="text-sm">No recommendations generated yet.</p>
              <Link to="/profile" className="mt-3 text-xs font-semibold text-brand-600 hover:underline">
                Add skills in profile to trigger ML ranking
              </Link>
            </div>
          )}
        </div>

        {/* Best Match Spotlight Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 text-brand-600 text-xs font-bold uppercase tracking-wider mb-3">
              <Zap size={16} />
              <span>Highest Match Opportunity</span>
            </div>

            {bestMatch ? (
              <div className="space-y-4">
                <div>
                  <h4 className="text-lg font-bold text-slate-900 leading-snug">{bestMatch.title}</h4>
                  <p className="text-sm font-medium text-slate-600 mt-0.5">{bestMatch.company} &bull; {bestMatch.location}</p>
                </div>

                <div className="p-3 bg-brand-50/60 rounded-xl border border-brand-100 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-brand-800 font-semibold block">Composite Match</span>
                    <span className="text-xs text-brand-600 font-medium">TF-IDF Vector Score</span>
                  </div>
                  <span className="text-2xl font-black text-brand-700">{bestMatch.match_percentage}%</span>
                </div>

                <div>
                  <span className="text-xs font-bold text-slate-700 block mb-1.5">Matched Skills:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {bestMatch.matched_skills.slice(0, 4).map((s) => (
                      <span key={s} className="px-2 py-0.5 text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md font-medium">
                        {s}
                      </span>
                    ))}
                    {bestMatch.matched_skills.length > 4 && (
                      <span className="px-1.5 py-0.5 text-xs bg-slate-100 text-slate-600 rounded-md">
                        +{bestMatch.matched_skills.length - 4} more
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <span className="text-xs font-bold text-slate-700 block mb-1.5">Missing Skills to Learn:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {bestMatch.missing_skills.slice(0, 3).map((s) => (
                      <span key={s} className="px-2 py-0.5 text-xs bg-rose-50 text-rose-700 border border-rose-200 rounded-md font-medium">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-slate-400">
                <Target size={32} className="mx-auto mb-2 opacity-50" />
                <p className="text-sm">Complete your profile to see top match.</p>
              </div>
            )}
          </div>

          {bestMatch && bestMatch.job_id && (
            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-2">
              <Link
                to={`/skill-gap/${bestMatch.job_id}`}
                className="flex-1 py-2 px-3 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold text-center transition"
              >
                Analyze Skill Gap
              </Link>
              <Link
                to={`/jobs/${bestMatch.job_id}`}
                className="p-2 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl transition"
                title="View Full Job Details"
              >
                <ExternalLink size={16} />
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Career Pathways Preview & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Career Paths */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Recommended Career Paths</h3>
              <p className="text-xs text-slate-500">Based on your cumulative skillset foundation</p>
            </div>
            <Link to="/career-paths" className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center space-x-1">
              <span>View All Paths</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="space-y-3">
            {careers.map((c) => (
              <div
                key={c.title}
                className="p-4 rounded-xl border border-slate-200/80 hover:border-brand-300 hover:bg-brand-50/20 transition flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-slate-900 text-sm">{c.title}</span>
                    <span className="text-[10px] font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full">
                      {c.category}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 max-w-xl">{c.explanation}</p>
                </div>
                <div className="flex items-center space-x-3 shrink-0">
                  <span className="text-sm font-black text-brand-600">{c.match_percentage}% Match</span>
                  <Link
                    to="/career-paths"
                    className="p-1.5 text-slate-400 hover:text-brand-600 rounded-lg hover:bg-brand-50 transition"
                  >
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Action Shortcuts */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
          <h3 className="font-bold text-slate-900 text-base mb-2">Quick Navigation</h3>
          
          <Link
            to="/resume-analyzer"
            className="p-3.5 rounded-xl border border-slate-200 hover:border-brand-300 hover:bg-brand-50/30 flex items-center space-x-3 transition group"
          >
            <div className="w-10 h-10 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
              <FileText size={20} />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900 group-hover:text-brand-600 transition">Upload New Resume</p>
              <p className="text-[11px] text-slate-500">Extract skills with PDF NLP parser</p>
            </div>
          </Link>

          <Link
            to="/learning-roadmap"
            className="p-3.5 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 flex items-center space-x-3 transition group"
          >
            <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
              <BookOpen size={20} />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 transition">Learning Roadmap</p>
              <p className="text-[11px] text-slate-500">Free courses for missing skills</p>
            </div>
          </Link>

          <Link
            to="/compare"
            className="p-3.5 rounded-xl border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/30 flex items-center space-x-3 transition group"
          >
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
              <TrendingUp size={20} />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900 group-hover:text-emerald-600 transition">Compare Two Roles</p>
              <p className="text-[11px] text-slate-500">Evaluate requirements side-by-side</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
