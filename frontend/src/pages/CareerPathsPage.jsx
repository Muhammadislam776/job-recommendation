import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import WorkflowFlowBar from '../components/WorkflowFlowBar';
import {
  Sparkles,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Briefcase,
  Compass,
  Layers,
  Award,
  Target
} from 'lucide-react';

const CareerPathsPage = () => {
  const [loading, setLoading] = useState(true);
  const [careers, setCareers] = useState([]);
  const [userSkills, setUserSkills] = useState([]);

  useEffect(() => {
    const fetchCareers = async () => {
      try {
        setLoading(true);
        const res = await api.get('/career/recommendations');
        if (res.data.success) {
          setCareers(res.data.data.careers || []);
          setUserSkills(res.data.data.user_skills_evaluated || []);
        }
      } catch (err) {
        toast.error('Failed to load career recommendations.');
      } finally {
        setLoading(false);
      }
    };

    fetchCareers();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse max-w-5xl mx-auto">
        <div className="h-16 bg-slate-200/70 rounded-2xl"></div>
        <div className="h-28 bg-slate-200/80 rounded-3xl"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-64 bg-slate-200/60 rounded-3xl"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Workflow Navigation */}
      <WorkflowFlowBar currentStep="career" />

      {/* Header */}
      <div>
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold mb-2 border border-indigo-200">
          <Sparkles size={14} className="text-indigo-600" />
          <span>Intelligent Career Pathway Mapping</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
          Recommended Career Roles
        </h1>
        <p className="text-slate-600 text-sm mt-1">
          Based on your {userSkills.length} active skills, these industry roles represent the highest-affinity
          career trajectories with transparent algorithmic explanations.
        </p>
      </div>

      {/* User Skills evaluated pills */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-slate-700 mr-2">Skills Profile Evaluated:</span>
        {userSkills.map((s) => (
          <span
            key={s}
            className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold border border-slate-200/60 capitalize"
          >
            {s}
          </span>
        ))}
      </div>

      {/* Careers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {careers.map((career) => (
          <div
            key={career.title}
            className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-2xs hover:shadow-xl hover:border-indigo-300 transition-all duration-300 flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between mb-3.5">
                <span className="text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 px-3 py-1 rounded-full">
                  {career.category}
                </span>
                <span className="text-xs font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                  {career.match_percentage}% Foundation Match
                </span>
              </div>

              <h3 className="text-lg font-black text-slate-900 leading-snug group-hover:text-indigo-600 transition">
                {career.title}
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{career.description}</p>

              {/* Reason */}
              <div className="mt-3.5 p-3 rounded-2xl bg-indigo-50/50 border border-indigo-100/80 text-xs text-indigo-950">
                <span className="font-bold block mb-0.5 text-indigo-900">Why this role is suggested:</span>
                <p className="text-[11px] leading-relaxed text-indigo-800">{career.reason}</p>
              </div>

              {/* Matched vs Needed Skills */}
              <div className="mt-4 space-y-2">
                <div>
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                    Your Foundation Skills:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {career.matched_skills?.map((s) => (
                      <span
                        key={s}
                        className="px-2 py-0.5 text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 rounded font-semibold"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                {career.recommended_skills_to_learn?.length > 0 && (
                  <div>
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                      Recommended to Learn:
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {career.recommended_skills_to_learn.map((s) => (
                        <span
                          key={s}
                          className="px-2 py-0.5 text-[10px] bg-amber-50 text-amber-800 border border-amber-200 rounded font-semibold"
                        >
                          +{s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Link to search jobs */}
            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
              <Link
                to={`/recommendations?search=${encodeURIComponent(career.title)}`}
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center space-x-1"
              >
                <span>Find {career.title} Jobs</span>
                <ArrowRight size={14} />
              </Link>

              <Link
                to="/learning-roadmap"
                className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold border border-slate-200 transition"
              >
                View Roadmap
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CareerPathsPage;
