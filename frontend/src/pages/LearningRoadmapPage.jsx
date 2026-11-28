import React, { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  BookOpen,
  ExternalLink,
  Sparkles,
  Layers,
  Award,
  CheckCircle,
  Clock,
  Compass
} from 'lucide-react';

const LearningRoadmapPage = () => {
  const [loading, setLoading] = useState(true);
  const [roadmap, setRoadmap] = useState([]);
  const [meta, setMeta] = useState(null);

  useEffect(() => {
    const fetchRoadmap = async () => {
      try {
        setLoading(true);
        const res = await api.get('/learning/roadmap');
        if (res.data.success) {
          setRoadmap(res.data.data.roadmap || []);
          setMeta(res.data.data);
        }
      } catch (err) {
        toast.error('Could not load learning roadmap.');
      } finally {
        setLoading(false);
      }
    };

    fetchRoadmap();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse max-w-5xl mx-auto">
        <div className="h-28 bg-slate-200/80 rounded-3xl"></div>
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-44 bg-slate-200/60 rounded-3xl"></div>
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
          <BookOpen size={14} />
          <span>Curated Skill Acceleration Curriculum</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
          Personalized Learning Roadmap
        </h1>
        <p className="text-slate-600 text-sm mt-1">
          Synthesized from high-frequency missing skills across your top recommended career roles.
          Access verified free documentation, micro-courses, and practical guides.
        </p>
      </div>

      {/* Meta Stats Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Total Target Skills
          </span>
          <span className="text-2xl font-black text-slate-900">{roadmap.length} Competencies</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
            High Priority Skills
          </span>
          <span className="text-2xl font-black text-rose-600">{meta?.high_priority_count || 0} Critical</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Verified Free Resources
          </span>
          <span className="text-2xl font-black text-brand-600">100% Free Access</span>
        </div>
      </div>

      {/* Roadmap Items List */}
      <div className="space-y-6">
        {roadmap.map((item, index) => (
          <div
            key={item.skill_name}
            className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-2xs hover:shadow-md transition flex flex-col md:flex-row gap-6 items-start"
          >
            {/* Step Number Badge */}
            <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-700 font-black text-lg flex items-center justify-center shrink-0 border border-brand-100">
              0{index + 1}
            </div>

            {/* Details */}
            <div className="flex-1 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 leading-snug">{item.skill_name}</h3>
                  <p className="text-xs text-slate-600 mt-1">{item.description}</p>
                </div>
                <span
                  className={`text-xs font-black uppercase px-3 py-1 rounded-full self-start sm:self-auto shrink-0 ${
                    item.priority === 'High'
                      ? 'bg-rose-50 text-rose-700 border border-rose-200'
                      : 'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}
                >
                  {item.priority} Priority
                </span>
              </div>

              {/* Topics Grid */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-2">
                  Suggested Study Topics:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {item.suggested_topics.map((t, idx) => (
                    <div key={idx} className="flex items-center space-x-2 text-xs text-slate-600">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-500 shrink-0"></span>
                      <span className="truncate">{t}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Resource Links */}
              <div>
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-2">
                  Verified Free Learning Resource Links:
                </span>
                <div className="flex flex-wrap gap-2.5">
                  {item.resources.map((res, rIdx) => (
                    <a
                      key={rIdx}
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 bg-white border border-slate-200 hover:border-brand-400 hover:bg-brand-50/40 rounded-xl text-xs font-semibold text-slate-700 hover:text-brand-700 transition flex items-center space-x-2 shadow-2xs"
                    >
                      <ExternalLink size={14} className="text-brand-500" />
                      <span>{res.title}</span>
                      <span className="text-[10px] text-slate-400 uppercase">({res.type})</span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LearningRoadmapPage;
