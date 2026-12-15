import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useStudent } from '../context/StudentContext';
import { SeoHead } from '../components/common/SeoHead';
import { Button } from '../components/common/Button';
import { CAREER_PATHS } from '../services/catalogData';
import { isValidHttpUrl, safeHref } from '../lib/validation';
import { GradingScale, StudentCertification, StudentProfileData, StudentProject } from '../types/database';
import {
  Award,
  CheckCircle2,
  FolderGit2,
  GraduationCap,
  Plus,
  ShieldCheck,
  Trash2,
  UserCircle,
} from 'lucide-react';
import { cn } from '../lib/utils';

export const ProfilePage: React.FC = () => {
  const { user, updateUserName } = useAuth();
  const { profile, updateProfile, academicSummary, skillAssessments } = useStudent();

  const [form, setForm] = useState<StudentProfileData>(profile);
  const [interestInput, setInterestInput] = useState('');
  const [savedBanner, setSavedBanner] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Project inline form
  const [projTitle, setProjTitle] = useState('');
  const [projDesc, setProjDesc] = useState('');
  const [projStack, setProjStack] = useState('');
  const [projUrl, setProjUrl] = useState('');
  const [projError, setProjError] = useState<string | null>(null);

  // Certification inline form
  const [certTitle, setCertTitle] = useState('');
  const [certIssuer, setCertIssuer] = useState('');
  const [certDate, setCertDate] = useState('');
  const [certUrl, setCertUrl] = useState('');
  const [certError, setCertError] = useState<string | null>(null);

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateProfile(form);
      if (form.name.trim() && form.name.trim() !== user?.name) {
        await updateUserName(form.name.trim());
      }
      setSavedBanner(true);
      setTimeout(() => setSavedBanner(false), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  const toggleCareerPath = (path: string) => {
    setForm((prev) => {
      const exists = prev.preferredCareerPaths.includes(path);
      return {
        ...prev,
        preferredCareerPaths: exists
          ? prev.preferredCareerPaths.filter((p) => p !== path)
          : [...prev.preferredCareerPaths, path],
      };
    });
  };

  const addInterest = () => {
    const trimmed = interestInput.trim();
    if (!trimmed || form.careerInterests.includes(trimmed)) return;
    setForm((prev) => ({
      ...prev,
      careerInterests: [...prev.careerInterests, trimmed],
    }));
    setInterestInput('');
  };

  const addProject = () => {
    setProjError(null);
    if (!projTitle.trim()) {
      setProjError('Project title is required.');
      return;
    }
    if (projUrl.trim() && !isValidHttpUrl(projUrl)) {
      setProjError('Project URL must start with http:// or https://.');
      return;
    }
    const next: StudentProject = {
      id: `proj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: projTitle.trim(),
      description: projDesc.trim(),
      techStack: projStack
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      url: safeHref(projUrl),
      completedDate: new Date().toISOString().split('T')[0],
    };
    const updated = { ...form, projects: [next, ...form.projects] };
    setForm(updated);
    updateProfile(updated);
    setProjTitle('');
    setProjDesc('');
    setProjStack('');
    setProjUrl('');
  };

  const removeProject = (id: string) => {
    const updated = { ...form, projects: form.projects.filter((p) => p.id !== id) };
    setForm(updated);
    updateProfile(updated);
  };

  const addCertification = () => {
    setCertError(null);
    if (!certTitle.trim() || !certIssuer.trim()) {
      setCertError('Certification title and issuer are required.');
      return;
    }
    if (certUrl.trim() && !isValidHttpUrl(certUrl)) {
      setCertError('Credential URL must start with http:// or https://.');
      return;
    }
    const next: StudentCertification = {
      id: `cert-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: certTitle.trim(),
      issuer: certIssuer.trim(),
      issueDate: certDate || new Date().toISOString().split('T')[0],
      credentialUrl: safeHref(certUrl),
    };
    const updated = { ...form, certifications: [next, ...form.certifications] };
    setForm(updated);
    updateProfile(updated);
    setCertTitle('');
    setCertIssuer('');
    setCertDate('');
    setCertUrl('');
  };

  const removeCertification = (id: string) => {
    const updated = { ...form, certifications: form.certifications.filter((c) => c.id !== id) };
    setForm(updated);
    updateProfile(updated);
  };

  const inputClass =
    'w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500';
  const labelClass =
    'block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5';

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <SeoHead
        title="Student Profile"
        description="Manage your academic details, projects, certifications, skills summary, and career interests."
        canonicalPath="/profile"
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
            <UserCircle className="w-7 h-7 text-indigo-500" />
            <span>Student Profile & Portfolio</span>
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Keep your academic background, projects, and career paths updated for tailored recommendations.
          </p>
        </div>
      </div>

      {/* Privacy Notice */}
      <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/50 flex items-start gap-3 text-xs text-slate-700 dark:text-slate-300">
        <ShieldCheck className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold text-slate-900 dark:text-white">Minimal Data & Privacy First</p>
          <p className="mt-0.5">
            SkillTrack collects only essential educational and career details. Your profile, academic marks, and notes remain private to your account and are never sold or shared with other students.
          </p>
        </div>
      </div>

      {savedBanner && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>Profile updated and saved successfully.</span>
        </div>
      )}

      {/* Academic & Skills Quick Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Academic Record</span>
          <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
            {academicSummary.cgpa !== null ? `${academicSummary.cgpa} (${academicSummary.scaleLabel})` : 'Not entered'}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">{academicSummary.totalSubjects} subjects logged</p>
        </div>

        <div className="glass-panel rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Logged Skills</span>
          <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
            {skillAssessments.length} skills
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            {skillAssessments.filter((s) => s.source === 'verified-assessment').length} verified assessments
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Portfolio Items</span>
          <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
            {form.projects.length} projects · {form.certifications.length} certs
          </p>
          <p className="text-xs text-slate-500 mt-0.5">Used by Career Recommendation Engine</p>
        </div>
      </div>

      {/* Main Profile Form */}
      <form onSubmit={handleSaveProfile} className="glass-panel rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-5">
        <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-indigo-500" />
          <span>Personal & Academic Details</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Full Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Email Address</label>
            <input type="email" value={form.email} disabled className={`${inputClass} opacity-70 cursor-not-allowed`} />
          </div>
          <div>
            <label className={labelClass}>College / University</label>
            <input
              type="text"
              placeholder="e.g. National Institute of Technology"
              value={form.college}
              onChange={(e) => setForm({ ...form, college: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Course / Degree</label>
            <input
              type="text"
              placeholder="e.g. B.Tech Computer Science"
              value={form.course}
              onChange={(e) => setForm({ ...form, course: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Current Semester / Year</label>
            <input
              type="text"
              placeholder="e.g. Semester 5 / 3rd Year"
              value={form.semester}
              onChange={(e) => setForm({ ...form, semester: e.target.value })}
              className={inputClass}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Graduation Year</label>
              <input
                type="text"
                placeholder="e.g. 2027"
                value={form.graduationYear}
                onChange={(e) => setForm({ ...form, graduationYear: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Grading Scale</label>
              <select
                value={form.gradingScale}
                onChange={(e) => setForm({ ...form, gradingScale: e.target.value as GradingScale })}
                className={inputClass}
              >
                <option value="10-point">10-Point CGPA</option>
                <option value="4-point">4-Point GPA</option>
                <option value="percentage">Percentage (%)</option>
              </select>
            </div>
          </div>
        </div>

        <div>
          <label className={labelClass}>Short Bio / Career Objective</label>
          <textarea
            rows={2}
            placeholder="Briefly summarize your academic focus and career goals..."
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            className={`${inputClass} resize-none`}
          />
        </div>

        {/* Preferred Career Paths */}
        <div>
          <label className={labelClass}>Preferred Career Paths</label>
          <div className="flex flex-wrap gap-2">
            {CAREER_PATHS.map((path) => {
              const active = form.preferredCareerPaths.includes(path);
              return (
                <button
                  key={path}
                  type="button"
                  onClick={() => toggleCareerPath(path)}
                  className={cn(
                    'px-3 py-1.5 rounded-full text-xs font-semibold border transition-all',
                    active
                      ? 'bg-indigo-600 text-white border-indigo-500'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                  )}
                >
                  {path}
                </button>
              );
            })}
          </div>
        </div>

        {/* Career Interests Tags */}
        <div>
          <label className={labelClass}>Academic & Technical Interests</label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              placeholder="Add interest (e.g. Distributed Systems, UI Accessibility)"
              value={interestInput}
              onChange={(e) => setInterestInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addInterest();
                }
              }}
              className={inputClass}
            />
            <Button type="button" variant="outline" onClick={addInterest} icon={<Plus className="w-4 h-4" />}>
              Add
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {form.careerInterests.map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/50"
              >
                {item}
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      careerInterests: form.careerInterests.filter((c) => c !== item),
                    })
                  }
                  className="hover:text-rose-500"
                  aria-label={`Remove ${item}`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="flex justify-end pt-2 border-t border-slate-200 dark:border-slate-800">
          <Button type="submit" isLoading={isSaving}>
            Save Profile Changes
          </Button>
        </div>
      </form>

      {/* Projects Section */}
      <section className="glass-panel rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-4">
        <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <FolderGit2 className="w-5 h-5 text-indigo-500" />
          <span>Projects & Practical Experience</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800">
          <input
            type="text"
            placeholder="Project Title *"
            value={projTitle}
            onChange={(e) => setProjTitle(e.target.value)}
            className={inputClass}
          />
          <input
            type="text"
            placeholder="Tech Stack (comma separated, e.g. React, Python)"
            value={projStack}
            onChange={(e) => setProjStack(e.target.value)}
            className={inputClass}
          />
          <input
            type="text"
            placeholder="Short summary of what you built"
            value={projDesc}
            onChange={(e) => setProjDesc(e.target.value)}
            className={inputClass}
          />
          <div className="flex gap-2">
            <input
              type="url"
              placeholder="GitHub / Live URL (optional)"
              value={projUrl}
              onChange={(e) => setProjUrl(e.target.value)}
              className={inputClass}
            />
            <Button type="button" onClick={addProject} icon={<Plus className="w-4 h-4" />}>
              Add
            </Button>
          </div>
          {projError && <p className="sm:col-span-2 text-xs text-rose-500">{projError}</p>}
        </div>

        {form.projects.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">No projects added yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {form.projects.map((p) => (
              <div
                key={p.id}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-2"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">{p.title}</h4>
                    <button
                      type="button"
                      onClick={() => removeProject(p.id)}
                      className="text-slate-400 hover:text-rose-500"
                      aria-label="Delete project"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  {p.description && <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{p.description}</p>}
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {p.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 text-[11px] font-semibold"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
                {safeHref(p.url) && (
                  <a
                    href={safeHref(p.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline mt-1"
                  >
                    View Project Repository →
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Certifications Section */}
      <section className="glass-panel rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-4">
        <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Award className="w-5 h-5 text-emerald-500" />
          <span>Certifications & Credentials</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800">
          <input
            type="text"
            placeholder="Certification Title *"
            value={certTitle}
            onChange={(e) => setCertTitle(e.target.value)}
            className={inputClass}
          />
          <input
            type="text"
            placeholder="Issuer (e.g. AWS, Coursera) *"
            value={certIssuer}
            onChange={(e) => setCertIssuer(e.target.value)}
            className={inputClass}
          />
          <input
            type="date"
            value={certDate}
            onChange={(e) => setCertDate(e.target.value)}
            className={inputClass}
          />
          <div className="flex gap-2">
            <input
              type="url"
              placeholder="Credential URL"
              value={certUrl}
              onChange={(e) => setCertUrl(e.target.value)}
              className={inputClass}
            />
            <Button type="button" onClick={addCertification} icon={<Plus className="w-4 h-4" />}>
              Add
            </Button>
          </div>
          {certError && <p className="sm:col-span-2 lg:col-span-4 text-xs text-rose-500">{certError}</p>}
        </div>

        {form.certifications.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">No certifications added yet.</p>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {form.certifications.map((c) => (
              <div key={c.id} className="py-3 flex items-center justify-between gap-4 text-sm">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">{c.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {c.issuer} · Issued {c.issueDate}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {safeHref(c.credentialUrl) && (
                    <a
                      href={safeHref(c.credentialUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      Verify
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => removeCertification(c.id)}
                    className="text-slate-400 hover:text-rose-500"
                    aria-label="Delete certification"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
