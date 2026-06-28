import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  FilePieChart,
  Search,
  Bookmark,
  Trash2,
  Calendar,
  AlertCircle
} from 'lucide-react';
import api from '../utils/api';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';

const Reports = () => {
  const { pathname } = useLocation();
  const [loading, setLoading] = useState(true);
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState('');
  const [onlyBookmarked, setOnlyBookmarked] = useState(pathname === '/bookmarks');

  useEffect(() => {
    fetchReports();
  }, [onlyBookmarked, pathname]);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const params = {};
      if (onlyBookmarked) params.bookmarked = 'true';
      const res = await api.get('/reports', { params });
      if (res.data.success) {
        setReports(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching reports:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteReport = async (reportId) => {
    if (!window.confirm('Delete this report?')) return;
    try {
      const res = await api.delete(`/reports/${reportId}`);
      if (res.data.success) {
        setReports(prev => prev.filter(r => r._id !== reportId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleBookmark = async (reportId) => {
    try {
      const res = await api.put(`/reports/${reportId}/bookmark`);
      if (res.data.success) {
        setReports(prev =>
          prev.map(r => (r._id === reportId ? { ...r, isBookmarked: res.data.data.isBookmarked } : r))
        );
      }
    } catch (err) {
      console.error(err);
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
          <h1 className="text-3xl font-black text-slate-800 dark:text-white font-sans tracking-tight">Reports</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Browse through your saved ATS scan evaluations and evaluations.
          </p>
        </div>
      </div>

      {/* Search & filters */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="relative flex-1">
          <input
            type="text"
            placeholder="Search by file name or job role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-xs rounded-xl py-3 pl-10 pr-4 bg-lightBg-input dark:bg-darkBg-input border border-slate-200 dark:border-darkBg-border text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
          />
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        </div>

        <button
          onClick={() => setOnlyBookmarked(!onlyBookmarked)}
          className={`
            px-4 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all focus:outline-none
            ${onlyBookmarked 
              ? 'border-amber-500 bg-amber-500/10 text-amber-500' 
              : 'border-slate-200 dark:border-darkBg-border text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-darkBg-card'
            }
          `}
        >
          <Bookmark className={`h-4 w-4 ${onlyBookmarked ? 'fill-amber-500' : ''}`} />
          Bookmarked Only
        </button>
      </div>

      {/* Reports List */}
      {loading ? (
        <LoadingSkeleton height="h-20" count={3} />
      ) : filteredReports.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <AlertCircle className="h-12 w-12 text-slate-300 dark:text-slate-600" />
          <p className="text-sm text-slate-400 dark:text-slate-500 italic">No reports found.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
          {filteredReports.map((report) => (
            <GlassCard key={report._id} className="p-5 border border-slate-200/50 dark:border-darkBg-border/40 hover:scale-[1.01] transition-all flex flex-col gap-4">
              <div className="flex justify-between items-start">
                <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-darkBg-input text-slate-500 dark:text-slate-400">
                  <FilePieChart className="h-6 w-6" />
                </div>
                <button
                  onClick={() => handleToggleBookmark(report._id)}
                  className={`p-1.5 rounded-lg border transition-all ${report.isBookmarked ? 'border-amber-500/30 bg-amber-500/10 text-amber-500' : 'border-transparent text-slate-300 hover:text-slate-400'}`}
                >
                  <Bookmark className={`h-4 w-4 ${report.isBookmarked ? 'fill-amber-500' : ''}`} />
                </button>
              </div>

              <div className="flex flex-col gap-1 min-w-0">
                <h3 className="text-sm font-extrabold text-slate-800 dark:text-white truncate" title={report.resumeId?.filename}>
                  {report.resumeId?.filename || 'Deleted_Resume.pdf'}
                </h3>
                <span className="text-[10px] text-slate-400 dark:text-slate-500">
                  Target Role: <span className="font-semibold text-slate-600 dark:text-slate-300">{report.jobRoleId ? report.jobRoleId.title : 'Generic Tech'}</span>
                </span>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 flex items-center gap-1 mt-1">
                  <Calendar className="h-3 w-3" /> {new Date(report.createdAt).toLocaleDateString()}
                </span>
              </div>

              <div className="flex justify-between items-center border-t border-slate-100 dark:border-darkBg-border/40 pt-3 mt-1">
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Score</span>
                  <span className={`text-base font-extrabold ${report.score >= 80 ? 'text-emerald-500' : report.score >= 60 ? 'text-amber-500' : 'text-red-500'}`}>
                    {report.score}/100
                  </span>
                </div>

                <div className="flex gap-2">
                  <Link to={`/analyze?reportId=${report._id}`}>
                    <Button variant="outline" size="sm" className="text-xs font-bold px-3 py-1.5">
                      Open
                    </Button>
                  </Link>
                  <button
                    onClick={() => handleDeleteReport(report._id)}
                    className="p-1.5 rounded-lg text-red-400 hover:text-red-500 hover:bg-red-500/5 transition-colors"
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

export default Reports;
