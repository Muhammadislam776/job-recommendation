import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import {
  Briefcase,
  Plus,
  Search,
  Edit2,
  Trash2,
  RefreshCw,
  X,
  Check,
  MapPin,
  Clock,
  Sparkles
} from 'lucide-react';

const AdminJobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);

  // Form states
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [description, setDescription] = useState('');
  const [requiredSkills, setRequiredSkills] = useState('');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');
  const [experience, setExperience] = useState('0-2 years');
  const [employmentType, setEmploymentType] = useState('Full-time');
  const [salary, setSalary] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await api.get('/jobs?limit=100');
      if (res.data.success) {
        setJobs(res.data.data.jobs || []);
      }
    } catch (err) {
      toast.error('Failed to load job listings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const openCreateModal = () => {
    setEditingJob(null);
    setTitle('');
    setCompany('');
    setDescription('');
    setRequiredSkills('');
    setCategory('Software Engineering');
    setLocation('Remote');
    setExperience('1-3 years');
    setEmploymentType('Full-time');
    setSalary('$90,000 - $120,000');
    setModalOpen(true);
  };

  const openEditModal = (job) => {
    setEditingJob(job);
    setTitle(job.title || '');
    setCompany(job.company || '');
    setDescription(job.description || '');
    setRequiredSkills(Array.isArray(job.required_skills) ? job.required_skills.join(', ') : job.required_skills || '');
    setCategory(job.category || '');
    setLocation(job.location || '');
    setExperience(job.experience || '');
    setEmploymentType(job.employment_type || 'Full-time');
    setSalary(job.salary || '');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !company || !description || !category || !location) {
      toast.error('Please fill in all required fields.');
      return;
    }

    setSubmitting(true);
    const payload = {
      title,
      company,
      description,
      required_skills: requiredSkills.split(',').map((s) => s.trim()).filter(Boolean),
      category,
      location,
      experience,
      employment_type: employmentType,
      salary
    };

    try {
      if (editingJob) {
        const res = await api.put(`/jobs/${editingJob.id}`, payload);
        if (res.data.success) {
          toast.success('Job posting updated successfully!');
          setModalOpen(false);
          fetchJobs();
        }
      } else {
        const res = await api.post('/jobs', payload);
        if (res.data.success) {
          toast.success('New job posting created successfully!');
          setModalOpen(false);
          fetchJobs();
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (jobId, jobTitle) => {
    if (!window.confirm(`Delete job opening: "${jobTitle}"?`)) return;
    try {
      const res = await api.delete(`/jobs/${jobId}`);
      if (res.data.success) {
        toast.success('Job deleted successfully.');
        setJobs(jobs.filter((j) => j.id !== jobId));
      }
    } catch (err) {
      toast.error('Failed to delete job.');
    }
  };

  const filtered = jobs.filter(
    (j) =>
      j.title?.toLowerCase().includes(search.toLowerCase()) ||
      j.company?.toLowerCase().includes(search.toLowerCase()) ||
      j.category?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Job Postings Management</h1>
          <p className="text-xs text-slate-400 mt-1">
            Create, update, or remove job opportunities included in the TF-IDF feature matrix.
          </p>
        </div>

        <div className="flex items-center space-x-2 self-start sm:self-auto">
          <button
            onClick={openCreateModal}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl flex items-center space-x-1.5 transition shadow-sm"
          >
            <Plus size={16} />
            <span>Create New Job</span>
          </button>
          <button
            onClick={fetchJobs}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl border border-slate-700 transition"
            title="Refresh"
          >
            <RefreshCw size={15} />
          </button>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
        <input
          type="text"
          placeholder="Filter by title, company, category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-amber-500"
        />
      </div>

      {/* Jobs Table */}
      <div className="bg-slate-950 rounded-3xl border border-slate-800 overflow-hidden shadow-2xs">
        {loading ? (
          <div className="p-8 text-center text-slate-400 text-xs">Loading job corpus...</div>
        ) : filtered.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/80 text-slate-400 border-b border-slate-800 uppercase font-semibold text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 px-5">ID</th>
                  <th className="py-3 px-5">Job Title & Company</th>
                  <th className="py-3 px-5">Category</th>
                  <th className="py-3 px-5">Location</th>
                  <th className="py-3 px-5">Required Skills</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filtered.map((j) => (
                  <tr key={j.id} className="hover:bg-slate-900/40 transition">
                    <td className="py-3.5 px-5 font-mono text-slate-500">#{j.id}</td>
                    <td className="py-3.5 px-5">
                      <span className="font-bold text-white block text-sm">{j.title}</span>
                      <span className="text-slate-400 text-xs font-semibold">{j.company}</span>
                    </td>
                    <td className="py-3.5 px-5">
                      <span className="px-2 py-0.5 rounded-md bg-slate-900 text-slate-300 border border-slate-800 font-mono text-[10px]">
                        {j.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-slate-300">{j.location}</td>
                    <td className="py-3.5 px-5">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {j.required_skills?.slice(0, 3).map((s) => (
                          <span key={s} className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 rounded text-[10px] text-amber-300 font-mono">
                            {s}
                          </span>
                        ))}
                        {j.required_skills?.length > 3 && (
                          <span className="text-[10px] text-slate-500">+{j.required_skills.length - 3}</span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-5 text-right space-x-2">
                      <button
                        onClick={() => openEditModal(j)}
                        className="p-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 rounded-lg transition"
                        title="Edit Job"
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        onClick={() => handleDelete(j.id, j.title)}
                        className="p-1.5 bg-rose-950/30 hover:bg-rose-900/50 border border-rose-800/40 text-rose-400 rounded-lg transition"
                        title="Delete Job"
                      >
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-center text-slate-500 text-xs">No jobs found matching criteria.</div>
        )}
      </div>

      {/* Modal for Create / Edit */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 w-full max-w-2xl text-slate-100 shadow-2xl space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="font-extrabold text-lg text-white">
                {editingJob ? `Edit Job Posting (#${editingJob.id})` : 'Create New Job Posting'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Job Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Senior Machine Learning Engineer"
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Company Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g. NeuralCraft AI"
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Category *
                  </label>
                  <input
                    type="text"
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="e.g. Artificial Intelligence, Web Development"
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Location *
                  </label>
                  <input
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. San Francisco, CA or Remote"
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Experience Level
                  </label>
                  <input
                    type="text"
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    placeholder="e.g. 2-4 years, Entry-Level"
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Salary Range
                  </label>
                  <input
                    type="text"
                    value={salary}
                    onChange={(e) => setSalary(e.target.value)}
                    placeholder="e.g. $120,000 - $150,000"
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Required Skills (Comma-separated)
                </label>
                <input
                  type="text"
                  value={requiredSkills}
                  onChange={(e) => setRequiredSkills(e.target.value)}
                  placeholder="e.g. Python, PyTorch, Docker, Kubernetes, SQL"
                  className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Full Description *
                </label>
                <textarea
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Detailed role responsibilities, tech stack, and qualifications..."
                  className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 text-xs font-semibold rounded-xl hover:bg-slate-700 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold rounded-xl transition shadow-sm disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : editingJob ? 'Save Changes' : 'Publish Job'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminJobsPage;
