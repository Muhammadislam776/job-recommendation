import React, { useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  UploadCloud,
  FileText,
  CheckCircle,
  AlertCircle,
  Sparkles,
  Save,
  Plus,
  X,
  BookOpen,
  Briefcase,
  Award,
  RefreshCw
} from 'lucide-react';

const ResumeAnalyzerPage = () => {
  const { refreshUserData } = useAuth();
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [parsedData, setParsedData] = useState(null);
  const [applying, setApplying] = useState(false);

  // Editable fields after extraction
  const [degree, setDegree] = useState('');
  const [university, setUniversity] = useState('');
  const [experience, setExperience] = useState('');
  const [skills, setSkills] = useState([]);
  const [newSkillInput, setNewSkillInput] = useState('');
  const [certifications, setCertifications] = useState('');
  const [projects, setProjects] = useState('');

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (!selected) return;

    if (selected.type !== 'application/pdf' && !selected.name.endsWith('.pdf')) {
      toast.error('Only PDF documents are supported.');
      return;
    }

    if (selected.size > 16 * 1024 * 1024) {
      toast.error('File size exceeds the 16MB limit.');
      return;
    }

    setFile(selected);
  };

  const handleUploadAndAnalyze = async () => {
    if (!file) {
      toast.error('Please select a PDF file first.');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    try {
      const res = await api.post('/resume/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.success) {
        const parsed = res.data.data.parsed;
        setParsedData(parsed);
        // Pre-fill editable state
        setDegree(parsed.degree || '');
        setUniversity(parsed.university || '');
        setExperience(parsed.experience || '');
        setSkills(parsed.skills || []);
        setCertifications(parsed.certifications || '');
        setProjects(parsed.projects || '');
        toast.success('Resume analyzed successfully! You can review and edit below.');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Resume upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleAddSkill = () => {
    if (!newSkillInput.trim()) return;
    const clean = newSkillInput.trim().toLowerCase();
    if (!skills.includes(clean)) {
      setSkills([...skills, clean]);
      setNewSkillInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  const handleApplyToProfile = async () => {
    setApplying(true);
    try {
      const payload = {
        degree,
        university,
        education: `${degree} - ${university}`.trim(),
        experience,
        skills,
        certifications,
        projects
      };

      const res = await api.post('/resume/apply-to-profile', payload);
      if (res.data.success) {
        toast.success('Profile updated with your verified resume details!');
        await refreshUserData();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-semibold mb-2">
          <Sparkles size={14} />
          <span>NLP Resume Extraction Engine</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
          AI Resume Analyzer
        </h1>
        <p className="text-slate-600 text-sm mt-1">
          Upload your PDF resume. Our NLP parser will extract technical skills, education, and experience,
          allowing you to review and synchronize directly with your recommendation profile.
        </p>
      </div>

      {/* Upload Zone */}
      <div className="bg-white p-8 rounded-3xl border border-dashed border-brand-300 shadow-2xs hover:border-brand-500 transition text-center">
        <input
          type="file"
          id="resume-upload"
          accept=".pdf,application/pdf"
          onChange={handleFileChange}
          className="hidden"
        />

        <div className="w-16 h-16 bg-brand-50 text-brand-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <UploadCloud size={32} />
        </div>

        {file ? (
          <div className="space-y-2">
            <p className="text-sm font-bold text-slate-900">{file.name}</p>
            <p className="text-xs text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB &bull; PDF Document</p>
            <label
              htmlFor="resume-upload"
              className="text-xs font-semibold text-brand-600 hover:text-brand-700 cursor-pointer block mt-1"
            >
              Choose a different file
            </label>
          </div>
        ) : (
          <div>
            <label
              htmlFor="resume-upload"
              className="text-sm font-bold text-brand-600 hover:text-brand-700 cursor-pointer block"
            >
              Click to select a PDF resume
            </label>
            <p className="text-xs text-slate-500 mt-1">Maximum file size: 16 MB</p>
          </div>
        )}

        <div className="mt-6">
          <button
            onClick={handleUploadAndAnalyze}
            disabled={!file || uploading}
            className="px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl shadow-sm shadow-brand-600/30 transition text-sm disabled:opacity-50 inline-flex items-center space-x-2"
          >
            {uploading ? (
              <>
                <RefreshCw size={16} className="animate-spin" />
                <span>Extracting & Parsing with NLP...</span>
              </>
            ) : (
              <>
                <FileText size={16} />
                <span>Parse & Analyze Resume</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Extracted Details & Review Form */}
      {parsedData && (
        <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/80 shadow-2xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Extracted Resume Information</h2>
              <p className="text-xs text-slate-500">Verify and customize extracted details before saving to your profile</p>
            </div>
            <button
              onClick={handleApplyToProfile}
              disabled={applying}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-sm shadow-emerald-600/20 transition text-xs flex items-center space-x-1.5 self-start sm:self-auto disabled:opacity-50"
            >
              <Save size={15} />
              <span>{applying ? 'Saving...' : 'Apply to My Profile'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Degree */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Degree / Qualification
              </label>
              <input
                type="text"
                value={degree}
                onChange={(e) => setDegree(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
              />
            </div>

            {/* University */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                University / Institution
              </label>
              <input
                type="text"
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
              />
            </div>

            {/* Experience Summary */}
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Work Experience Summary ({parsedData.experience_years ? `${parsedData.experience_years} years detected` : 'Detected Experience'})
              </label>
              <textarea
                rows={3}
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
              />
            </div>

            {/* Certifications */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Certifications
              </label>
              <input
                type="text"
                value={certifications}
                onChange={(e) => setCertifications(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
              />
            </div>

            {/* Projects */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Projects Overview
              </label>
              <input
                type="text"
                value={projects}
                onChange={(e) => setProjects(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
              />
            </div>
          </div>

          {/* Extracted Skills Tag Cloud */}
          <div className="pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between mb-3">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Extracted Skills ({skills.length})
              </label>
              <span className="text-[11px] text-slate-400">Click &times; to remove or add missing skills</span>
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              {skills.map((s) => (
                <span
                  key={s}
                  className="inline-flex items-center space-x-1.5 px-3 py-1 bg-brand-50 text-brand-700 border border-brand-200/80 rounded-lg text-xs font-semibold capitalize"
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

            {/* Add skill input */}
            <div className="flex items-center space-x-2 max-w-sm">
              <input
                type="text"
                placeholder="Add skill (e.g. Docker, PyTorch)..."
                value={newSkillInput}
                onChange={(e) => setNewSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSkill();
                  }
                }}
                className="flex-1 px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
              />
              <button
                type="button"
                onClick={handleAddSkill}
                className="px-3 py-1.5 bg-slate-800 text-white text-xs font-semibold rounded-lg hover:bg-slate-900 transition flex items-center space-x-1"
              >
                <Plus size={14} />
                <span>Add</span>
              </button>
            </div>
          </div>

          {/* Raw Text Preview */}
          <div className="pt-4 border-t border-slate-100">
            <details className="text-xs text-slate-500">
              <summary className="cursor-pointer font-bold text-slate-700 hover:text-brand-600 mb-2">
                View Extracted Text Snippet ({parsedData.text_length} characters)
              </summary>
              <pre className="p-3 bg-slate-50 rounded-xl border border-slate-200 font-mono text-[11px] whitespace-pre-wrap text-slate-600 max-h-48 overflow-y-auto">
                {parsedData.raw_preview}
              </pre>
            </details>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResumeAnalyzerPage;
