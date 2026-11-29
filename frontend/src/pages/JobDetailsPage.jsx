import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import WorkflowFlowBar from '../components/WorkflowFlowBar';
import {
  Briefcase,
  MapPin,
  Clock,
  DollarSign,
  Compass,
  Bookmark,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Share2,
  Building2,
  Sparkles,
  GitCompare,
  ArrowRight
} from 'lucide-react';

const JobDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/jobs/${id}`);
        if (res.data.success) {
          setJob(res.data.data);
        }
      } catch (err) {
        toast.error('Could not load job details.');
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id]);

  const handleToggleSave = async () => {
    try {
      const res = await api.post(`/jobs/${id}/save`);
      if (res.data.success) {
        setSaved(res.data.saved);
        toast.success(res.data.message);
      }
    } catch (err) {
      toast.error('Failed to bookmark job.');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse max-w-4xl mx-auto">
        <div className="h-44 bg-slate-200/80 rounded-3xl"></div>
        <div className="h-96 bg-slate-200/60 rounded-3xl"></div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center max-w-lg mx-auto">
        <h2 className="text-lg font-bold text-slate-800">Job Not Found</h2>
        <p className="text-xs text-slate-500 mt-1">The job opening you are looking for may have been removed or updated.</p>
        <button
          onClick={() => navigate('/recommendations')}
          className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold"
        >
          Back to Recommendations
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Workflow Navigation */}
      <WorkflowFlowBar currentStep="jobs" />

      {/* Back button */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center space-x-1.5 text-xs font-bold text-slate-600 hover:text-indigo-600 transition"
        >
          <ArrowLeft size={15} />
          <span>Back to Recommendations</span>
        </button>

        <div className="flex items-center space-x-2">
          <Link
            to={`/compare?job1=${job.id}`}
            className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl shadow-2xs transition flex items-center space-x-1.5"
          >
            <GitCompare size={14} />
            <span>Compare with another job</span>
          </Link>
        </div>
      </div>

      {/* Main Job Header Card */}
      <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/80 shadow-2xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-violet-600 text-white font-black text-2xl flex items-center justify-center shadow-lg shadow-indigo-600/20 shrink-0">
              {job.company ? job.company[0].toUpperCase() : 'J'}
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-black text-slate-900 leading-snug">{job.title}</h1>
              <p className="text-sm font-semibold text-slate-600 flex items-center space-x-1.5 mt-0.5">
                <Building2 size={15} className="text-slate-400" />
                <span>{job.company}</span>
                <span className="text-slate-300">&bull;</span>
                <span className="text-indigo-600 font-bold">{job.category}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2.5">
            <button
              onClick={handleToggleSave}
              className={`p-2.5 rounded-xl border transition ${
                saved
                  ? 'bg-indigo-50 border-indigo-300 text-indigo-600'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
              title="Bookmark Job"
            >
              <Bookmark size={18} fill={saved ? 'currentColor' : 'none'} />
            </button>
            <Link
              to={`/skill-gap/${job.id}`}
              className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold rounded-xl shadow-md shadow-indigo-600/25 transition flex items-center space-x-1.5"
            >
              <Compass size={16} />
              <span>Analyze Skill Gap</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {/* Info badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-100 text-xs">
          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
            <span className="text-slate-400 block mb-0.5 font-medium">Location</span>
            <span className="font-bold text-slate-800 flex items-center space-x-1">
              <MapPin size={13} className="text-slate-400 shrink-0" />
              <span className="truncate">{job.location}</span>
            </span>
          </div>
          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
            <span className="text-slate-400 block mb-0.5 font-medium">Experience</span>
            <span className="font-bold text-slate-800 flex items-center space-x-1">
              <Clock size={13} className="text-slate-400 shrink-0" />
              <span>{job.experience}</span>
            </span>
          </div>
          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
            <span className="text-slate-400 block mb-0.5 font-medium">Employment Type</span>
            <span className="font-bold text-slate-800">{job.employment_type}</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
            <span className="text-slate-400 block mb-0.5 font-medium">Salary</span>
            <span className="font-bold text-emerald-700">{job.salary}</span>
          </div>
        </div>
      </div>

      {/* Description & Required Skills */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Full Description */}
        <div className="md:col-span-2 bg-white p-6 md:p-8 rounded-3xl border border-slate-200/80 shadow-2xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
            Full Job Description
          </h2>
          <div className="text-sm text-slate-600 leading-relaxed space-y-3 whitespace-pre-line">
            {job.description}
          </div>
        </div>

        {/* Required Skills Column */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-2xs space-y-4 h-fit">
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center space-x-2">
            <Sparkles size={16} className="text-indigo-600" />
            <span>Required Competencies</span>
          </h3>

          <div className="flex flex-wrap gap-1.5">
            {job.required_skills?.map((skill) => (
              <span
                key={skill}
                className="px-2.5 py-1 text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/80 rounded-lg capitalize"
              >
                {skill}
              </span>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-2">
            <Link
              to={`/skill-gap/${job.id}`}
              className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center space-x-2 shadow-sm"
            >
              <Compass size={14} />
              <span>Analyze Skill Gap</span>
            </Link>
            <Link
              to={`/compare?job1=${job.id}`}
              className="w-full py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5 border border-slate-200"
            >
              <GitCompare size={14} />
              <span>Compare Job</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetailsPage;
