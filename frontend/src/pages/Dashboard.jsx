import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  LineChart as ChartIcon,
  Plus,
  ArrowRight,
  TrendingUp,
  AlertCircle,
  FolderMinus,
  CheckSquare
} from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/ui/GlassCard';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import Button from '../components/ui/Button';
import { ScoreRadial, ScoreProgressLine, CategoryBarChart } from '../components/Charts';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const res = await api.get('/reports/dashboard/stats');
        if (res.data.success) {
          setDashboardData(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching dashboard statistics:', err);
        setError('Failed to fetch dashboard data. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col gap-6 w-full">
        <div className="h-8 w-48 bg-slate-200 dark:bg-darkBg-border rounded-lg animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <LoadingSkeleton height="h-28" count={4} />
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 flex flex-col gap-6">
            <LoadingSkeleton height="h-64" />
            <LoadingSkeleton height="h-44" />
          </div>
          <LoadingSkeleton height="h-96" />
        </div>
      </div>
    );
  }

  const { stats = {}, sectionAverages = {}, scoreProgress = [], recentAnalyses = [] } = dashboardData || {};

  const metrics = [
    { label: 'Total Analyses', value: stats.totalAnalyses || 0, trend: '↑ 20% this month', color: 'text-emerald-500' },
    { label: 'Average ATS Score', value: `${stats.averageScore || 0}%`, trend: '↑ 12% this month', color: 'text-emerald-500' },
    { label: 'Bookmarked Reports', value: stats.bookmarkedCount || 0, trend: '↑ 15% this month', color: 'text-emerald-500' },
    { label: 'Uploaded Resumes', value: stats.totalResumes || 0, trend: '↑ 10% this month', color: 'text-emerald-500' }
  ];

  return (
    <div className="flex flex-col gap-8 w-full">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-800 dark:text-white font-sans">Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Welcome back, <span className="font-semibold text-slate-700 dark:text-slate-300">{user?.name}</span>! Let's improve your resume today.
          </p>
        </div>
        <Link to="/analyze">
          <Button variant="primary" size="md" className="font-bold flex items-center gap-2">
            <Plus className="h-4.5 w-4.5" /> Upload New Resume
          </Button>
        </Link>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m, idx) => (
          <GlassCard key={idx} className="p-5 flex flex-col gap-2">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{m.label}</span>
            <div className="flex justify-between items-baseline mt-1">
              <span className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white">{m.value}</span>
              <span className="text-[10px] font-bold text-emerald-500">{m.trend}</span>
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* Left Column: Recent and Progress */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          
          {/* Recent Analyses */}
          <GlassCard className="p-6">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-darkBg-border pb-4 mb-4">
              <h2 className="text-base font-extrabold text-slate-800 dark:text-white tracking-tight flex items-center gap-2">
                <FileText className="h-5 w-5 text-emerald-500" /> Recent Analyses
              </h2>
              <Link to="/history" className="text-xs font-bold text-emerald-500 hover:text-emerald-600 flex items-center gap-1">
                View History <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            {recentAnalyses.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 gap-3">
                <FolderMinus className="h-10 w-10 text-slate-300 dark:text-slate-600" />
                <p className="text-sm text-slate-400 dark:text-slate-500 italic">No resumes analyzed yet.</p>
                <Link to="/analyze">
                  <Button variant="outline" size="sm" className="font-bold mt-2">
                    Analyze First Resume
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {recentAnalyses.map((report, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border border-slate-200 dark:border-darkBg-border bg-white/40 dark:bg-darkBg-card/40 flex items-center justify-between gap-4 hover:bg-slate-100 dark:hover:bg-darkBg-card/80 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-500">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-slate-800 dark:text-white truncate max-w-[150px] sm:max-w-[280px]">
                          {report.filename}
                        </span>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                          {report.jobRole} • Analyzed on {report.date}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className={`
                        text-xs font-extrabold px-2.5 py-1 rounded-full
                        ${report.score >= 80 ? 'bg-emerald-500/10 text-emerald-500' : report.score >= 60 ? 'bg-amber-500/10 text-amber-500' : 'bg-red-500/10 text-red-500'}
                      `}>
                        {report.score} pts
                      </span>
                      <Link to={`/analyze?reportId=${report.reportId}`}>
                        <Button variant="outline" size="sm" className="text-xs font-bold">
                          View Report
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>

          {/* Score Progress Chart */}
          <GlassCard className="p-6">
            <h2 className="text-base font-extrabold text-slate-800 dark:text-white tracking-tight flex items-center gap-2 border-b border-slate-100 dark:border-darkBg-border pb-4 mb-6">
              <ChartIcon className="h-5 w-5 text-emerald-500" /> Score Progress Timeline
            </h2>
            <div className="py-2">
              <ScoreProgressLine data={scoreProgress} height={160} />
            </div>
          </GlassCard>

        </div>

        {/* Right Column: Score Breakdown */}
        <div className="flex flex-col gap-6">
          
          {/* Average ATS Score Gauge */}
          <GlassCard className="p-6 flex flex-col items-center justify-center">
            <h2 className="text-base font-extrabold text-slate-800 dark:text-white tracking-tight self-start border-b border-slate-100 dark:border-darkBg-border pb-4 mb-6 w-full">
              System Average Gauge
            </h2>
            <ScoreRadial score={stats.averageScore || 0} size={150} />
          </GlassCard>

          {/* Component breakdown averages */}
          <GlassCard className="p-6">
            <h2 className="text-base font-extrabold text-slate-800 dark:text-white tracking-tight border-b border-slate-100 dark:border-darkBg-border pb-4 mb-4 flex items-center gap-2">
              <CheckSquare className="h-5 w-5 text-emerald-500" /> Category Breakdown
            </h2>
            <CategoryBarChart sectionScores={sectionAverages} />
          </GlassCard>

        </div>

      </div>
    </div>
  );
};

export default Dashboard;
