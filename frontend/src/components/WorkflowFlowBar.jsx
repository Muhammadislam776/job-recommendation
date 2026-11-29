import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FileText, Briefcase, Compass, BookOpen, Sparkles, Check, ChevronRight } from 'lucide-react';

const steps = [
  { id: 'resume', label: '1. Resume', path: '/resume-analyzer', icon: FileText, desc: 'Profile & skills' },
  { id: 'jobs', label: '2. Jobs', path: '/recommendations', icon: Briefcase, desc: 'TF-IDF matches' },
  { id: 'gap', label: '3. Skill Gap', path: '/skill-gap', icon: Compass, desc: 'Missing skills' },
  { id: 'roadmap', label: '4. Roadmap', path: '/learning-roadmap', icon: BookOpen, desc: 'Study modules' },
  { id: 'career', label: '5. Career', path: '/career-paths', icon: Sparkles, desc: 'Growth paths' }
];

export const WorkflowFlowBar = ({ currentStep }) => {
  const location = useLocation();

  // Determine active step index
  const activeIndex = steps.findIndex(
    (s) => s.id === currentStep || location.pathname.startsWith(s.path)
  );

  return (
    <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-slate-200/80 p-3.5 shadow-2xs mb-6">
      <div className="flex items-center justify-between px-2 mb-2">
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse"></span>
          <span className="text-xs font-bold text-slate-700 tracking-wide uppercase">
            Recommended Workflow Pipeline
          </span>
        </div>
        <span className="text-[11px] text-slate-500 font-medium hidden sm:inline">
          Step {Math.max(activeIndex + 1, 1)} of 5 &bull; Complete all steps for optimal hiring readiness
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          const isActive = idx === activeIndex;
          const isDone = activeIndex > idx;

          return (
            <Link
              key={step.id}
              to={step.path}
              className={`group flex items-center space-x-2.5 p-2 rounded-xl transition-all duration-200 border ${
                isActive
                  ? 'bg-gradient-to-r from-brand-50 to-indigo-50 border-brand-300 text-brand-900 shadow-2xs'
                  : isDone
                  ? 'bg-emerald-50/50 border-emerald-200/80 text-emerald-900 hover:bg-emerald-50'
                  : 'bg-slate-50/60 border-slate-200/60 text-slate-600 hover:bg-slate-100 hover:border-slate-300'
              }`}
            >
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold transition ${
                  isActive
                    ? 'bg-brand-600 text-white shadow-2xs shadow-brand-500/30'
                    : isDone
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white text-slate-500 border border-slate-200 group-hover:border-brand-400'
                }`}
              >
                {isDone ? <Check size={14} /> : <Icon size={14} />}
              </div>
              <div className="truncate">
                <p className="text-xs font-bold truncate leading-tight">{step.label}</p>
                <p className="text-[10px] text-slate-500 truncate">{step.desc}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default WorkflowFlowBar;
