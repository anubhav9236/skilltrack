import React, { useState } from 'react';
import { useStudent } from '../context/StudentContext';
import { SeoHead } from '../components/common/SeoHead';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { ALL_OPPORTUNITY_CATEGORIES } from '../components/opportunities/OpportunityForm';
import {
  CatalogOpportunity,
  LearningResource,
  LearningResourceCategory,
  OpportunityCategory,
  WorkMode,
} from '../types/database';
import {
  BookOpen,
  CheckCircle2,
  Compass,
  Flag,
  FolderKanban,
  Plus,
  Shield,
  Trash2,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { safeHref } from '../lib/validation';

export const AdminPage: React.FC = () => {
  const {
    catalogOpportunities,
    learningResources,
    opportunityReports,
    managedCategories,
    saveCatalogItem,
    deleteCatalogItem,
    saveLearningResourceItem,
    deleteLearningResourceItem,
    resolveReport,
    saveCategories,
  } = useStudent();

  const [tab, setTab] = useState<'analytics' | 'opportunities' | 'resources' | 'reports' | 'categories'>('analytics');

  // Add catalog modal
  const [oppModal, setOppModal] = useState(false);
  const [oppForm, setOppForm] = useState({
    title: '',
    organization: '',
    category: 'Internship' as OpportunityCategory,
    description: '',
    applicationUrl: '',
    deadline: 'Rolling',
    location: 'Global',
    workMode: 'Remote' as WorkMode,
    eligibility: '',
  });

  // Add resource modal
  const [resModal, setResModal] = useState(false);
  const [resForm, setResForm] = useState({
    title: '',
    category: 'Web Development' as LearningResourceCategory,
    description: '',
    content: '',
    url: '',
    sourceLabel: 'SkillTrack Editorial',
    licenseNote: 'Original SkillTrack educational guide',
    difficulty: 'Beginner' as LearningResource['difficulty'],
    estimatedMinutes: 30,
  });

  const [newCategory, setNewCategory] = useState('');

  const pendingReports = opportunityReports.filter((r) => r.status === 'pending');

  const handleAddCatalog = (e: React.FormEvent) => {
    e.preventDefault();
    const validUrl = safeHref(oppForm.applicationUrl);
    if (!validUrl) return;
    const item: CatalogOpportunity = {
      $id: `cat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: oppForm.title.trim(),
      organization: oppForm.organization.trim(),
      category: oppForm.category,
      description: oppForm.description.trim(),
      applicationUrl: validUrl,
      deadline: oppForm.deadline.trim() || 'Rolling',
      lastVerifiedDate: new Date().toISOString().split('T')[0],
      location: oppForm.location.trim() || 'Global',
      workMode: oppForm.workMode,
      eligibility: oppForm.eligibility.trim() || 'See official portal',
      recommendedSkills: [],
      careerPaths: [],
      isActive: true,
    };
    saveCatalogItem(item);
    setOppModal(false);
    setOppForm({
      title: '',
      organization: '',
      category: 'Internship',
      description: '',
      applicationUrl: '',
      deadline: 'Rolling',
      location: 'Global',
      workMode: 'Remote',
      eligibility: '',
    });
  };

  const handleAddResource = (e: React.FormEvent) => {
    e.preventDefault();
    const validUrl = safeHref(resForm.url);
    if (!validUrl) return;
    const item: LearningResource = {
      $id: `res-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: resForm.title.trim(),
      category: resForm.category,
      description: resForm.description.trim(),
      content: resForm.content.trim(),
      url: validUrl,
      sourceLabel: resForm.sourceLabel.trim(),
      licenseNote: resForm.licenseNote.trim(),
      difficulty: resForm.difficulty,
      estimatedMinutes: Number(resForm.estimatedMinutes) || 30,
      tags: [resForm.category],
    };
    saveLearningResourceItem(item);
    setResModal(false);
  };

  const inputClass =
    'w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-900 dark:text-white';

  return (
    <div className="space-y-6">
      <SeoHead
        title="Admin Panel"
        description="Role-restricted SkillTrack administration panel for moderating opportunities, resources, categories, and reports."
        canonicalPath="/admin"
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
            <Shield className="w-7 h-7 text-purple-500" />
            <span>Admin Moderation &amp; Catalog Panel</span>
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage verified opportunities, educational resources, categories, and user reports. Private student grades remain strictly isolated.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {[
          { id: 'analytics', label: 'Platform Overview' },
          { id: 'opportunities', label: `Opportunities (${catalogOpportunities.length})` },
          { id: 'resources', label: `Resources (${learningResources.length})` },
          { id: 'reports', label: `Reported Issues (${pendingReports.length} open)` },
          { id: 'categories', label: `Categories (${managedCategories.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as any)}
            className={cn(
              'px-4 py-2 rounded-xl text-xs font-bold transition-colors',
              tab === t.id
                ? 'bg-purple-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'analytics' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
            <Compass className="w-5 h-5 text-indigo-500 mb-2" />
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{catalogOpportunities.length}</p>
            <p className="text-xs text-slate-500">Catalog Opportunities</p>
          </div>
          <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
            <BookOpen className="w-5 h-5 text-emerald-500 mb-2" />
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{learningResources.length}</p>
            <p className="text-xs text-slate-500">Educational Guides</p>
          </div>
          <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
            <Flag className="w-5 h-5 text-amber-500 mb-2" />
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{pendingReports.length}</p>
            <p className="text-xs text-slate-500">Pending Content Reports</p>
          </div>
          <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
            <FolderKanban className="w-5 h-5 text-purple-500 mb-2" />
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{managedCategories.length}</p>
            <p className="text-xs text-slate-500">Active Categories</p>
          </div>
        </div>
      )}

      {tab === 'opportunities' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => setOppModal(true)} icon={<Plus className="w-4 h-4" />}>
              Add Verified Opportunity
            </Button>
          </div>

          <div className="glass-panel rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800">
            {catalogOpportunities.map((item) => (
              <div key={item.$id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">
                    {item.title}{' '}
                    <span className="text-xs font-normal text-slate-500">({item.category})</span>
                  </p>
                  <p className="text-xs text-slate-500">
                    {item.organization} · Verified {item.lastVerifiedDate} · {item.isActive ? 'Active' : 'Archived'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => saveCatalogItem({ ...item, isActive: !item.isActive })}
                  >
                    {item.isActive ? 'Archive' : 'Activate'}
                  </Button>
                  <button
                    type="button"
                    onClick={() => deleteCatalogItem(item.$id)}
                    className="p-2 text-slate-400 hover:text-rose-500"
                    aria-label="Delete catalog item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'resources' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => setResModal(true)} icon={<Plus className="w-4 h-4" />}>
              Add Learning Resource
            </Button>
          </div>

          <div className="glass-panel rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800">
            {learningResources.map((res) => (
              <div key={res.$id} className="p-4 flex items-center justify-between gap-3 text-sm">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">{res.title}</p>
                  <p className="text-xs text-slate-500">
                    {res.category} · {res.difficulty} · {res.sourceLabel}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteLearningResourceItem(res.$id)}
                  className="p-2 text-slate-400 hover:text-rose-500"
                  aria-label="Delete resource"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'reports' && (
        <div className="glass-panel rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800">
          {opportunityReports.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No incorrect opportunity reports submitted yet.
            </div>
          ) : (
            opportunityReports.map((rep) => (
              <div key={rep.$id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="space-y-1">
                  <p className="font-bold text-sm text-slate-900 dark:text-white">{rep.opportunityTitle}</p>
                  <p className="text-amber-700 dark:text-amber-300 font-semibold">{rep.reason}</p>
                  <p className="text-slate-600 dark:text-slate-400">{rep.details}</p>
                  <p className="text-slate-400">
                    Status: <strong className="uppercase">{rep.status}</strong> · Reported on {rep.createdAt.split('T')[0]}
                  </p>
                </div>
                {rep.status === 'pending' ? (
                  <div className="flex gap-2 shrink-0">
                    <Button
                      size="sm"
                      variant="success"
                      icon={<CheckCircle2 className="w-3.5 h-3.5" />}
                      onClick={() => resolveReport(rep.$id, 'resolved', 'Verified and updated by admin')}
                    >
                      Mark Resolved
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => resolveReport(rep.$id, 'dismissed', 'Reviewed — no change required')}
                    >
                      Dismiss
                    </Button>
                  </div>
                ) : (
                  <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    {rep.adminNote || rep.status}
                  </span>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'categories' && (
        <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex gap-2 max-w-md">
            <input
              type="text"
              placeholder="New category name"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className={inputClass}
            />
            <Button
              onClick={() => {
                if (newCategory.trim() && !managedCategories.includes(newCategory.trim())) {
                  saveCategories([...managedCategories, newCategory.trim()]);
                  setNewCategory('');
                }
              }}
            >
              Add
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {managedCategories.map((c) => (
              <span
                key={c}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200"
              >
                {c}
                <button
                  type="button"
                  onClick={() => saveCategories(managedCategories.filter((x) => x !== c))}
                  className="hover:text-rose-500"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Add Catalog Opportunity Modal */}
      <Modal isOpen={oppModal} onClose={() => setOppModal(false)} title="Add Verified Opportunity" maxWidth="lg">
        <form onSubmit={handleAddCatalog} className="space-y-3">
          <input
            type="text"
            required
            placeholder="Title *"
            value={oppForm.title}
            onChange={(e) => setOppForm({ ...oppForm, title: e.target.value })}
            className={inputClass}
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Organization *"
              value={oppForm.organization}
              onChange={(e) => setOppForm({ ...oppForm, organization: e.target.value })}
              className={inputClass}
            />
            <select
              value={oppForm.category}
              onChange={(e) => setOppForm({ ...oppForm, category: e.target.value as OpportunityCategory })}
              className={inputClass}
            >
              {ALL_OPPORTUNITY_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <input
            type="url"
            required
            placeholder="Official Application URL *"
            value={oppForm.applicationUrl}
            onChange={(e) => setOppForm({ ...oppForm, applicationUrl: e.target.value })}
            className={inputClass}
          />
          <div className="grid grid-cols-3 gap-3">
            <input
              type="text"
              placeholder="Deadline (YYYY-MM-DD or Rolling)"
              value={oppForm.deadline}
              onChange={(e) => setOppForm({ ...oppForm, deadline: e.target.value })}
              className={inputClass}
            />
            <input
              type="text"
              placeholder="Location"
              value={oppForm.location}
              onChange={(e) => setOppForm({ ...oppForm, location: e.target.value })}
              className={inputClass}
            />
            <select
              value={oppForm.workMode}
              onChange={(e) => setOppForm({ ...oppForm, workMode: e.target.value as WorkMode })}
              className={inputClass}
            >
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="On-site">On-site</option>
            </select>
          </div>
          <input
            type="text"
            placeholder="Eligibility criteria"
            value={oppForm.eligibility}
            onChange={(e) => setOppForm({ ...oppForm, eligibility: e.target.value })}
            className={inputClass}
          />
          <textarea
            rows={3}
            required
            placeholder="Description *"
            value={oppForm.description}
            onChange={(e) => setOppForm({ ...oppForm, description: e.target.value })}
            className={inputClass}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setOppModal(false)}>Cancel</Button>
            <Button type="submit">Publish Opportunity</Button>
          </div>
        </form>
      </Modal>

      {/* Add Learning Resource Modal */}
      <Modal isOpen={resModal} onClose={() => setResModal(false)} title="Add Learning Resource" maxWidth="lg">
        <form onSubmit={handleAddResource} className="space-y-3">
          <input
            type="text"
            required
            placeholder="Resource Title *"
            value={resForm.title}
            onChange={(e) => setResForm({ ...resForm, title: e.target.value })}
            className={inputClass}
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={resForm.category}
              onChange={(e) => setResForm({ ...resForm, category: e.target.value as LearningResourceCategory })}
              className={inputClass}
            >
              <option value="Programming Tutorials">Programming Tutorials</option>
              <option value="Web Development">Web Development</option>
              <option value="Interview Preparation">Interview Preparation</option>
              <option value="Resume Guidance">Resume Guidance</option>
              <option value="Career Guidance">Career Guidance</option>
              <option value="Technical Learning Paths">Technical Learning Paths</option>
              <option value="Project Ideas">Project Ideas</option>
            </select>
            <select
              value={resForm.difficulty}
              onChange={(e) => setResForm({ ...resForm, difficulty: e.target.value as any })}
              className={inputClass}
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
          <input
            type="url"
            required
            placeholder="Official / Licensed Reference URL *"
            value={resForm.url}
            onChange={(e) => setResForm({ ...resForm, url: e.target.value })}
            className={inputClass}
          />
          <input
            type="text"
            required
            placeholder="License & Attribution Note *"
            value={resForm.licenseNote}
            onChange={(e) => setResForm({ ...resForm, licenseNote: e.target.value })}
            className={inputClass}
          />
          <textarea
            rows={2}
            required
            placeholder="Short summary *"
            value={resForm.description}
            onChange={(e) => setResForm({ ...resForm, description: e.target.value })}
            className={inputClass}
          />
          <textarea
            rows={3}
            required
            placeholder="Study guide content *"
            value={resForm.content}
            onChange={(e) => setResForm({ ...resForm, content: e.target.value })}
            className={inputClass}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setResModal(false)}>Cancel</Button>
            <Button type="submit">Publish Resource</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
