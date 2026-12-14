import React, { useState, useEffect } from 'react';
import {
  Opportunity,
  OpportunityInput,
  OpportunityCategory,
  ApplicationStatus,
  OpportunityPriority,
} from '../../types/database';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { ALL_APPLICATION_STATUSES } from './QuickStatusMenu';

interface OpportunityFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: OpportunityInput) => Promise<void>;
  initialData?: Opportunity | null;
  title?: string;
}

export const ALL_OPPORTUNITY_CATEGORIES: OpportunityCategory[] = [
  'Internship',
  'Hackathon',
  'Scholarship',
  'Online Course',
  'Competition',
  'Certification',
  'Student Program',
  'Open Source',
];

const PRIORITIES: OpportunityPriority[] = ['Low', 'Medium', 'High'];

export const OpportunityForm: React.FC<OpportunityFormProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  title,
}) => {
  const [formData, setFormData] = useState<OpportunityInput>({
    userId: '',
    title: '',
    organization: '',
    category: 'Internship',
    description: '',
    applicationUrl: '',
    deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 14).toISOString().split('T')[0],
    status: 'Interested',
    priority: 'Medium',
    notes: '',
    isSaved: false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        userId: initialData.userId,
        title: initialData.title,
        organization: initialData.organization,
        category: initialData.category,
        description: initialData.description || '',
        applicationUrl: initialData.applicationUrl || '',
        deadline: initialData.deadline ? initialData.deadline.split('T')[0] : '',
        status: initialData.status,
        priority: initialData.priority,
        notes: initialData.notes || '',
        isSaved: Boolean(initialData.isSaved),
      });
    } else {
      setFormData({
        userId: '',
        title: '',
        organization: '',
        category: 'Internship',
        description: '',
        applicationUrl: '',
        deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 14).toISOString().split('T')[0],
        status: 'Interested',
        priority: 'Medium',
        notes: '',
        isSaved: false,
      });
    }
    setErrors({});
  }, [initialData, isOpen]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.title.trim()) newErrors.title = 'Position or opportunity title is required';
    if (!formData.organization.trim()) newErrors.organization = 'Company or institution name is required';
    if (!formData.deadline) newErrors.deadline = 'Deadline date is required';
    if (formData.applicationUrl.trim()) {
      try {
        const u = new URL(formData.applicationUrl.trim());
        if (u.protocol !== 'http:' && u.protocol !== 'https:') {
          newErrors.applicationUrl = 'URL must start with http:// or https://';
        }
      } catch {
        newErrors.applicationUrl = 'Please enter a valid URL (e.g. https://example.com)';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await onSubmit(formData);
      onClose();
    } catch (err: any) {
      setErrors({ form: err?.message || 'Failed to save opportunity.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    'w-full bg-slate-50 dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all';
  const labelClass =
    'block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title || (initialData ? 'Edit Tracked Opportunity' : 'Add Opportunity / Application')}
      subtitle={
        initialData
          ? 'Update your opportunity or application record'
          : 'Track an internship, scholarship, hackathon, course, or certification'
      }
      maxWidth="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errors.form && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/60 text-xs text-rose-700 dark:text-rose-300">
            {errors.form}
          </div>
        )}

        <div>
          <label className={labelClass}>Title / Position Name *</label>
          <input
            type="text"
            required
            placeholder="e.g. Software Engineering Intern, Google Summer of Code"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className={inputClass}
          />
          {errors.title && <p className="text-xs text-rose-500 mt-1">{errors.title}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Company / Institution *</label>
            <input
              type="text"
              required
              placeholder="e.g. Google, Stripe, AnitaB.org"
              value={formData.organization}
              onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
              className={inputClass}
            />
            {errors.organization && <p className="text-xs text-rose-500 mt-1">{errors.organization}</p>}
          </div>

          <div>
            <label className={labelClass}>Category *</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value as OpportunityCategory })}
              className={inputClass}
            >
              {ALL_OPPORTUNITY_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Application Deadline *</label>
            <input
              type="date"
              required
              value={formData.deadline}
              onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
              className={inputClass}
            />
            {errors.deadline && <p className="text-xs text-rose-500 mt-1">{errors.deadline}</p>}
          </div>

          <div>
            <label className={labelClass}>Official Application Link</label>
            <input
              type="url"
              placeholder="https://..."
              value={formData.applicationUrl}
              onChange={(e) => setFormData({ ...formData, applicationUrl: e.target.value })}
              className={inputClass}
            />
            {errors.applicationUrl && <p className="text-xs text-rose-500 mt-1">{errors.applicationUrl}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Application Status</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as ApplicationStatus })}
              className={inputClass}
            >
              {ALL_APPLICATION_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Priority Level</label>
            <select
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value as OpportunityPriority })}
              className={inputClass}
            >
              {PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {priority} Priority
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className={labelClass}>Description & Eligibility</label>
          <textarea
            rows={3}
            placeholder="Key highlights, eligibility criteria, location/remote mode..."
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className={`${inputClass} resize-none`}
          />
        </div>

        <div>
          <label className={labelClass}>Personal Notes & Checklist</label>
          <textarea
            rows={2}
            placeholder="e.g. Tailored resume uploaded, follow up after 1 week..."
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            className={`${inputClass} resize-none`}
          />
        </div>

        <div className="flex items-center gap-2 pt-1">
          <input
            type="checkbox"
            id="isSaved"
            checked={formData.isSaved}
            onChange={(e) => setFormData({ ...formData, isSaved: e.target.checked })}
            className="w-4 h-4 rounded text-indigo-600 border-slate-300 dark:border-slate-700 focus:ring-indigo-500 cursor-pointer"
          />
          <label htmlFor="isSaved" className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 cursor-pointer select-none">
            Bookmark this opportunity for quick access
          </label>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {initialData ? 'Save Changes' : 'Create Opportunity'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
