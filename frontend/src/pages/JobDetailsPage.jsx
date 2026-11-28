import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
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
  Sparkles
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
      toast.error('Failed to save job.');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse max-w-4xl mx-auto">
        <div className="h-40 bg-slate-200/80 rounded-3xl"></div>
        <div className="h-96 bg-slate-200/60 rounded-3xl"></div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center max-w-lg mx-auto">
        <h2 className="text-lg font-bold text-slate-800">Job Not Found</h2>
        <p className="text-xs text-slate-500 mt-1">The job opening you are looking for may have been removed.</p>
        <button
          onClick={() => navigate('/recommendations')}
          className="mt-4 px-4 py-2 bg-brand-600 text-white rounded-xl text-xs font-bold"
        >
          Back to Recommendations
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-600 hover:text-brand-600 transition"
      >
        <ArrowLeft size={15} />
        <span>Back to listings</span>
      </button>

      {/* Main Job Header Card */}
      <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/80 shadow-2xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-600 text-white font-black text-2xl flex items-center justify-center shadow-md shadow-brand-500/20 shrink-0">
              {job.company ? job.company[0].toUpperCase() : 'J'}
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-black text-slate-900 leading-snug">{job.title}</h1>
              <p className="text-sm font-semibold text-slate-600 flex items-center space-x-1.5 mt-0.5">
                <Building2 size={15} className="text-slate-400" />
                <span>{job.company}</span>
                <span className="text-slate-300">&bull;</span>
                <span className="text-brand-600">{job.category}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleToggleSave}
              className={`p-2.5 rounded-xl border transition ${
                saved
                  ? 'bg-brand-50 border-brand-300 text-brand-600'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
              title="Bookmark Job"
            >
              <Bookmark size={18} fill={saved ? 'currentColor' : 'none'} />
            </button>
            <Link
              to={`/skill-gap/${job.id}`}
              className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl shadow-sm shadow-brand-600/30 transition flex items-center space-x-1.5"
            >
              <Compass size={16} />
              <span>Analyze Skill Gap</span>
            </Link>
          </div>
        </div>

        {/* Info badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-100 text-xs">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
            <span className="text-slate-400 block mb-0.5 font-medium">Location</span>
            <span className="font-bold text-slate-800">{job.location}</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
            <span className="text-slate-400 block mb-0.5 font-medium">Experience</span>
            <span className="font-bold text-slate-800">{job.experience}</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
            <span className="text-slate-400 block mb-0.5 font-medium">Employment</span>
            <span className="font-bold text-slate-800">{job.employment_type}</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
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
            <Sparkles size={16} className="text-brand-600" />
            <span>Required Competencies</span>
          </h3>

          <div className="flex flex-wrap gap-1.5">
            {job.required_skills?.map((skill) => (
              <span
                key={skill}
                className="px-2.5 py-1 text-xs font-semibold bg-brand-50 text-brand-700 border border-brand-200/80 rounded-lg capitalize"
              >
                {skill}
              </span>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-100">
            <Link
              to={`/skill-gap/${job.id}`}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center justify-center space-x-2 shadow-2xs"
            >
              <span>Compare Against My Profile</span>
              <Compass size={14} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetailsPage;
