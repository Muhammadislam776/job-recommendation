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
  ChevronRight,
  MapPin,
  Clock,
  BookOpen,
  DollarSign,
  ShieldCheck,
  Zap
} from 'lucide-react';

const SAMPLE_JOBS = [
  {
    title: 'Senior Web Developer',
    company: 'Sapphire Digital Pvt Ltd',
    location: 'Hyderabad, Sindh',
    type: 'Full-time',
    salary: 'PKR 190,000 – 260,000',
    match: 94,
    skills: ['React', 'Node.js', 'SQL', 'Git', 'REST APIs']
  },
  {
    title: 'Data Scientist',
    company: 'Bolan AI Labs Pvt Ltd',
    location: 'Gujranwala, Punjab',
    type: 'Full-time',
    salary: 'PKR 135,000 – 190,000',
    match: 91,
    skills: ['Python', 'Machine Learning', 'Pandas', 'Scikit-learn', 'Statistics']
  },
  {
    title: 'QA Engineer',
    company: 'Sapphire Software House',
    location: 'Peshawar, KPK',
    type: 'Remote',
    salary: 'PKR 140,000 – 185,000',
    match: 88,
    skills: ['Selenium', 'SQL', 'Manual Testing', 'API Testing']
  }
];

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-white text-slate-800 flex flex-col font-sans">
      {/* Top Navbar */}
      <header className="border-b border-slate-100 bg-white/90 backdrop-blur-md sticky top-0 z-50 shadow-2xs">
        <div className="max-w-7xl mx-auto px-6 h-18 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-violet-600 flex items-center justify-center text-white font-black text-xl shadow-md shadow-indigo-600/25">
              SJ
            </div>
            <div>
              <span className="font-black text-slate-900 text-lg leading-tight block">SmartJobs</span>
              <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">
                AI & Skill Gap Analyzer
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center space-x-8 text-sm font-semibold text-slate-600">
            <a href="#how-it-works" className="hover:text-indigo-600 transition">How it Works</a>
            <a href="#dataset-highlights" className="hover:text-indigo-600 transition">Pakistani Market Dataset</a>
            <a href="#features" className="hover:text-indigo-600 transition">Features</a>
            <a href="#ml-metrics" className="hover:text-indigo-600 transition">ML Evaluation</a>
          </nav>

          <div className="flex items-center space-x-3">
            <Link
              to="/login"
              className="text-sm font-bold text-slate-700 hover:text-indigo-600 px-4 py-2 rounded-xl transition"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="text-sm font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-5 py-2.5 rounded-xl shadow-md shadow-indigo-600/25 transition flex items-center space-x-2"
            >
              <span>Get Started</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-20 md:pt-24 md:pb-28 bg-radial-glow">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-indigo-50 border border-indigo-200/80 text-indigo-700 text-xs font-bold mb-6 shadow-2xs">
            <Sparkles size={14} className="text-indigo-600" />
            <span>400 Real Pakistani Market Openings &bull; TF-IDF + Cosine Similarity</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tight max-w-4xl mx-auto leading-tight md:leading-tight">
            Discover Your Next Career with <br />
            <span className="text-gradient">
              Smart Job Recommendations
            </span>{' '}
            & Skill Gap Analysis
          </h1>

          <p className="mt-6 text-base md:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Upload your PDF resume or select your technical skills. Our NLP parser and Scikit-learn Machine Learning engine
            dynamically rank suitable openings, isolate competency gaps, and build your personalized learning roadmap.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register"
              className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-2xl shadow-lg shadow-indigo-600/30 transition flex items-center justify-center space-x-2 text-base"
            >
              <span>Analyze My Resume & Skills</span>
              <ArrowRight size={18} />
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto px-8 py-3.5 bg-white hover:bg-slate-50 text-slate-800 font-bold rounded-2xl border border-slate-200 shadow-2xs transition flex items-center justify-center space-x-2 text-base"
            >
              <span>Explore Demo Dashboard &rarr;</span>
            </Link>
          </div>

          {/* Quick Demo Credentials Pill */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
            <span className="font-bold text-slate-600">Quick Test Credentials:</span>
            <span className="bg-slate-100 px-3 py-1 rounded-lg font-mono text-slate-700 border border-slate-200">
              candidate@smartjobs.com / user123
            </span>
            <span className="bg-amber-50 text-amber-900 border border-amber-200 px-3 py-1 rounded-lg font-mono">
              admin@smartjobs.com / admin123
            </span>
          </div>
        </div>

        {/* Live Dataset Stats Bar */}
        <div className="max-w-6xl mx-auto px-6 mt-16">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-md grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <span className="text-3xl font-black text-indigo-600">400</span>
              <p className="text-xs font-bold text-slate-600 mt-1 uppercase tracking-wider">Live Job Openings</p>
              <p className="text-[11px] text-slate-400">Karachi, Lahore, Islamabad, etc.</p>
            </div>
            <div>
              <span className="text-3xl font-black text-blue-600">20</span>
              <p className="text-xs font-bold text-slate-600 mt-1 uppercase tracking-wider">Role Families</p>
              <p className="text-[11px] text-slate-400">Tech, Data, Sales, Design</p>
            </div>
            <div>
              <span className="text-3xl font-black text-emerald-600">4,068</span>
              <p className="text-xs font-bold text-slate-600 mt-1 uppercase tracking-wider">TF-IDF Features</p>
              <p className="text-[11px] text-slate-400">Unigrams + Bigrams</p>
            </div>
            <div>
              <span className="text-3xl font-black text-violet-600">96.3%</span>
              <p className="text-xs font-bold text-slate-600 mt-1 uppercase tracking-wider">NDCG@5 Accuracy</p>
              <p className="text-[11px] text-slate-400">Ranking evaluation score</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Step Interactive Workflow Section */}
      <section id="how-it-works" className="py-20 bg-slate-50 border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest">End-to-End Pipeline</span>
            <h2 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight mt-1">
              How the System Flows Together
            </h2>
            <p className="text-slate-600 mt-3 text-sm md:text-base">
              From uploading your resume to receiving personalized job matches and closing competency gaps in 4 streamlined steps:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Step 1 */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-2xs hover:shadow-lg transition-all duration-300">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-black text-lg mb-4">
                01
              </div>
              <h3 className="font-bold text-slate-900 text-base">Resume NLP Parsing</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                PyMuPDF extracts raw text from your PDF. NLP token extraction matches over 100+ technical skills, degree, university, and experience.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-2xs hover:shadow-lg transition-all duration-300">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-lg mb-4">
                02
              </div>
              <h3 className="font-bold text-slate-900 text-base">TF-IDF Vector Matching</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Your profile vector is compared against all 400 real job feature vectors using Cosine Similarity to compute a normalized match percentage.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-2xs hover:shadow-lg transition-all duration-300">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center font-black text-lg mb-4">
                03
              </div>
              <h3 className="font-bold text-slate-900 text-base">Skill Gap Analysis</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Compare your current abilities against any selected vacancy to immediately isolate missing technical requirements.
              </p>
            </div>

            {/* Step 4 */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-2xs hover:shadow-lg transition-all duration-300">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-black text-lg mb-4">
                04
              </div>
              <h3 className="font-bold text-slate-900 text-base">Curated Learning Roadmap</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Receive prioritized study topics and verified free resources from Coursera, Kaggle, freeCodeCamp, and MDN to close the gap.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Dataset Highlights & Sample Jobs */}
      <section id="dataset-highlights" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Real Market Vacancies</span>
              <h2 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight mt-1">
                Sample Live Openings in the System
              </h2>
              <p className="text-slate-600 mt-2 text-sm max-w-xl">
                Integrated from our real Pakistani market dataset featuring 400 jobs across software engineering, data science, QA, and design:
              </p>
            </div>

            <Link
              to="/recommendations"
              className="mt-4 md:mt-0 text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center space-x-1"
            >
              <span>Explore All 400 Positions</span>
              <ChevronRight size={16} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SAMPLE_JOBS.map((job) => (
              <div
                key={job.title + job.company}
                className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-2xs hover:shadow-xl hover:border-indigo-300 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {job.match}% Match
                    </span>
                    <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-md">
                      {job.type}
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-lg leading-snug">{job.title}</h3>
                  <p className="text-xs font-semibold text-slate-500 mt-0.5">{job.company}</p>

                  <div className="flex items-center space-x-2 text-xs text-slate-600 mt-3">
                    <MapPin size={13} className="text-slate-400" />
                    <span>{job.location}</span>
                  </div>

                  <div className="mt-2 text-xs font-bold text-emerald-700 bg-emerald-50/60 px-2.5 py-1 rounded-lg border border-emerald-100 inline-block">
                    {job.salary}
                  </div>

                  <div className="mt-4">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      Required Skills:
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {job.skills.map((s) => (
                        <span key={s} className="px-2 py-0.5 text-[10px] bg-slate-100 text-slate-700 rounded font-semibold">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100">
                  <Link
                    to="/login"
                    className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center justify-center space-x-2 shadow-2xs"
                  >
                    <span>Analyze Match & Gap</span>
                    <Compass size={14} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-12 mt-auto">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between text-xs text-slate-400">
          <div className="flex items-center space-x-3 mb-4 md:mb-0">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white font-black flex items-center justify-center text-sm">
              SJ
            </div>
            <div>
              <p className="font-bold text-white text-sm">Smart Job Recommendation & Skill Gap Analyzer</p>
              <p className="text-[11px] text-slate-400">Academic Machine Learning Web Application</p>
            </div>
          </div>
          <div className="flex items-center space-x-6">
            <Link to="/login" className="hover:text-white transition">Candidate Login</Link>
            <Link to="/admin/dashboard" className="hover:text-white transition">Admin Panel</Link>
            <span className="text-slate-500">&bull;</span>
            <span className="text-slate-400">Flask &bull; SQLite/MySQL &bull; Scikit-learn &bull; React &bull; Tailwind</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
