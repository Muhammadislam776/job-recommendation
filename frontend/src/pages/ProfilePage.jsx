import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  User,
  Mail,
  GraduationCap,
  Briefcase,
  Compass,
  MapPin,
  Save,
  Plus,
  X,
  Award,
  Code2,
  CheckCircle2,
  FolderGit2
} from 'lucide-react';

const ProfilePage = () => {
  const { user, refreshUserData } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form states
  const [fullName, setFullName] = useState('');
  const [degree, setDegree] = useState('');
  const [university, setUniversity] = useState('');
  const [education, setEducation] = useState('');
  const [experience, setExperience] = useState('');
  const [preferredCategory, setPreferredCategory] = useState('');
  const [preferredLocation, setPreferredLocation] = useState('');
  const [certifications, setCertifications] = useState('');
  const [projects, setProjects] = useState('');

  // Skills
  const [skills, setSkills] = useState([]);
  const [newSkill, setNewSkill] = useState('');
  const [softSkills, setSoftSkills] = useState('');

  // Completion
  const [completionPct, setCompletionPct] = useState(0);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const res = await api.get('/profile');
        if (res.data.success) {
          const { user: u, profile: p, skills: s, completion_percentage } = res.data.data;
          setFullName(u.full_name || '');
          setDegree(p.degree || '');
          setUniversity(p.university || '');
          setEducation(p.education || '');
          setExperience(p.experience || '');
          setPreferredCategory(p.preferred_category || '');
          setPreferredLocation(p.preferred_location || '');
          setCertifications(p.certifications || '');
          setProjects(p.projects || '');
          setSkills(s.map((item) => item.skill_name));
          setSoftSkills(p.soft_skills?.join(', ') || '');
          setCompletionPct(completion_percentage || 0);
        }
      } catch (err) {
        toast.error('Failed to load profile data.');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleAddSkill = async () => {
    if (!newSkill.trim()) return;
    const clean = newSkill.trim().toLowerCase();
    if (skills.includes(clean)) {
      toast.error('Skill already in list.');
      return;
    }

    try {
      const res = await api.post('/profile/skills', { skill_name: clean, skill_type: 'technical' });
      if (res.data.success) {
        setSkills([...skills, clean]);
        setNewSkill('');
        toast.success(`Added ${clean}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add skill.');
    }
  };

  const handleRemoveSkill = async (skillToRemove) => {
    try {
      const res = await api.delete(`/profile/skills/${encodeURIComponent(skillToRemove)}`);
      if (res.data.success) {
        setSkills(skills.filter((s) => s !== skillToRemove));
        toast.success(`Removed ${skillToRemove}`);
      }
    } catch (err) {
      toast.error('Failed to remove skill.');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        full_name: fullName,
        degree,
        university,
        education: `${degree} - ${university}`.trim(),
        experience,
        preferred_category: preferredCategory,
        preferred_location: preferredLocation,
        certifications,
        projects,
        technical_skills: skills,
        soft_skills: softSkills
      };

      const res = await api.put('/profile', payload);
      if (res.data.success) {
        toast.success('Profile saved successfully!');
        await refreshUserData();
        // Update completion
        const fields = [fullName, degree, university, experience, preferredCategory, preferredLocation, skills.length > 0];
        const filled = fields.filter(Boolean).length;
        setCompletionPct(Math.round((filled / fields.length) * 100));
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse max-w-4xl mx-auto">
        <div className="h-20 bg-slate-200/80 rounded-2xl"></div>
        <div className="h-96 bg-slate-200/60 rounded-2xl"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Top Banner & Completion */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-600 text-white font-black text-2xl flex items-center justify-center shadow-md shadow-brand-500/20">
            {fullName ? fullName[0].toUpperCase() : 'U'}
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">{fullName || 'Candidate Profile'}</h1>
            <p className="text-xs text-slate-500">{user?.email} &bull; {user?.role?.replace('_', ' ')}</p>
          </div>
        </div>

        <div className="w-full sm:w-60">
          <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1.5">
            <span>Profile Completeness</span>
            <span className="text-brand-600">{completionPct}%</span>
          </div>
          <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
            <div
              className="bg-brand-600 h-full rounded-full transition-all duration-500"
              style={{ width: `${completionPct}%` }}
            ></div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSaveProfile} className="space-y-6">
        {/* Personal Details */}
        <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/80 shadow-2xs space-y-5">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center space-x-2">
            <User size={18} className="text-brand-600" />
            <span>Basic & Education Information</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Email Address (Read-only)
              </label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-100 border border-slate-200 rounded-xl text-slate-500 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Degree / Qualification
              </label>
              <input
                type="text"
                placeholder="e.g. B.S. in Computer Science"
                value={degree}
                onChange={(e) => setDegree(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                University / Institution
              </label>
              <input
                type="text"
                placeholder="e.g. Stanford University"
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
              />
            </div>
          </div>
        </div>

        {/* Experience & Preferences */}
        <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/80 shadow-2xs space-y-5">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center space-x-2">
            <Briefcase size={18} className="text-brand-600" />
            <span>Experience & Career Preferences</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Preferred Job Category
              </label>
              <input
                type="text"
                placeholder="e.g. Artificial Intelligence, Data Science, Web Development"
                value={preferredCategory}
                onChange={(e) => setPreferredCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Preferred Location
              </label>
              <input
                type="text"
                placeholder="e.g. Remote, San Francisco, New York"
                value={preferredLocation}
                onChange={(e) => setPreferredLocation(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Experience Summary & Key Responsibilities
              </label>
              <textarea
                rows={3}
                placeholder="Summarize your years of experience, primary roles, and tech stack used..."
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
              />
            </div>
          </div>
        </div>

        {/* Technical & Soft Skills Manager */}
        <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/80 shadow-2xs space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center space-x-2">
              <Code2 size={18} className="text-brand-600" />
              <span>Technical Skills Inventory ({skills.length})</span>
            </h2>
            <span className="text-xs text-slate-500">Used by TF-IDF Vectorizer</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {skills.map((s) => (
              <span
                key={s}
                className="inline-flex items-center space-x-1.5 px-3 py-1 bg-brand-50 text-brand-700 border border-brand-200/80 rounded-xl text-xs font-semibold capitalize"
              >
                <span>{s}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(s)}
                  className="hover:text-red-600 transition"
                >
                  <X size={13} />
                </button>
              </span>
            ))}
          </div>

          <div className="flex items-center space-x-2 max-w-sm pt-2">
            <input
              type="text"
              placeholder="Add skill (e.g. Python, SQL, Docker)..."
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddSkill();
                }
              }}
              className="flex-1 px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
            />
            <button
              type="button"
              onClick={handleAddSkill}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-xl transition flex items-center space-x-1"
            >
              <Plus size={14} />
              <span>Add</span>
            </button>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Soft Skills (Comma-separated)
            </label>
            <input
              type="text"
              placeholder="e.g. Team Leadership, Problem Solving, Agile Communication"
              value={softSkills}
              onChange={(e) => setSoftSkills(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
            />
          </div>
        </div>

        {/* Certifications & Projects */}
        <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/80 shadow-2xs space-y-5">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center space-x-2">
            <Award size={18} className="text-brand-600" />
            <span>Certifications & Key Projects</span>
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Certifications
              </label>
              <input
                type="text"
                placeholder="e.g. AWS Certified Solutions Architect, TensorFlow Developer Certificate"
                value={certifications}
                onChange={(e) => setCertifications(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Key Projects Highlights
              </label>
              <textarea
                rows={3}
                placeholder="Briefly describe 1-2 major software or machine learning projects you have built..."
                value={projects}
                onChange={(e) => setProjects(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
              />
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-8 py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl shadow-md shadow-brand-600/30 transition text-sm flex items-center space-x-2 disabled:opacity-50"
          >
            <Save size={16} />
            <span>{saving ? 'Saving Changes...' : 'Save Profile Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProfilePage;
