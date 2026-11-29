import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import WorkflowFlowBar from '../components/WorkflowFlowBar';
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
  Award,
  ChevronRight,
  Briefcase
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

  // Keep jobId in sync with URL params
  useEffect(() => {
    if (id) {
      setJobId(String(id));
    }
  }, [id]);

  // Fetch available jobs for selector dropdown
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await api.get('/jobs?limit=50');
        if (res.data.success) {
          const list = res.data.data.jobs || [];
          setJobsList(list);
          if (!jobId && !id && list.length > 0) {
            setJobId(String(list[0].id));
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
    { name: 'Matched Competencies', value: matchedSkills.length, color: '#10b981' },
    { name: 'Missing Competencies', value: missingSkills.length, color: '#f43f5e' }
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Workflow Navigation */}
      <WorkflowFlowBar currentStep="gap" />

      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold mb-2 border border-indigo-200">
            <Compass size={14} className="text-indigo-600" />
            <span>Automated Skill Gap & Competency Analysis</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
            Skill Gap Analyzer
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Compare your profile skills against target job requirements to isolate missing competencies.
          </p>
        </div>

        {/* Job selector dropdown */}
        <div className="w-full md:w-80">
          <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
            Select Target Job Opening
          </label>
          <select
            value={jobId ? String(jobId) : ''}
            onChange={(e) => setJobId(e.target.value)}
            className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-200 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 shadow-2xs"
          >
            {jobsList.map((j) => (
              <option key={j.id} value={String(j.id)}>
                {j.title} — {j.company}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="space-y-6 animate-pulse">
          <div className="h-44 bg-slate-200/80 rounded-3xl"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="h-64 bg-slate-200/60 rounded-3xl"></div>
            <div className="h-64 bg-slate-200/60 rounded-3xl"></div>
          </div>
        </div>
      ) : gapData ? (
        <>
          {/* Target Job Summary & Skill Match Score Banner */}
          <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/80 shadow-2xs space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Target Position</span>
                <h2 className="text-xl md:text-2xl font-black text-slate-900 mt-1">{gapData.job?.title}</h2>
                <p className="text-xs font-semibold text-slate-500 mt-0.5">
                  {gapData.job?.company} &bull; {gapData.job?.location}
                </p>
              </div>

              {/* Match Score Gauge Dial */}
              <div className="flex items-center space-x-4 bg-slate-50 p-4 rounded-2xl border border-slate-100 shrink-0">
                <div className="text-right">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Skill Match</span>
                  <span className="text-2xl md:text-3xl font-black text-slate-900 leading-tight">
                    {matchPct}%
                  </span>
                  <span className="text-[11px] text-slate-500 block">
                    {matchedSkills.length} of {matchedSkills.length + missingSkills.length} skills
                  </span>
                </div>

                <div className="w-16 h-16 shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        dataKey="value"
                        innerRadius={20}
                        outerRadius={28}
                        stroke="none"
                        startAngle={90}
                        endAngle={-270}
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span>Skill Alignment Progress</span>
                <span>{matchPct}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 h-3 rounded-full transition-all duration-700"
                  style={{ width: `${matchPct}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Matched vs Missing Skills Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Matched Skills Box */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-2xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center space-x-2 text-emerald-700">
                  <CheckCircle2 size={18} />
                  <h3 className="font-bold text-sm text-slate-900">
                    Matched Skills ({matchedSkills.length})
                  </h3>
                </div>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  Verified
                </span>
              </div>

              {matchedSkills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {matchedSkills.map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200/80 rounded-xl text-xs font-bold capitalize flex items-center space-x-1.5"
                    >
                      <CheckCircle2 size={13} className="text-emerald-600" />
                      <span>{skill}</span>
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">No direct skill overlap detected yet.</p>
              )}
            </div>

            {/* Missing Skills Box */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-2xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center space-x-2 text-rose-600">
                  <AlertCircle size={18} />
                  <h3 className="font-bold text-sm text-slate-900">
                    Missing Competencies ({missingSkills.length})
                  </h3>
                </div>
                <span className="text-xs font-bold text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-200">
                  Required
                </span>
              </div>

              {missingSkills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {missingSkills.map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-1.5 bg-rose-50 text-rose-800 border border-rose-200/80 rounded-xl text-xs font-bold capitalize flex items-center space-x-1.5"
                    >
                      <AlertCircle size={13} className="text-rose-500" />
                      <span>{skill}</span>
                    </span>
                  ))}
                </div>
              ) : (
                <div className="p-4 bg-emerald-50 rounded-2xl text-emerald-800 text-xs font-semibold">
                  🎉 Fantastic! You meet 100% of the required technical skills for this job.
                </div>
              )}
            </div>
          </div>

          {/* Learning Roadmap CTA Banner (Flow Connection) */}
          {missingSkills.length > 0 && (
            <div className="bg-gradient-to-r from-blue-700 via-indigo-600 to-violet-700 text-white p-6 md:p-8 rounded-3xl shadow-xl shadow-indigo-600/15 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold">
                  <BookOpen size={14} className="text-amber-300" />
                  <span>Next Step in Workflow</span>
                </div>
                <h3 className="text-xl font-bold">Ready to Bridge this Competency Gap?</h3>
                <p className="text-xs text-indigo-100 max-w-xl">
                  We have generated a personalized step-by-step learning roadmap with free real resources from Coursera, Kaggle, freeCodeCamp, and MDN for your missing skills.
                </p>
              </div>

              <Link
                to="/learning-roadmap"
                className="px-6 py-3 bg-white text-indigo-700 hover:bg-indigo-50 font-bold rounded-xl text-xs transition shadow-md flex items-center space-x-2 shrink-0"
              >
                <span>View Learning Roadmap</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          )}
        </>
      ) : null}
    </div>
  );
};

export default SkillGapPage;
