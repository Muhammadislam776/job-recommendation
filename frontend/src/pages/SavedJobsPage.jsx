import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  BookmarkCheck,
  Briefcase,
  MapPin,
  Clock,
  Compass,
  Trash2,
  ExternalLink,
  ArrowRight
} from 'lucide-react';

const SavedJobsPage = () => {
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSavedJobs = async () => {
    try {
      setLoading(true);
      const res = await api.get('/jobs/saved');
      if (res.data.success) {
        setSavedJobs(res.data.data || []);
      }
    } catch (err) {
      toast.error('Failed to load saved jobs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSavedJobs();
  }, []);

  const handleRemove = async (jobId) => {
    try {
      const res = await api.post(`/jobs/${jobId}/save`);
      if (res.data.success) {
        toast.success('Removed from bookmarks.');
        setSavedJobs(savedJobs.filter((s) => s.job_id !== jobId));
      }
    } catch (err) {
      toast.error('Failed to update bookmarks.');
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse max-w-4xl mx-auto">
        <div className="h-20 bg-slate-200/80 rounded-2xl"></div>
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-32 bg-slate-200/60 rounded-2xl"></div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-semibold mb-2">
          <BookmarkCheck size={14} />
          <span>Curated Opportunity Bookmarks</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
          Saved Job Positions
        </h1>
        <p className="text-slate-600 text-sm mt-1">
          Review your bookmarked jobs, compare requirements, and track application readiness.
        </p>
      </div>

      {savedJobs.length > 0 ? (
        <div className="space-y-4">
          {savedJobs.map((item) => {
            const job = item.job;
            if (!job) return null;
            return (
              <div
                key={item.id}
                className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <h3 className="font-bold text-slate-900 text-base leading-snug">{job.title}</h3>
                  <p className="text-xs font-semibold text-slate-500 mt-0.5">
                    {job.company} &bull; {job.category}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-slate-600">
                    <span className="flex items-center space-x-1">
                      <MapPin size={13} className="text-slate-400" />
                      <span>{job.location}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Clock size={13} className="text-slate-400" />
                      <span>{job.experience}</span>
                    </span>
                    <span className="font-bold text-emerald-700">{job.salary}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  <Link
                    to={`/jobs/${job.id}`}
                    className="p-2 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl transition text-xs font-semibold flex items-center space-x-1"
                    title="View Details"
                  >
                    <ExternalLink size={15} />
                    <span>Details</span>
                  </Link>

                  <Link
                    to={`/skill-gap/${job.id}`}
                    className="px-3.5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl transition text-xs font-bold flex items-center space-x-1 shadow-2xs"
                  >
                    <Compass size={15} />
                    <span>Skill Gap</span>
                  </Link>

                  <button
                    onClick={() => handleRemove(job.id)}
                    title="Remove Bookmark"
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center">
          <BookmarkCheck size={36} className="mx-auto text-slate-400 mb-3" />
          <h3 className="font-bold text-slate-800 text-base">No Saved Jobs Yet</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Click the bookmark icon on any job card to save opportunities for future review and application.
          </p>
          <Link
            to="/recommendations"
            className="mt-4 inline-flex items-center space-x-1.5 px-4 py-2 bg-brand-600 text-white rounded-xl text-xs font-bold shadow-sm"
          >
            <span>Explore Recommendations</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      )}
    </div>
  );
};

export default SavedJobsPage;
