import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  Compass,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  ArrowRight,
  ExternalLink,
  Sparkles,
  TrendingUp,
  Layers,
  Award
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip
} from 'recharts';

const SkillGapPage = () => {
  const { id } = useParams();
  const [jobId, setJobId] = useState(id || '');
  const [jobsList, setJobsList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [gapData, setGapData] = useState(null);

  // Fetch available jobs for selector dropdown
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await api.get('/jobs?limit=50');
        if (res.data.success) {
          const list = res.data.data.jobs || [];
          setJobsList(list);
          if (!jobId && list.length > 0) {
            setJobId(list[0].id);
          }
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchJobs();
  }, []);

  // Fetch or analyze skill gap when jobId changes
  useEffect(() => {
    if (!jobId) return;

    const runAnalysis = async () => {
      setLoading(true);
      try {
        const res = await api.post('/skill-gap/analyze', { job_id: jobId });
        if (res.data.success) {
          setGapData(res.data.data);
        }
      } catch (err) {
        toast.error('Could not compute skill gap for this position.');
      } finally {
        setLoading(false);
      }
    };

    runAnalysis();
  }, [jobId]);

  const matchPct = gapData?.gap_analysis?.skill_match_percentage || 0;
  const matchedSkills = gapData?.gap_analysis?.matched_skills || [];
  const missingSkills = gapData?.gap_analysis?.missing_skills || [];
  const roadmap = gapData?.learning_roadmap || [];

  const pieData = [
    { name: 'Matched Skills', value: matchedSkills.length, color: '#10b981' },
    { name: 'Missing Skills', value: missingSkills.length, color: '#f43f5e' }
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-semibold mb-2">
            <Compass size={14} />
            <span>Gap Analysis & Roadmap Engine</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            Skill Gap Analyzer
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Compare your profile skills against target job requirements to isolate missing competencies.
          </p>
        </div>

        {/* Job selector dropdown */}
        <div className="w-full md:w-72">
          <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
            Selected Target Role
          </label>
          <select
            value={jobId}
            onChange={(e) => setJobId(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 shadow-2xs font-semibold text-slate-800"
          >
            {jobsList.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title} &bull; {j.company}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="space-y-6 animate-pulse">
          <div className="h-44 bg-slate-200/80 rounded-3xl"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="h-64 bg-slate-200/70 rounded-3xl"></div>
            <div className="h-64 bg-slate-200/70 rounded-3xl"></div>
          </div>
        </div>
      ) : gapData ? (
        <>
          {/* Main Summary Metric Card */}
          <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/80 shadow-2xs">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="space-y-3 max-w-lg">
                <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">
                  Target Position
                </span>
                <h2 className="text-xl md:text-2xl font-black text-slate-900 leading-tight">
                  {gapData.job.title}
                </h2>
                <p className="text-sm text-slate-600 font-medium">
                  {gapData.job.company} &bull; {gapData.job.location} &bull; {gapData.job.experience}
                </p>

                {/* Formula note */}
                <p className="text-xs text-slate-400 font-mono pt-1">
                  Skill Match % = ({matchedSkills.length} Matched / {gapData.gap_analysis.total_required} Total Required) &times; 100 = {matchPct}%
                </p>
              </div>

              {/* Progress and Chart */}
              <div className="flex items-center space-x-6 bg-slate-50 p-4 rounded-2xl border border-slate-100 shrink-0">
                <div className="w-24 h-24 relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        dataKey="value"
                        innerRadius={28}
                        outerRadius={40}
                        paddingAngle={4}
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-1">
                  <span className="text-3xl font-black text-slate-900">{matchPct}%</span>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Skill Alignment</p>
                  <div className="flex items-center space-x-3 text-[11px] pt-1">
                    <span className="flex items-center space-x-1 text-emerald-600 font-semibold">
                      <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                      <span>{matchedSkills.length} Matched</span>
                    </span>
                    <span className="flex items-center space-x-1 text-rose-600 font-semibold">
                      <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                      <span>{missingSkills.length} Missing</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Progress bar */}
            <div className="mt-6 pt-5 border-t border-slate-100">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-1.5">
                <span>Required Skill Coverage</span>
                <span>{matchPct}% complete</span>
              </div>
              <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-brand-600 via-indigo-600 to-emerald-500 h-full rounded-full transition-all duration-700"
                  style={{ width: `${matchPct}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Matched vs Missing Skills Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Matched Skills */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-2xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center space-x-2 text-emerald-700 font-bold text-sm">
                  <CheckCircle2 size={18} />
                  <span>Matched Skills ({matchedSkills.length})</span>
                </div>
                <span className="text-xs bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full font-semibold border border-emerald-200">
                  Verified
                </span>
              </div>

              {matchedSkills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {matchedSkills.map((s) => (
                    <span
                      key={s}
                      className="px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200/90 rounded-xl text-xs font-semibold flex items-center space-x-1 capitalize"
                    >
                      <CheckCircle2 size={13} className="text-emerald-600" />
                      <span>{s}</span>
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic py-2">
                  No direct skill matches found for this role yet.
                </p>
              )}
            </div>

            {/* Missing Skills */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-2xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center space-x-2 text-rose-700 font-bold text-sm">
                  <AlertCircle size={18} />
                  <span>Missing Skills to Acquire ({missingSkills.length})</span>
                </div>
                <span className="text-xs bg-rose-50 text-rose-700 px-2.5 py-0.5 rounded-full font-semibold border border-rose-200">
                  Target Gap
                </span>
              </div>

              {missingSkills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {missingSkills.map((s) => (
                    <span
                      key={s}
                      className="px-3 py-1 bg-rose-50 text-rose-800 border border-rose-200/90 rounded-xl text-xs font-semibold flex items-center space-x-1 capitalize"
                    >
                      <AlertCircle size={13} className="text-rose-600" />
                      <span>{s}</span>
                    </span>
                  ))}
                </div>
              ) : (
                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-800 font-semibold">
                  Congratulations! You possess all required technical skills for this position.
                </div>
              )}
            </div>
          </div>

          {/* Suggested Learning Roadmap for this Role */}
          {roadmap.length > 0 && (
            <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/80 shadow-2xs space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-bold text-slate-900 text-base flex items-center space-x-2">
                    <BookOpen size={18} className="text-brand-600" />
                    <span>Curated Learning Roadmap for Missing Skills</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Recommended free official documentation and courses to close your skill gap
                  </p>
                </div>
                <Link
                  to="/learning-roadmap"
                  className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center space-x-1"
                >
                  <span>Full Roadmap</span>
                  <ArrowRight size={14} />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {roadmap.map((item) => (
                  <div
                    key={item.skill_name}
                    className="p-4 rounded-2xl border border-slate-200/80 hover:border-brand-300 transition space-y-3 bg-slate-50/50"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 text-sm">{item.skill_name}</span>
                      <span
                        className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                          item.priority === 'High'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {item.priority} Priority
                      </span>
                    </div>

                    <p className="text-xs text-slate-600">{item.description}</p>

                    <div>
                      <span className="text-[11px] font-bold text-slate-700 block mb-1">Key Topics:</span>
                      <ul className="list-disc list-inside text-[11px] text-slate-600 space-y-0.5">
                        {item.suggested_topics.slice(0, 3).map((t, idx) => (
                          <li key={idx} className="truncate">{t}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-2 border-t border-slate-200/60">
                      <span className="text-[11px] font-bold text-slate-700 block mb-1">Verified Free Resources:</span>
                      <div className="space-y-1">
                        {item.resources.slice(0, 2).map((res, idx) => (
                          <a
                            key={idx}
                            href={res.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-brand-600 hover:text-brand-800 flex items-center space-x-1 truncate font-medium hover:underline"
                          >
                            <ExternalLink size={12} className="shrink-0" />
                            <span className="truncate">{res.title}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      ) : null}
    </div>
  );
};

export default SkillGapPage;
