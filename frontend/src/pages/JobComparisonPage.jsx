import React, { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  GitCompare,
  CheckCircle2,
  AlertCircle,
  Briefcase,
  MapPin,
  Clock,
  Sparkles,
  ArrowRight,
  Compass
} from 'lucide-react';
import { Link } from 'react-router-dom';

const JobComparisonPage = () => {
  const [jobsList, setJobsList] = useState([]);
  const [jobId1, setJobId1] = useState('');
  const [jobId2, setJobId2] = useState('');
  const [loading, setLoading] = useState(false);
  const [comparison, setComparison] = useState(null);

  // Fetch all jobs for dropdown selectors
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await api.get('/jobs?limit=50');
        if (res.data.success) {
          const list = res.data.data.jobs || [];
          setJobsList(list);
          if (list.length >= 2) {
            setJobId1(list[0].id);
            setJobId2(list[1].id);
          }
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchJobs();
  }, []);

  const handleRunComparison = async () => {
    if (!jobId1 || !jobId2) {
      toast.error('Please select two jobs to compare.');
      return;
    }
    if (jobId1 === jobId2) {
      toast.error('Please select two distinct jobs.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/jobs/compare', {
        job_id_1: jobId1,
        job_id_2: jobId2
      });
      if (res.data.success) {
        setComparison(res.data.data);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Comparison failed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (jobId1 && jobId2 && jobId1 !== jobId2) {
      handleRunComparison();
    }
  }, [jobId1, jobId2]);

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-semibold mb-2">
          <GitCompare size={14} />
          <span>Side-by-Side Role Matrix</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
          Job Comparison Analyzer
        </h1>
        <p className="text-slate-600 text-sm mt-1">
          Evaluate required skills, match percentages, experience levels, and missing gaps side-by-side.
        </p>
      </div>

      {/* Selectors Bar */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-2xs">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Select First Job Position
            </label>
            <select
              value={jobId1}
              onChange={(e) => setJobId1(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 font-semibold text-slate-800"
            >
              {jobsList.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title} &bull; {j.company}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Select Second Job Position
            </label>
            <select
              value={jobId2}
              onChange={(e) => setJobId2(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 font-semibold text-slate-800"
            >
              {jobsList.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title} &bull; {j.company}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Comparison Matrix */}
      {loading ? (
        <div className="h-96 bg-slate-200/70 rounded-3xl animate-pulse"></div>
      ) : comparison ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Job A */}
            <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/80 shadow-2xs space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[10px] font-black uppercase text-brand-600 tracking-wider">Role Option A</span>
                  <h3 className="text-xl font-black text-slate-900 mt-0.5">{comparison.job_a.title}</h3>
                  <p className="text-xs font-semibold text-slate-500">{comparison.job_a.company}</p>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-black text-brand-600">{comparison.job_a.match_percentage}%</span>
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">Skill Match</span>
                </div>
              </div>

              {/* Meta items */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 bg-slate-50 rounded-xl">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Location</span>
                  <span className="font-bold text-slate-800">{comparison.job_a.location}</span>
                </div>
                <div className="p-2.5 bg-slate-50 rounded-xl">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Experience</span>
                  <span className="font-bold text-slate-800">{comparison.job_a.experience}</span>
                </div>
                <div className="p-2.5 bg-slate-50 rounded-xl">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Employment</span>
                  <span className="font-bold text-slate-800">{comparison.job_a.employment_type}</span>
                </div>
                <div className="p-2.5 bg-slate-50 rounded-xl">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Salary</span>
                  <span className="font-bold text-emerald-700">{comparison.job_a.salary}</span>
                </div>
              </div>

              {/* Matched skills */}
              <div>
                <span className="text-xs font-bold text-emerald-700 block mb-1.5 flex items-center space-x-1">
                  <CheckCircle2 size={14} />
                  <span>Your Matched Skills ({comparison.job_a.matched_skills.length})</span>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {comparison.job_a.matched_skills.map((s) => (
                    <span key={s} className="px-2 py-0.5 text-xs bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-md font-medium">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              {/* Missing skills */}
              <div>
                <span className="text-xs font-bold text-rose-700 block mb-1.5 flex items-center space-x-1">
                  <AlertCircle size={14} />
                  <span>Missing Skills ({comparison.job_a.missing_skills.length})</span>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {comparison.job_a.missing_skills.map((s) => (
                    <span key={s} className="px-2 py-0.5 text-xs bg-rose-50 text-rose-800 border border-rose-200 rounded-md font-medium">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100">
                <Link
                  to={`/skill-gap/${comparison.job_a.id}`}
                  className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition flex items-center justify-center space-x-1.5"
                >
                  <Compass size={14} />
                  <span>Full Skill Gap for Role A</span>
                </Link>
              </div>
            </div>

            {/* Job B */}
            <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/80 shadow-2xs space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[10px] font-black uppercase text-indigo-600 tracking-wider">Role Option B</span>
                  <h3 className="text-xl font-black text-slate-900 mt-0.5">{comparison.job_b.title}</h3>
                  <p className="text-xs font-semibold text-slate-500">{comparison.job_b.company}</p>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-black text-indigo-600">{comparison.job_b.match_percentage}%</span>
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">Skill Match</span>
                </div>
              </div>

              {/* Meta items */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 bg-slate-50 rounded-xl">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Location</span>
                  <span className="font-bold text-slate-800">{comparison.job_b.location}</span>
                </div>
                <div className="p-2.5 bg-slate-50 rounded-xl">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Experience</span>
                  <span className="font-bold text-slate-800">{comparison.job_b.experience}</span>
                </div>
                <div className="p-2.5 bg-slate-50 rounded-xl">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Employment</span>
                  <span className="font-bold text-slate-800">{comparison.job_b.employment_type}</span>
                </div>
                <div className="p-2.5 bg-slate-50 rounded-xl">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Salary</span>
                  <span className="font-bold text-emerald-700">{comparison.job_b.salary}</span>
                </div>
              </div>

              {/* Matched skills */}
              <div>
                <span className="text-xs font-bold text-emerald-700 block mb-1.5 flex items-center space-x-1">
                  <CheckCircle2 size={14} />
                  <span>Your Matched Skills ({comparison.job_b.matched_skills.length})</span>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {comparison.job_b.matched_skills.map((s) => (
                    <span key={s} className="px-2 py-0.5 text-xs bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-md font-medium">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              {/* Missing skills */}
              <div>
                <span className="text-xs font-bold text-rose-700 block mb-1.5 flex items-center space-x-1">
                  <AlertCircle size={14} />
                  <span>Missing Skills ({comparison.job_b.missing_skills.length})</span>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {comparison.job_b.missing_skills.map((s) => (
                    <span key={s} className="px-2 py-0.5 text-xs bg-rose-50 text-rose-800 border border-rose-200 rounded-md font-medium">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100">
                <Link
                  to={`/skill-gap/${comparison.job_b.id}`}
                  className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition flex items-center justify-center space-x-1.5"
                >
                  <Compass size={14} />
                  <span>Full Skill Gap for Role B</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Overlapping Skills Banner */}
          {comparison.common_skills?.length > 0 && (
            <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-2">
                Common Skills Shared by Both Positions:
              </span>
              <div className="flex flex-wrap gap-2">
                {comparison.common_skills.map((s) => (
                  <span key={s} className="px-3 py-1 bg-brand-50 text-brand-700 border border-brand-200 rounded-xl text-xs font-semibold">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
};

export default JobComparisonPage;
