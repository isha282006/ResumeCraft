import React, { useState, useEffect } from 'react';
import {
  Users,
  Shield,
  Trash2,
  Plus,
  Edit2,
  BookOpen,
  PieChart,
  Save,
  AlertCircle,
  HelpCircle
} from 'lucide-react';
import api from '../utils/api';
import GlassCard from '../components/ui/GlassCard';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';

const AdminPanel = () => {
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);
  const [jobRoles, setJobRoles] = useState([]);
  
  // Job role CRUD states
  const [editingRoleId, setEditingRoleId] = useState(null);
  const [roleForm, setRoleForm] = useState({
    title: '',
    description: '',
    keywords: '',
    suggestedKeywords: ''
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [analyticsRes, rolesRes] = await Promise.all([
        api.get('/reports/admin/analytics'),
        api.get('/job-roles')
      ]);

      if (analyticsRes.data.success) {
        setAnalytics(analyticsRes.data.data);
      }
      if (rolesRes.data.success) {
        setJobRoles(rolesRes.data.data);
      }
    } catch (err) {
      console.error('Error fetching admin data:', err);
      setError('Failed to fetch system data.');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleInputChange = (e) => {
    setRoleForm({ ...roleForm, [e.target.name]: e.target.value });
  };

  const handleRoleSubmit = async (e) => {
    e.preventDefault();
    if (!roleForm.title || !roleForm.keywords) {
      setError('Role Title and Keywords are required.');
      return;
    }

    setFormLoading(true);
    setError('');
    setSuccess('');

    // Parse keywords arrays
    const keywordsArray = roleForm.keywords.split(',').map(s => s.trim().toLowerCase()).filter(s => s.length > 0);
    const suggestedArray = roleForm.suggestedKeywords.split(',').map(s => s.trim().toLowerCase()).filter(s => s.length > 0);

    const payload = {
      title: roleForm.title,
      description: roleForm.description,
      keywords: keywordsArray,
      suggestedKeywords: suggestedArray
    };

    try {
      if (editingRoleId) {
        // Update role
        const res = await api.put(`/job-roles/${editingRoleId}`, payload);
        if (res.data.success) {
          setSuccess('Job role updated successfully!');
          setJobRoles(prev => prev.map(r => r._id === editingRoleId ? res.data.data : r));
        }
      } else {
        // Create role
        const res = await api.post('/job-roles', payload);
        if (res.data.success) {
          setSuccess('New job role created successfully!');
          setJobRoles(prev => [...prev, res.data.data]);
        }
      }
      // Reset form
      setEditingRoleId(null);
      setRoleForm({ title: '', description: '', keywords: '', suggestedKeywords: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleEditRole = (role) => {
    setEditingRoleId(role._id);
    setRoleForm({
      title: role.title,
      description: role.description || '',
      keywords: role.keywords.join(', '),
      suggestedKeywords: role.suggestedKeywords.join(', ')
    });
    setError('');
    setSuccess('');
  };

  const handleDeleteRole = async (roleId) => {
    if (!window.confirm('Are you sure you want to delete this job role?')) return;
    try {
      const res = await api.delete(`/job-roles/${roleId}`);
      if (res.data.success) {
        setJobRoles(prev => prev.filter(r => r._id !== roleId));
        setSuccess('Job role deleted successfully.');
      }
    } catch (err) {
      console.error(err);
      setError('Failed to delete job role.');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-6 w-full py-8">
        <LoadingSkeleton height="h-10 w-48" />
        <LoadingSkeleton height="h-96" />
      </div>
    );
  }

  const { metrics = {}, usersList = [], recentUsers = [] } = analytics || {};

  return (
    <div className="flex flex-col gap-8 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 dark:border-darkBg-border pb-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white font-sans tracking-tight flex items-center gap-2">
            <Shield className="h-8 w-8 text-amber-500" /> Admin Panel
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Oversee system stats, manage registered users, and edit ATS job role keywords.
          </p>
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm font-semibold flex items-center gap-2">
          <AlertCircle className="h-5 w-5" /> {error}
        </div>
      )}

      {success && (
        <div className="px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-sm font-semibold flex items-center gap-2">
          <Save className="h-5 w-5" /> {success}
        </div>
      )}

      {/* Analytics widgets row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'System Users', value: metrics.totalUsers || 0, icon: Users },
          { label: 'Scanned Resumes', value: metrics.totalResumes || 0, icon: BookOpen },
          { label: 'Analyses Reports', value: metrics.totalReports || 0, icon: PieChart },
          { label: 'Configured Roles', value: metrics.totalRoles || 0, icon: Shield },
          { label: 'Avg ATS Score', value: `${metrics.systemAverageScore || 0}%`, icon: Shield }
        ].map((item, idx) => (
          <GlassCard key={idx} className="p-4 flex flex-col gap-1.5">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{item.label}</span>
            <span className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white mt-1">{item.value}</span>
          </GlassCard>
        ))}
      </div>

      {/* Job Roles Management Section */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        
        {/* Left column: Add/Edit Job Role Form */}
        <div className="lg:col-span-5">
          <GlassCard className="p-6">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest pb-2 border-b border-slate-50 dark:border-darkBg-border/20 mb-4 flex items-center gap-1.5">
              {editingRoleId ? 'Edit Job Role' : 'Create Job Role'}
            </h3>

            <form onSubmit={handleRoleSubmit} className="flex flex-col gap-4">
              <Input
                label="Role Title"
                name="title"
                value={roleForm.title}
                onChange={handleRoleInputChange}
                placeholder="Frontend Developer"
                required
              />
              <Input
                label="Description"
                name="description"
                value={roleForm.description}
                onChange={handleRoleInputChange}
                placeholder="Specializes in React..."
              />
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Mandatory Keywords (Comma separated)</label>
                <textarea
                  name="keywords"
                  value={roleForm.keywords}
                  onChange={handleRoleInputChange}
                  rows={3}
                  placeholder="react, redux, javascript, html, css"
                  className="w-full text-sm rounded-xl py-3 px-4 bg-lightBg-input dark:bg-darkBg-input border border-slate-200 dark:border-darkBg-border text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Suggested Keywords (Comma separated)</label>
                <textarea
                  name="suggestedKeywords"
                  value={roleForm.suggestedKeywords}
                  onChange={handleRoleInputChange}
                  rows={2}
                  placeholder="next.js, vue, graphql"
                  className="w-full text-sm rounded-xl py-3 px-4 bg-lightBg-input dark:bg-darkBg-input border border-slate-200 dark:border-darkBg-border text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all"
                />
              </div>

              <div className="flex justify-between items-center mt-2 gap-4">
                {editingRoleId && (
                  <Button
                    variant="outline"
                    className="font-bold text-xs"
                    onClick={() => {
                      setEditingRoleId(null);
                      setRoleForm({ title: '', description: '', keywords: '', suggestedKeywords: '' });
                    }}
                  >
                    Cancel
                  </Button>
                )}
                <Button
                  type="submit"
                  variant="primary"
                  loading={formLoading}
                  className="flex-1 py-3.5 font-bold"
                >
                  {editingRoleId ? 'Save Changes' : 'Create Role'}
                </Button>
              </div>
            </form>
          </GlassCard>
        </div>

        {/* Right column: Configured Job Roles List */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <GlassCard className="p-6">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest pb-2 border-b border-slate-50 dark:border-darkBg-border/20 mb-4">
              Configured Job Roles ({jobRoles.length})
            </h3>

            <div className="flex flex-col gap-3 max-h-[400px] overflow-y-auto pr-1">
              {jobRoles.map((role) => (
                <div key={role._id} className="p-4 rounded-xl border border-slate-100 dark:border-darkBg-border/40 bg-slate-50/30 dark:bg-darkBg-card/30 flex justify-between items-center gap-4">
                  <div className="flex flex-col gap-1 min-w-0">
                    <span className="text-sm font-bold text-slate-800 dark:text-white truncate">{role.title}</span>
                    <span className="text-[10px] text-slate-400 truncate max-w-[300px]" title={role.keywords.join(', ')}>
                      Keywords: {role.keywords.join(', ')}
                    </span>
                  </div>
                  <div className="flex gap-2.5">
                    <button
                      onClick={() => handleEditRole(role)}
                      className="p-2 text-slate-400 hover:text-emerald-500 hover:bg-emerald-500/5 rounded-lg transition-colors"
                      title="Edit role"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteRole(role._id)}
                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-500/5 rounded-lg transition-colors"
                      title="Delete role"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

      </div>

      {/* Registered System Users Section */}
      <GlassCard className="p-6">
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest pb-2 border-b border-slate-50 dark:border-darkBg-border/20 mb-4">
          Registered System Users ({usersList.length})
        </h3>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-darkBg-border text-slate-400 font-bold">
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4 text-center">Analyses Scans</th>
                <th className="py-3 px-4">Last Active</th>
              </tr>
            </thead>
            <tbody>
              {usersList.map((usr) => (
                <tr key={usr._id} className="border-b border-slate-50 dark:border-darkBg-border/20 hover:bg-slate-50/40 dark:hover:bg-darkBg-card/40 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-800 dark:text-white">{usr.name}</td>
                  <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400">{usr.email}</td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${usr.role === 'admin' ? 'bg-amber-500/10 text-amber-500' : 'bg-slate-100 dark:bg-darkBg-border text-slate-400'}`}>
                      {usr.role}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-center font-semibold text-slate-700 dark:text-slate-300">{usr.analysesCount}</td>
                  <td className="py-3.5 px-4 text-slate-400">
                    {usr.lastAnalysisDate ? new Date(usr.lastAnalysisDate).toLocaleDateString() : 'Never'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
};

export default AdminPanel;
