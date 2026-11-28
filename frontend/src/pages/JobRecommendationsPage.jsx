import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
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
  SlidersHorizontal
} from 'lucide-react';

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
  const filteredRecs = recommendations.filter((r) => r.match_percentage >= minScore);

  return (
    <div className="space-y-6">
      {/* Title & ML Explanation Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-semibold mb-2">
            <Sparkles size={14} />
            <span>Real-time TF-IDF Vector Space Ranking</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            Personalized Job Recommendations
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Openings ranked dynamically according to content similarity between your profile and job feature vectors.
          </p>
        </div>

        <button
          onClick={fetchRecommendations}
          disabled={loading}
          className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl shadow-2xs flex items-center space-x-2 transition self-start md:self-auto"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          <span>Refresh Recommendations</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
            <input
              type="text"
              placeholder="Search by title, required skills, or company..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold rounded-xl shadow-sm shadow-brand-600/30 transition"
          >
            Search
          </button>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            >
              <option value="All">All Categories</option>
              {categoriesList.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              Location
            </label>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            >
              <option value="All">All Locations</option>
              {locationsList.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              Min Match Score ({minScore}%)
            </label>
            <input
              type="range"
              min="0"
              max="90"
              step="5"
              value={minScore}
              onChange={(e) => setMinScore(Number(e.target.value))}
              className="w-full accent-brand-600 cursor-pointer mt-1"
            />
          </div>
        </div>
      </div>

      {/* Disclaimer Alert */}
      {disclaimer && (
        <div className="p-3.5 bg-brand-50/60 border border-brand-200/80 rounded-2xl flex items-start space-x-3 text-xs text-brand-900">
          <Zap size={16} className="text-brand-600 shrink-0 mt-0.5" />
          <p>{disclaimer}</p>
        </div>
      )}

      {/* Job Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-64 bg-slate-200/70 rounded-2xl"></div>
          ))}
        </div>
      ) : filteredRecs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRecs.map((job) => {
            const isHighMatch = job.match_percentage >= 50;
            return (
              <div
                key={job.title + job.company}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs hover:shadow-md hover:border-brand-300 transition flex flex-col justify-between group"
              >
                <div>
                  {/* Top row: Match badge & Save */}
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-black shadow-2xs ${
                        isHighMatch
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-brand-50 text-brand-700 border border-brand-200'
                      }`}
                    >
                      {job.match_percentage}% Match
                    </span>

                    <button
                      onClick={() => handleSaveJob(job.job_id)}
                      title="Save Job"
                      className="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-slate-100 rounded-lg transition"
                    >
                      <Bookmark size={16} />
                    </button>
                  </div>

                  {/* Title & Company */}
                  <h3 className="font-bold text-slate-900 text-base group-hover:text-brand-600 transition leading-snug">
                    {job.title}
                  </h3>
                  <p className="text-xs font-semibold text-slate-500 mt-0.5">{job.company}</p>

                  {/* Meta Pills */}
                  <div className="flex flex-wrap items-center gap-2 mt-3 text-[11px] text-slate-600 font-medium">
                    <span className="flex items-center space-x-1">
                      <MapPin size={13} className="text-slate-400" />
                      <span>{job.location}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Clock size={13} className="text-slate-400" />
                      <span>{job.experience}</span>
                    </span>
                    <span className="bg-slate-100 px-2 py-0.5 rounded-md text-slate-700">
                      {job.employment_type}
                    </span>
                  </div>

                  {/* Matched Skills */}
                  <div className="mt-4">
                    <span className="text-[11px] font-bold text-slate-700 block mb-1">
                      Matched Skills ({job.matched_skills.length}):
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {job.matched_skills.slice(0, 3).map((s) => (
                        <span key={s} className="px-1.5 py-0.5 text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 rounded font-medium">
                          {s}
                        </span>
                      ))}
                      {job.matched_skills.length > 3 && (
                        <span className="px-1 py-0.5 text-[10px] text-slate-500">
                          +{job.matched_skills.length - 3}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Missing Skills */}
                  {job.missing_skills.length > 0 && (
                    <div className="mt-2.5">
                      <span className="text-[11px] font-bold text-slate-700 block mb-1">
                        Missing Skills ({job.missing_skills.length}):
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {job.missing_skills.slice(0, 3).map((s) => (
                          <span key={s} className="px-1.5 py-0.5 text-[10px] bg-rose-50 text-rose-700 border border-rose-200 rounded font-medium">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Bottom Actions */}
                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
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
                        className="flex-1 text-center py-2 px-3 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-2xs transition"
                      >
                        Skill Gap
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
            Try adjusting your search query, lowering the minimum match score, or adding more skills in your profile.
          </p>
        </div>
      )}
    </div>
  );
};

export default JobRecommendationsPage;
