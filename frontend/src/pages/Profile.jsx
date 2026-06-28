import React, { useState } from 'react';
import { User, Mail, GraduationCap, Link2, Code2, Save, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import GlassCard from '../components/ui/GlassCard';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    university: user?.profile?.university || '',
    branch: user?.profile?.branch || '',
    gradYear: user?.profile?.gradYear || '',
    skills: user?.profile?.skills?.join(', ') || '',
    github: user?.profile?.github || '',
    linkedin: user?.profile?.linkedin || '',
    portfolio: user?.profile?.portfolio || ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email) {
      setError('Name and Email are required.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    // Format skills back into array
    const skillsArray = formData.skills
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const result = await updateProfile({
      name: formData.name,
      email: formData.email,
      profile: {
        university: formData.university,
        branch: formData.branch,
        gradYear: formData.gradYear,
        skills: skillsArray,
        github: formData.github,
        linkedin: formData.linkedin,
        portfolio: formData.portfolio
      }
    });

    setLoading(false);
    if (result.success) {
      setSuccess('Profile updated successfully!');
    } else {
      setError(result.error);
    }
  };

  return (
    <div className="flex flex-col gap-8 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 dark:border-darkBg-border pb-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white font-sans tracking-tight">My Profile</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage your personal credentials, education, and social portfolio URLs.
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

      <form onSubmit={handleSubmit} className="grid md:grid-cols-12 gap-6 items-start">
        {/* Left pane: core details */}
        <div className="md:col-span-4 flex flex-col gap-6">
          <GlassCard className="p-6 flex flex-col items-center text-center gap-4">
            <div className="w-24 h-24 rounded-full bg-emerald-500 text-white font-black text-4xl flex items-center justify-center border-4 border-emerald-500/20 shadow-md">
              {user?.name ? user.name[0].toUpperCase() : 'U'}
            </div>
            <div className="flex flex-col">
              <h2 className="text-base font-extrabold text-slate-800 dark:text-white tracking-tight">{user?.name}</h2>
              <span className="text-xs text-slate-400 mt-0.5">{user?.email}</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500 w-fit mx-auto mt-2 capitalize">
                {user?.role} Account
              </span>
            </div>
          </GlassCard>
        </div>

        {/* Right pane: form fields */}
        <div className="md:col-span-8 flex flex-col gap-6">
          <GlassCard className="p-6 sm:p-8">
            <div className="flex flex-col gap-6">
              
              {/* Account Credentials */}
              <div className="flex flex-col gap-4">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 pb-2 border-b border-slate-50 dark:border-darkBg-border/20">
                  <User className="h-4 w-4" /> Account Details
                </h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  <Input
                    label="Full Name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                  <Input
                    label="Email Address"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    disabled
                  />
                </div>
              </div>

              {/* Education Details */}
              <div className="flex flex-col gap-4">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 pb-2 border-b border-slate-50 dark:border-darkBg-border/20">
                  <GraduationCap className="h-4 w-4" /> Academic Background
                </h3>
                <Input
                  label="University / College"
                  name="university"
                  value={formData.university}
                  onChange={handleChange}
                  placeholder="State University of Tech"
                />
                <div className="grid sm:grid-cols-2 gap-4">
                  <Input
                    label="Branch / Major"
                    name="branch"
                    value={formData.branch}
                    onChange={handleChange}
                    placeholder="Computer Science Engineering"
                  />
                  <Input
                    label="Graduation Year (e.g. 2028)"
                    name="gradYear"
                    value={formData.gradYear}
                    onChange={handleChange}
                    placeholder="2028"
                  />
                </div>
              </div>

              {/* Technical skills */}
              <div className="flex flex-col gap-4">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 pb-2 border-b border-slate-50 dark:border-darkBg-border/20">
                  <Code2 className="h-4 w-4" /> Professional Skills
                </h3>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Core Skills (Comma separated)</label>
                  <textarea
                    name="skills"
                    value={formData.skills}
                    onChange={handleChange}
                    rows={3}
                    placeholder="React, JavaScript, Node.js, Express, MongoDB, Git"
                    className="w-full text-sm rounded-xl py-3 px-4 bg-lightBg-input dark:bg-darkBg-input border border-slate-200 dark:border-darkBg-border text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all"
                  />
                </div>
              </div>

              {/* Social Links */}
              <div className="flex flex-col gap-4">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 pb-2 border-b border-slate-50 dark:border-darkBg-border/20">
                  <Link2 className="h-4 w-4" /> Social Profiles
                </h3>
                <div className="grid sm:grid-cols-3 gap-4">
                  <Input
                    label="GitHub URL"
                    name="github"
                    value={formData.github}
                    onChange={handleChange}
                    placeholder="https://github.com/user"
                  />
                  <Input
                    label="LinkedIn URL"
                    name="linkedin"
                    value={formData.linkedin}
                    onChange={handleChange}
                    placeholder="https://linkedin.com/in/user"
                  />
                  <Input
                    label="Portfolio Website"
                    name="portfolio"
                    value={formData.portfolio}
                    onChange={handleChange}
                    placeholder="https://mywebsite.dev"
                  />
                </div>
              </div>

              {/* Save Button */}
              <Button
                type="submit"
                variant="primary"
                loading={loading}
                className="py-3.5 font-bold self-end"
              >
                Save Changes
              </Button>

            </div>
          </GlassCard>
        </div>
      </form>
    </div>
  );
};

export default Profile;
