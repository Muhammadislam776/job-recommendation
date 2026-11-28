import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  Sparkles,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Briefcase,
  Compass,
  Layers,
  Award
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
      {/* Header */}
      <div>
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-semibold mb-2">
          <Sparkles size={14} />
          <span>Intelligent Career Pathway Mapping</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
          Recommended Career Roles
        </h1>
        <p className="text-slate-600 text-sm mt-1">
          Based on your {userSkills.length} active skills, these industry roles represent the highest-affinity
          career trajectories with transparent algorithmic explanations.
        </p>
      </div>

      {/* User Skills evaluated pills */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-slate-700 mr-2">Skills Evaluated:</span>
        {userSkills.map((s) => (
          <span key={s} className="px-2.5 py-0.5 bg-slate-100 text-slate-700 rounded-md text-xs font-medium">
            {s}
          </span>
        ))}
      </div>

      {/* Careers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {careers.map((career) => (
          <div
            key={career.title}
            className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-2xs hover:shadow-md hover:border-brand-300 transition flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold bg-brand-50 text-brand-700 border border-brand-200 px-3 py-1 rounded-full">
                  {career.category}
                </span>
                <span className="text-sm font-black text-brand-700">
                  {career.match_percentage}% Foundation Match
                </span>
              </div>

              <h3 className="text-lg font-bold text-slate-900 leading-snug">{career.title}</h3>
              <p className="text-xs text-slate-600 mt-1">{career.description}</p>

              {/* Progress bar */}
              <div className="mt-4 mb-4">
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-brand-600 to-emerald-500 h-full rounded-full transition-all duration-700"
                    style={{ width: `${career.match_percentage}%` }}
                  ></div>
                </div>
              </div>

              {/* Explanation Box */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-700 leading-relaxed">
                <span className="font-bold text-slate-900 block mb-0.5">Why this role is recommended:</span>
                {career.explanation}
              </div>

              {/* Matched skills */}
              <div className="mt-4">
                <span className="text-[11px] font-bold text-slate-700 block mb-1">
                  Matched Foundation Skills:
                </span>
                <div className="flex flex-wrap gap-1">
                  {career.matched_skills.map((s) => (
                    <span key={s} className="px-2 py-0.5 text-[11px] bg-emerald-50 text-emerald-800 border border-emerald-200 rounded font-medium">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              {/* Missing leap skills */}
              {career.missing_skills.length > 0 && (
                <div className="mt-3">
                  <span className="text-[11px] font-bold text-slate-700 block mb-1">
                    Next Leap Skills to Acquire:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {career.missing_skills.map((s) => (
                      <span key={s} className="px-2 py-0.5 text-[11px] bg-amber-50 text-amber-800 border border-amber-200 rounded font-medium">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
              <Link
                to={`/recommendations?search=${encodeURIComponent(career.title)}`}
                className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center space-x-1"
              >
                <span>Find {career.title} Jobs</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CareerPathsPage;
