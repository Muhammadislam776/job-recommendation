import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Briefcase,
  FileText,
  Compass,
  ArrowRight,
  CheckCircle2,
  TrendingUp,
  Cpu,
  Award,
  Layers,
  ChevronRight
} from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-white text-slate-800 flex flex-col font-sans">
      {/* Top Navbar */}
      <header className="border-b border-slate-100 bg-white/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-18 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 via-indigo-600 to-indigo-500 flex items-center justify-center text-white font-extrabold text-xl shadow-md shadow-brand-500/20">
              SJ
            </div>
            <div>
              <span className="font-extrabold text-slate-900 text-lg leading-tight block">SmartJobs</span>
              <span className="text-[10px] font-bold text-brand-600 uppercase tracking-widest">AI & Skill Gap Analyzer</span>
            </div>
          </div>

          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-brand-600 transition">Features</a>
            <a href="#how-it-works" className="hover:text-brand-600 transition">How it Works</a>
            <a href="#ml-engine" className="hover:text-brand-600 transition">ML Engine</a>
            <a href="#evaluations" className="hover:text-brand-600 transition">Academic Metrics</a>
          </nav>

          <div className="flex items-center space-x-3">
            <Link
              to="/login"
              className="text-sm font-semibold text-slate-700 hover:text-brand-600 px-4 py-2 rounded-xl transition"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="text-sm font-semibold bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5 rounded-xl shadow-sm shadow-brand-600/30 transition flex items-center space-x-2"
            >
              <span>Get Started</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-20 md:pt-24 md:pb-28 bg-gradient-to-b from-brand-50/50 via-white to-white">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-brand-50 border border-brand-200/80 text-brand-700 text-xs font-semibold mb-6 shadow-2xs">
            <Sparkles size={14} />
            <span>Academic Machine Learning Project &bull; TF-IDF + Cosine Similarity</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold text-slate-900 tracking-tight max-w-4xl mx-auto leading-tight md:leading-tight">
            Accelerate Your Career with <br />
            <span className="bg-gradient-to-r from-brand-600 via-indigo-600 to-indigo-500 bg-clip-text text-transparent">
              Smart Job Recommendations
            </span>{' '}
            & Skill Gap Analysis
          </h1>

          <p className="mt-6 text-base md:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Upload your PDF resume, let our Natural Language Processing engine extract your skills, and discover
            high-relevance career opportunities ranked using Content-Based Machine Learning.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register"
              className="w-full sm:w-auto px-8 py-3.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl shadow-md shadow-brand-600/25 transition flex items-center justify-center space-x-2 text-base"
            >
              <span>Analyze My Resume Free</span>
              <ArrowRight size={18} />
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto px-8 py-3.5 bg-white hover:bg-slate-50 text-slate-800 font-bold rounded-xl border border-slate-200 shadow-2xs transition flex items-center justify-center space-x-2 text-base"
            >
              <span>Explore Demo Dashboard</span>
            </Link>
          </div>

          {/* Quick Demo Credentials Pill */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-slate-600">Quick Test Credentials:</span>
            <span className="bg-slate-100 px-2.5 py-1 rounded-md font-mono text-slate-700">candidate@smartjobs.com (user123)</span>
            <span className="bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-1 rounded-md font-mono">admin@smartjobs.com (admin123)</span>
          </div>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section id="features" className="py-20 bg-slate-50 border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Full-Stack Intelligence Architecture</h2>
            <p className="text-slate-600 mt-3 text-sm md:text-base">
              Engineered with production-grade Machine Learning pipelines, RESTful APIs, and an interactive modern interface.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-7 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md transition">
              <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center mb-5">
                <FileText size={24} />
              </div>
              <h3 className="text-lg font-bold text-slate-900">PDF Resume NLP Parser</h3>
              <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                Extracts technical skills, education, degree, university, certifications, and years of experience directly from uploaded PDF documents.
              </p>
            </div>

            <div className="bg-white p-7 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md transition">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-5">
                <Cpu size={24} />
              </div>
              <h3 className="text-lg font-bold text-slate-900">TF-IDF & Cosine Similarity</h3>
              <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                Transforms candidate profiles and job descriptions into high-dimensional vector representations, scoring match percentages with Scikit-learn.
              </p>
            </div>

            <div className="bg-white p-7 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md transition">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-5">
                <Compass size={24} />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Skill Gap & Learning Roadmap</h3>
              <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                Instantly isolates missing skills for any target position and prescribes actionable learning topics with verified free learning resources.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-10 mt-auto">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-slate-800">Smart Job Recommendation & Skill Gap Analyzer</span>
            <span>&bull; Academic Machine Learning Project</span>
          </div>
          <div className="mt-4 md:mt-0 flex items-center space-x-6">
            <Link to="/login" className="hover:text-brand-600">Candidate Login</Link>
            <Link to="/admin/dashboard" className="hover:text-brand-600">Admin Console</Link>
            <span>Flask + MySQL / SQLite + Scikit-Learn + React</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
