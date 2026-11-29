import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import WorkflowFlowBar from '../components/WorkflowFlowBar';
import {
  BookOpen,
  ExternalLink,
  Sparkles,
  Layers,
  Award,
  CheckCircle,
  Clock,
  Compass,
  ArrowRight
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
        <div className="h-16 bg-slate-200/70 rounded-2xl"></div>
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
      {/* Workflow Navigation */}
      <WorkflowFlowBar currentStep="roadmap" />

      {/* Header */}
      <div>
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold mb-2 border border-indigo-200">
          <BookOpen size={14} className="text-indigo-600" />
          <span>Curated Skill Acceleration Curriculum</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
          Personalized Learning Roadmap
        </h1>
        <p className="text-slate-600 text-sm mt-1">
          Synthesized from high-frequency missing skills across your top recommended career roles.
          Access verified free documentation, micro-courses, and practical guides.
        </p>
      </div>

      {/* Meta Stats Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Target Competencies
          </span>
          <span className="text-2xl font-black text-slate-900">{roadmap.length} Skills</span>
          <p className="text-[11px] text-slate-500 mt-0.5">Identified from job descriptions</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
            High Priority Skills
          </span>
          <span className="text-2xl font-black text-rose-600">{meta?.high_priority_count || 0} Critical</span>
          <p className="text-[11px] text-slate-500 mt-0.5">Highest hiring boost</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Verified Free Resources
          </span>
          <span className="text-2xl font-black text-indigo-600">100% Free Access</span>
          <p className="text-[11px] text-slate-500 mt-0.5">Coursera, Kaggle, MDN, fast.ai</p>
        </div>
      </div>

      {/* Roadmap Items List */}
      <div className="space-y-6">
        {roadmap.map((item, index) => (
          <div
            key={item.skill_name}
            className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-2xs hover:shadow-lg transition-all duration-300 flex flex-col md:flex-row gap-6 items-start group"
          >
            {/* Step Number Badge */}
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-700 font-black text-lg flex items-center justify-center shrink-0 border border-indigo-100 group-hover:scale-105 transition-transform">
              {String(index + 1).padStart(2, '0')}
            </div>

            {/* Content Details */}
            <div className="flex-1 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-black text-slate-900 group-hover:text-indigo-600 transition capitalize">
                  {item.skill_name}
                </h3>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold border ${
                    item.priority === 'High'
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                  }`}
                >
                  {item.priority} Priority
                </span>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>

              {/* Topics to Learn */}
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Core Topics to Master:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {item.suggested_topics?.map((topic) => (
                    <span
                      key={topic}
                      className="px-2.5 py-1 text-xs font-semibold bg-slate-50 text-slate-700 border border-slate-200/80 rounded-lg"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>

              {/* Free Resource Links */}
              <div className="pt-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Verified Free Learning Resource:
                </span>
                <div className="flex flex-wrap gap-2">
                  {item.resources?.map((res) => (
                    <a
                      key={res.url}
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-200 hover:border-indigo-200 text-xs font-semibold transition"
                    >
                      <span>{res.title}</span>
                      <ExternalLink size={13} className="shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Career Paths CTA (Final Step in Workflow) */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-600 to-violet-700 text-white p-6 md:p-8 rounded-3xl shadow-xl shadow-indigo-600/15 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold">
            <Sparkles size={14} className="text-amber-300" />
            <span>Workflow Step 5</span>
          </div>
          <h3 className="text-xl font-bold">Explore Next-Level Career Transitions</h3>
          <p className="text-xs text-indigo-100 max-w-xl">
            See how acquiring these competencies directly unlocks high-affinity career tracks and higher-paying senior roles.
          </p>
        </div>

        <Link
          to="/career-paths"
          className="px-6 py-3 bg-white text-indigo-700 hover:bg-indigo-50 font-bold rounded-xl text-xs transition shadow-md flex items-center space-x-2 shrink-0"
        >
          <span>Explore Career Paths</span>
          <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
};

export default LearningRoadmapPage;
