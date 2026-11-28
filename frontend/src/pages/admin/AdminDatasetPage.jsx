import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import {
  Database,
  UploadCloud,
  Cpu,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Sparkles,
  Layers
} from 'lucide-react';

const AdminDatasetPage = () => {
  const [file, setFile] = useState(null);
  const [clearExisting, setClearExisting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [mlMetrics, setMlMetrics] = useState(null);
  const [retraining, setRetraining] = useState(false);

  const fetchDatasetStats = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/ml-metrics');
      if (res.data.success) {
        setMlMetrics(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDatasetStats();
  }, []);

  const handleImportSubmit = async (e) => {
    e.preventDefault();
    setRetraining(true);

    const formData = new FormData();
    if (file) {
      formData.append('file', file);
    }
    formData.append('clear', clearExisting ? 'true' : 'false');

    try {
      const res = await api.post('/admin/dataset/import', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.success) {
        toast.success(res.data.message || 'Dataset imported and model retrained successfully!');
        setFile(null);
        await fetchDatasetStats();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Import failed.');
    } finally {
      setRetraining(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs font-semibold mb-2 border border-amber-500/20">
          <Database size={14} />
          <span>Kaggle Dataset Integration & Vector Engine</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
          Dataset & Machine Learning Pipeline
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Import new Kaggle job datasets, clean text features, and re-train the Scikit-learn TF-IDF vectorizer model.
        </p>
      </div>

      {/* Dataset Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Jobs in Active Corpus
          </span>
          <span className="text-3xl font-black text-white">{mlMetrics?.dataset_size || 0}</span>
          <p className="text-xs text-slate-500 mt-1">Preprocessed records</p>
        </div>

        <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
            TF-IDF Vocabulary Size
          </span>
          <span className="text-3xl font-black text-amber-400">{mlMetrics?.vocabulary_size || 0}</span>
          <p className="text-xs text-slate-500 mt-1">N-gram tokens extracted</p>
        </div>

        <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Ranking Quality
          </span>
          <span className="text-3xl font-black text-emerald-400">
            {mlMetrics?.recommendation_ranking?.['ndcg@5'] ? `${(mlMetrics.recommendation_ranking['ndcg@5'] * 100).toFixed(1)}%` : 'Active'}
          </span>
          <p className="text-xs text-slate-500 mt-1">NDCG@5 Benchmark</p>
        </div>
      </div>

      {/* CSV Import Form */}
      <div className="bg-slate-950 p-6 md:p-8 rounded-3xl border border-slate-800 shadow-xl space-y-6">
        <div className="flex items-center space-x-3 border-b border-slate-800 pb-4">
          <UploadCloud size={22} className="text-amber-400" />
          <div>
            <h3 className="font-bold text-white text-base">Import CSV Dataset & Retrain Model</h3>
            <p className="text-xs text-slate-400">
              Upload a Kaggle CSV or trigger re-processing of the default dataset file
            </p>
          </div>
        </div>

        <form onSubmit={handleImportSubmit} className="space-y-5">
          <div className="p-6 bg-slate-900/60 rounded-2xl border border-dashed border-slate-700 text-center">
            <input
              type="file"
              id="csv-upload"
              accept=".csv"
              onChange={(e) => setFile(e.target.files[0])}
              className="hidden"
            />
            {file ? (
              <div className="space-y-1">
                <p className="text-xs font-bold text-white">{file.name}</p>
                <p className="text-[11px] text-slate-400">{(file.size / 1024).toFixed(1)} KB &bull; Ready to Import</p>
                <label
                  htmlFor="csv-upload"
                  className="text-xs font-semibold text-amber-400 hover:underline cursor-pointer block mt-2"
                >
                  Choose a different CSV file
                </label>
              </div>
            ) : (
              <div>
                <label
                  htmlFor="csv-upload"
                  className="text-xs font-bold text-amber-400 hover:text-amber-300 cursor-pointer block"
                >
                  Click to select a custom Kaggle CSV dataset
                </label>
                <p className="text-[11px] text-slate-500 mt-1">
                  Or leave blank to re-import and retrain from the bundled <code className="text-slate-300 font-mono">dataset/jobs.csv</code>
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center space-x-2 text-xs text-slate-300 pt-1">
            <input
              type="checkbox"
              id="clear-db"
              checked={clearExisting}
              onChange={(e) => setClearExisting(e.target.checked)}
              className="rounded accent-amber-500 cursor-pointer"
            />
            <label htmlFor="clear-db" className="cursor-pointer">
              Clear existing database postings before import (Fresh overwrite)
            </label>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={retraining}
              className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl text-xs flex items-center space-x-2 transition shadow-sm disabled:opacity-50"
            >
              {retraining ? (
                <>
                  <RefreshCw size={15} className="animate-spin" />
                  <span>Processing & Retraining TF-IDF Engine...</span>
                </>
              ) : (
                <>
                  <Cpu size={15} />
                  <span>Import & Train Model</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Dataset Schema Information */}
      <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 space-y-4">
        <h3 className="font-bold text-white text-sm">Supported CSV Field Format</h3>
        <p className="text-xs text-slate-400">
          The ingestion preprocessor automatically normalizes and parses the following column headers from Kaggle datasets:
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs font-mono">
          <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800 text-slate-300">
            <span className="text-amber-400 font-bold block">title</span>
            Job designation
          </div>
          <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800 text-slate-300">
            <span className="text-amber-400 font-bold block">company</span>
            Hiring organization
          </div>
          <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800 text-slate-300">
            <span className="text-amber-400 font-bold block">required_skills</span>
            Comma-separated skills
          </div>
          <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800 text-slate-300">
            <span className="text-amber-400 font-bold block">category</span>
            Domain / Industry
          </div>
          <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800 text-slate-300">
            <span className="text-amber-400 font-bold block">location</span>
            City, state or Remote
          </div>
          <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800 text-slate-300">
            <span className="text-amber-400 font-bold block">description</span>
            Full job specification
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDatasetPage;
