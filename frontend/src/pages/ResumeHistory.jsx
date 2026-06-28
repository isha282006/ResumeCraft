import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Trash2,
  GitCompare,
  FileText,
  AlertCircle,
  Bookmark,
  Calendar,
  Filter
} from 'lucide-react';
import api from '../utils/api';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';

const ResumeHistory = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [reports, setReports] = useState([]);
  const [jobRoles, setJobRoles] = useState([]);
  
  // Search & Filter parameters
  const [search, setSearch] = useState('');
  const [selectedJobRoleId, setSelectedJobRoleId] = useState('');
  const [minScore, setMinScore] = useState('');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);

  // Resume Comparison selection list
  const [selectedReports, setSelectedReports] = useState([]);

  useEffect(() => {
    fetchData();
  }, [selectedJobRoleId, minScore, onlyBookmarked]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Fetch reports with current filter params
      const params = {};
      if (selectedJobRoleId) params.jobRoleId = selectedJobRoleId;
      if (minScore) params.minScore = minScore;
      if (onlyBookmarked) params.bookmarked = 'true';

      const [reportsRes, rolesRes] = await Promise.all([
        api.get('/reports', { params }),
        api.get('/job-roles')
      ]);

      if (reportsRes.data.success) {
        setReports(reportsRes.data.data);
      }
      if (rolesRes.data.success) {
        setJobRoles(rolesRes.data.data);
      }
    } catch (err) {
      console.error('Error fetching history details:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    fetchData();
  };

  const handleCheckboxChange = (reportId) => {
    setSelectedReports((prev) => {
      if (prev.includes(reportId)) {
        return prev.filter((id) => id !== reportId);
      }
      if (prev.length >= 2) {
        // limit to max 2 selections, replace the oldest one
        return [prev[1], reportId];
      }
      return [...prev, reportId];
    });
  };

  const triggerCompare = () => {
    if (selectedReports.length !== 2) return;
    navigate(`/compare?reportId1=${selectedReports[0]}&reportId2=${selectedReports[1]}`);
  };

  const handleDeleteReport = async (reportId) => {
    if (!window.confirm('Are you sure you want to delete this report? This action is irreversible.')) {
      return;
    }

    try {
      const res = await api.delete(`/reports/${reportId}`);
      if (res.data.success) {
        setReports((prev) => prev.filter((r) => r._id !== reportId));
        setSelectedReports((prev) => prev.filter((id) => id !== reportId));
      }
    } catch (err) {
      console.error('Failed to delete report:', err);
    }
  };

  const filteredReports = reports.filter((r) => {
    if (!search) return true;
    const term = search.toLowerCase();
    const fileMatch = r.resumeId?.filename?.toLowerCase().includes(term);
    const roleMatch = r.jobRoleId?.title?.toLowerCase().includes(term);
    return fileMatch || roleMatch;
  });

  return (
    <div className="flex flex-col gap-8 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 dark:border-darkBg-border pb-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white font-sans tracking-tight">Resume History</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Browse through your saved ATS scan evaluations and perform comparisons.
          </p>
        </div>

        {/* Floating compare button */}
        {selectedReports.length === 2 && (
          <Button
            variant="accent"
            onClick={triggerCompare}
            icon={GitCompare}
            className="font-bold animate-pulse flex items-center gap-1.5"
          >
            Compare Selected ({selectedReports.length})
          </Button>
        )}
      </div>

      {/* Filters Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="md:col-span-1 flex items-center relative">
          <input
            type="text"
            placeholder="Search by file name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-xs rounded-xl py-3 pl-10 pr-4 bg-lightBg-input dark:bg-darkBg-input border border-slate-200 dark:border-darkBg-border text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all duration-200"
          />
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 pointer-events-none" />
        </form>

        {/* Job Role select */}
        <select
          value={selectedJobRoleId}
          onChange={(e) => setSelectedJobRoleId(e.target.value)}
          className="text-xs rounded-xl py-3 px-4 bg-lightBg-input dark:bg-darkBg-input border border-slate-200 dark:border-darkBg-border text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all duration-200"
        >
          <option value="">All Job Roles</option>
          {jobRoles.map((role) => (
            <option key={role._id} value={role._id}>
              {role.title}
            </option>
          ))}
        </select>

        {/* Min Score filter */}
        <select
          value={minScore}
          onChange={(e) => setMinScore(e.target.value)}
          className="text-xs rounded-xl py-3 px-4 bg-lightBg-input dark:bg-darkBg-input border border-slate-200 dark:border-darkBg-border text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all duration-200"
        >
          <option value="">Any ATS Score</option>
          <option value="80">Excellent (80+)</option>
          <option value="60">Good Progress (60+)</option>
          <option value="40">Low (40+)</option>
        </select>

        {/* Bookmarked checkbox */}
        <label className="flex items-center gap-2 px-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={onlyBookmarked}
            onChange={(e) => setOnlyBookmarked(e.target.checked)}
            className="w-4 h-4 rounded text-emerald-500 border-slate-200 dark:border-darkBg-border focus:ring-emerald-500/20"
          />
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
            <Bookmark className="h-3.5 w-3.5 fill-amber-500/10 text-amber-500" /> Bookmarked Only
          </span>
        </label>
      </div>

      {/* Comparisons instruction banner */}
      <div className="p-3.5 rounded-xl bg-emerald-500/5 border border-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center gap-2">
        <GitCompare className="h-4.5 w-4.5" /> Check the checkboxes of exactly two reports below to compare their ATS score metrics side-by-side.
      </div>

      {/* Content List */}
      {loading ? (
        <LoadingSkeleton height="h-20" count={4} />
      ) : filteredReports.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <AlertCircle className="h-12 w-12 text-slate-300 dark:text-slate-600" />
          <p className="text-sm text-slate-400 dark:text-slate-500 italic">No matching reports or scan histories found.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {filteredReports.map((report) => (
            <GlassCard
              key={report._id}
              className="p-4 sm:p-5 border border-slate-200/50 dark:border-darkBg-border/40 hover:border-slate-300 dark:hover:border-slate-700/60 transition-all flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
            >
              {/* Left detail */}
              <div className="flex items-center gap-4 flex-1">
                <input
                  type="checkbox"
                  checked={selectedReports.includes(report._id)}
                  onChange={() => handleCheckboxChange(report._id)}
                  className="w-4.5 h-4.5 rounded text-emerald-500 border-slate-300 focus:ring-emerald-500/20 cursor-pointer"
                  title="Select for comparison"
                />

                <div className="p-3 rounded-xl bg-slate-100 dark:bg-darkBg-input text-slate-500 dark:text-slate-400">
                  <FileText className="h-6 w-6" />
                </div>

                <div className="flex flex-col gap-1 min-w-0">
                  <span className="text-sm font-bold text-slate-800 dark:text-white truncate max-w-[200px] sm:max-w-[400px]">
                    {report.resumeId?.filename || 'Deleted_Resume.pdf'}
                  </span>
                  <div className="flex flex-wrap gap-2 text-[10px] text-slate-400 dark:text-slate-500 items-center">
                    <span className="font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-darkBg-border px-2 py-0.5 rounded">
                      {report.jobRoleId ? report.jobRoleId.title : 'Generic Scan'}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" /> {new Date(report.createdAt).toLocaleDateString()}
                    </span>
                    {report.isBookmarked && (
                      <span className="text-amber-500 flex items-center gap-0.5">
                        ★ Bookmarked
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Right score and action buttons */}
              <div className="flex items-center justify-between sm:justify-end gap-6 border-t sm:border-0 pt-3 sm:pt-0">
                <div className="flex flex-col items-end">
                  <span className={`
                    text-base font-extrabold px-3 py-1 rounded-full
                    ${report.score >= 80 ? 'bg-emerald-500/10 text-emerald-500' : report.score >= 60 ? 'bg-amber-500/10 text-amber-500' : 'bg-red-500/10 text-red-500'}
                  `}>
                    {report.score} pts
                  </span>
                  <span className="text-[9px] text-slate-400 mt-1 uppercase tracking-wider font-bold">ATS Score</span>
                </div>

                <div className="flex items-center gap-2">
                  <Link to={`/analyze?reportId=${report._id}`}>
                    <Button variant="outline" size="sm" className="text-xs font-bold">
                      View Report
                    </Button>
                  </Link>
                  <button
                    onClick={() => handleDeleteReport(report._id)}
                    className="p-2.5 text-red-400 hover:text-red-500 hover:bg-red-500/5 rounded-xl transition-all"
                    title="Delete report"
                  >
                    <Trash2 className="h-4.5 w-4.5" />
                  </button>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
};

export default ResumeHistory;
