import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import WorkflowFlowBar from '../components/WorkflowFlowBar';
import {
  Briefcase,
  Search,
  Filter,
  MapPin,
  Clock,
  Compass,
  ArrowRight,
  Sparkles,
  Zap,
  Bookmark,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Building2,
  DollarSign,
  SlidersHorizontal
} from 'lucide-react';

const POPULAR_CITIES = ['All', 'Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Hyderabad', 'Peshawar'];

const JobRecommendationsPage = () => {
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';

  const [loading, setLoading] = useState(true);
  const [recommendations, setRecommendations] = useState([]);
  const [profileSummary, setProfileSummary] = useState(null);
  const [disclaimer, setDisclaimer] = useState('');

  // Filters
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState('All');
  const [location, setLocation] = useState('All');
  const [minScore, setMinScore] = useState(0);

  // Available filter options
  const [categoriesList, setCategoriesList] = useState([]);
  const [locationsList, setLocationsList] = useState([]);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      let query = `/recommendations?top_n=30`;
      if (category && category !== 'All') query += `&category=${encodeURIComponent(category)}`;
      if (location && location !== 'All') query += `&location=${encodeURIComponent(location)}`;
      if (search.trim()) query += `&search=${encodeURIComponent(search.trim())}`;

      const res = await api.get(query);
      if (res.data.success) {
        setRecommendations(res.data.data.recommendations || []);
        setProfileSummary(res.data.data.user_profile_summary);
        setDisclaimer(res.data.data.ml_disclaimer || '');
      }
    } catch (err) {
      toast.error('Failed to load job recommendations.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch initial filters from jobs endpoint
  useEffect(() => {
    const fetchFilters = async () => {
      try {
        const res = await api.get('/jobs?limit=1');
        if (res.data.success && res.data.data.filters) {
          setCategoriesList(res.data.data.filters.categories || []);
          setLocationsList(res.data.data.filters.locations || []);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchFilters();
  }, []);

  useEffect(() => {
    fetchRecommendations();
  }, [category, location]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchRecommendations();
  };

  const handleSaveJob = async (jobId) => {
    if (!jobId) return;
    try {
      const res = await api.post(`/jobs/${jobId}/save`);
      if (res.data.success) {
        toast.success(res.data.message);
      }
    } catch (err) {
      toast.error('Could not save job.');
    }
  };

  // Client-side min score filter
  const cleanSkills = (list) => {
    if (!list) return [];
    const out = [];
    list.forEach((item) => {
      if (typeof item === 'string') {
        item.split(/[;,]/).forEach((s) => {
          const t = s.trim();
          if (t && !out.includes(t)) out.push(t);
        });
      }
    });
    return out;
  };

  const filteredRecs = recommendations.filter((r) => r.match_percentage >= minScore);

  return (
    <div className="space-y-6">
      {/* Workflow Navigation Bar */}
      <WorkflowFlowBar currentStep="jobs" />

      {/* Title & ML Overview */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold mb-2 border border-indigo-200/80">
            <Sparkles size={14} className="text-indigo-600" />
            <span>TF-IDF Vector Space Ranking &bull; 400 Real Pakistani Market Openings</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
            Personalized Job Recommendations
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Positions ranked in real time according to cosine similarity between your profile and job feature vectors.
          </p>
        </div>

        <button
          onClick={fetchRecommendations}
          disabled={loading}
          className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl shadow-2xs flex items-center space-x-2 transition self-start md:self-auto"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          <span>Refresh Matches</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs space-y-4">
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
            <input
              type="text"
              placeholder="Search by job title, company, or required skill (e.g. Python, React, SQL)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-bold rounded-xl shadow-md shadow-indigo-500/20 transition"
          >
            Search Openings
          </button>
        </form>

        {/* Quick City Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 text-xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1">City:</span>
          {POPULAR_CITIES.map((c) => (
            <button
              key={c}
              onClick={() => setLocation(c)}
              className={`px-3 py-1 rounded-full text-xs font-bold transition shrink-0 ${
                location === c
                  ? 'bg-indigo-600 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Category & Score Slider */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              Role Family / Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              <option value="All">All Categories ({categoriesList.length})</option>
              {categoriesList.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Minimum Match Score
              </label>
              <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                {minScore}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="90"
              step="5"
              value={minScore}
              onChange={(e) => setMinScore(Number(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer mt-1"
            />
          </div>
        </div>
      </div>

      {/* Academic Match Explanation Pill */}
      {disclaimer && (
        <div className="p-3.5 bg-indigo-50/70 border border-indigo-200/80 rounded-2xl flex items-start space-x-3 text-xs text-indigo-950">
          <Zap size={16} className="text-indigo-600 shrink-0 mt-0.5" />
          <p>{disclaimer}</p>
        </div>
      )}

      {/* Job Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-72 bg-slate-200/70 rounded-3xl"></div>
          ))}
        </div>
      ) : filteredRecs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRecs.map((job) => {
            const isHighMatch = job.match_percentage >= 60;
            const isMidMatch = job.match_percentage >= 35 && job.match_percentage < 60;

            return (
              <div
                key={job.title + job.company}
                className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-2xs hover:shadow-xl hover:border-indigo-300 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  {/* Top row: Match badge + Bookmark */}
                  <div className="flex items-center justify-between mb-3.5">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-black shadow-2xs flex items-center space-x-1.5 ${
                        isHighMatch
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : isMidMatch
                          ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      <Sparkles size={12} />
                      <span>{job.match_percentage}% Similarity</span>
                    </span>

                    <button
                      onClick={() => handleSaveJob(job.job_id)}
                      title="Save Job"
                      className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded-xl transition"
                    >
                      <Bookmark size={16} />
                    </button>
                  </div>

                  {/* Company avatar & Title */}
                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-extrabold text-sm flex items-center justify-center shrink-0 shadow-sm">
                      {job.company ? job.company[0].toUpperCase() : 'J'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-slate-900 text-base group-hover:text-indigo-600 transition leading-snug line-clamp-1">
                        {job.title}
                      </h3>
                      <p className="text-xs font-semibold text-slate-500 truncate mt-0.5">{job.company}</p>
                    </div>
                  </div>

                  {/* Meta Pills (Location, Experience, Type, Salary) */}
                  <div className="flex flex-wrap items-center gap-2 mt-3 text-[11px] text-slate-600 font-medium">
                    <span className="flex items-center space-x-1 bg-slate-50 px-2 py-0.5 rounded-md border border-slate-100">
                      <MapPin size={12} className="text-slate-400" />
                      <span>{job.location}</span>
                    </span>
                    <span className="flex items-center space-x-1 bg-slate-50 px-2 py-0.5 rounded-md border border-slate-100">
                      <Clock size={12} className="text-slate-400" />
                      <span>{job.experience}</span>
                    </span>
                    <span className="bg-slate-100 px-2 py-0.5 rounded-md text-slate-700">
                      {job.employment_type}
                    </span>
                  </div>

                  {/* Salary if available */}
                  {job.salary && job.salary !== 'Competitive' && (
                    <div className="mt-2 text-xs font-bold text-emerald-700 bg-emerald-50/70 px-2.5 py-1 rounded-lg border border-emerald-100 flex items-center space-x-1">
                      <DollarSign size={13} className="text-emerald-600 shrink-0" />
                      <span>{job.salary}</span>
                    </div>
                  )}

                  {/* Matched Skills */}
                  <div className="mt-4">
                    <span className="text-[11px] font-bold text-slate-700 block mb-1">
                      Matched Skills ({cleanSkills(job.matched_skills).length}):
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {cleanSkills(job.matched_skills).slice(0, 3).map((s) => (
                        <span
                          key={s}
                          className="px-2 py-0.5 text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md font-semibold"
                        >
                          {s}
                        </span>
                      ))}
                      {cleanSkills(job.matched_skills).length > 3 && (
                        <span className="px-1.5 py-0.5 text-[10px] text-slate-500 font-bold">
                          +{cleanSkills(job.matched_skills).length - 3} more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Missing Skills */}
                  {cleanSkills(job.missing_skills).length > 0 && (
                    <div className="mt-2.5">
                      <span className="text-[11px] font-bold text-slate-700 block mb-1">
                        Skills to Acquire ({cleanSkills(job.missing_skills).length}):
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {cleanSkills(job.missing_skills).slice(0, 3).map((s) => (
                          <span
                            key={s}
                            className="px-2 py-0.5 text-[10px] bg-rose-50 text-rose-700 border border-rose-200 rounded-md font-semibold"
                          >
                            {s}
                          </span>
                        ))}
                        {cleanSkills(job.missing_skills).length > 3 && (
                          <span className="px-1.5 py-0.5 text-[10px] text-rose-500 font-bold">
                            +{cleanSkills(job.missing_skills).length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Bottom Action Buttons: Connected Flow */}
                <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                  {job.job_id ? (
                    <>
                      <Link
                        to={`/jobs/${job.job_id}`}
                        className="flex-1 text-center py-2 px-3 text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-xl transition border border-slate-200"
                      >
                        View Details
                      </Link>
                      <Link
                        to={`/skill-gap/${job.job_id}`}
                        className="flex-1 text-center py-2 px-3 text-xs font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-xl shadow-sm transition flex items-center justify-center space-x-1"
                      >
                        <Compass size={13} />
                        <span>Skill Gap</span>
                      </Link>
                    </>
                  ) : (
                    <span className="text-xs text-slate-400">Position indexed</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center">
          <Briefcase size={36} className="mx-auto text-slate-400 mb-3" />
          <h3 className="font-bold text-slate-800 text-base">No Matching Jobs Found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Try choosing "All" for City or Category, lowering the minimum match score, or adding more technical skills to your profile.
          </p>
        </div>
      )}
    </div>
  );
};

export default JobRecommendationsPage;
