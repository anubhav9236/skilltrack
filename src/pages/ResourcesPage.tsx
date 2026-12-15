import React, { useMemo, useState } from 'react';
import { useStudent } from '../context/StudentContext';
import { SeoHead } from '../components/common/SeoHead';
import { Modal } from '../components/common/Modal';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { LearningResource, LearningResourceCategory } from '../types/database';
import { Bookmark, BookOpen, CheckCircle2, Clock, ExternalLink, Search } from 'lucide-react';
import { cn } from '../lib/utils';
import { safeHref } from '../lib/validation';

const RESOURCE_CATEGORIES: (LearningResourceCategory | 'All')[] = [
  'All',
  'Programming Tutorials',
  'Web Development',
  'Interview Preparation',
  'Resume Guidance',
  'Career Guidance',
  'Technical Learning Paths',
  'Project Ideas',
];

export const ResourcesPage: React.FC = () => {
  const { learningResources, learningProgress, toggleResourceBookmark, setResourceStatus } = useStudent();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<LearningResourceCategory | 'All'>('All');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [activeResource, setActiveResource] = useState<LearningResource | null>(null);

  const filtered = useMemo(() => {
    return learningResources.filter((res) => {
      if (onlyBookmarked && !learningProgress[res.$id]?.isBookmarked) return false;
      if (category !== 'All' && res.category !== category) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = `${res.title} ${res.description} ${res.tags.join(' ')} ${res.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [learningResources, learningProgress, onlyBookmarked, category, search]);

  const completedCount = Object.values(learningProgress).filter((p) => p.status === 'completed').length;

  return (
    <div className="space-y-6">
      <SeoHead
        title="Learning Resource Center"
        description="Original study guides and properly licensed open educational resources for programming, web development, interviews, resumes, and projects."
        canonicalPath="/resources"
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
            <BookOpen className="w-7 h-7 text-indigo-500" />
            <span>Learning Resource Center</span>
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Original SkillTrack study guides and properly attributed open documentation. ({completedCount} completed)
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOnlyBookmarked((prev) => !prev)}
          className={cn(
            'inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-colors self-start',
            onlyBookmarked
              ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
          )}
        >
          <Bookmark className={cn('w-4 h-4', onlyBookmarked && 'fill-amber-400')} />
          <span>{onlyBookmarked ? 'Showing Bookmarked' : 'Bookmarked Guides'}</span>
        </button>
      </div>

      {/* Filters */}
      <div className="glass-panel rounded-2xl p-4 border border-slate-200 dark:border-slate-800 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search tutorials, interview prep, resume tips, project ideas..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {RESOURCE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                'px-3 py-1 rounded-full text-xs font-semibold shrink-0 border transition-colors',
                category === cat
                  ? 'bg-indigo-600 text-white border-indigo-500'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No learning resources found"
          description="Try clearing your search query or switching categories."
          icon={<BookOpen className="w-7 h-7 text-indigo-500" />}
          actionLabel="Reset Filters"
          onAction={() => {
            setSearch('');
            setCategory('All');
            setOnlyBookmarked(false);
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((res) => {
            const prog = learningProgress[res.$id];
            const isBookmarked = Boolean(prog?.isBookmarked);
            const status = prog?.status || 'not-started';

            return (
              <article
                key={res.$id}
                className="glass-panel glass-panel-hover rounded-2xl p-5 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                      {res.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleResourceBookmark(res.$id)}
                      className={cn(
                        'p-1.5 rounded-lg transition-colors',
                        isBookmarked ? 'text-amber-500' : 'text-slate-400 hover:text-slate-700 dark:hover:text-white'
                      )}
                      aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark resource'}
                    >
                      <Bookmark className={cn('w-4 h-4', isBookmarked && 'fill-amber-400')} />
                    </button>
                  </div>

                  <h3
                    onClick={() => setActiveResource(res)}
                    className="text-base font-bold text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer"
                  >
                    {res.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 line-clamp-3 leading-relaxed">
                    {res.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {res.tags.map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[11px] text-slate-600 dark:text-slate-300"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {res.estimatedMinutes} min · {res.difficulty}
                    </span>
                    <span>{res.sourceLabel}</span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <select
                      value={status}
                      onChange={(e) => setResourceStatus(res.$id, e.target.value as any)}
                      className="text-xs rounded-lg px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-semibold"
                    >
                      <option value="not-started">Not Started</option>
                      <option value="in-progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>

                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline" onClick={() => setActiveResource(res)}>
                        Read Guide
                      </Button>
                      {safeHref(res.url) && (
                        <a
                          href={safeHref(res.url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-lg text-indigo-600 dark:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                          title="Open external documentation"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Study Guide Reader Modal */}
      <Modal
        isOpen={Boolean(activeResource)}
        onClose={() => setActiveResource(null)}
        title={activeResource?.title || 'Study Guide'}
        subtitle={activeResource ? `${activeResource.category} · ${activeResource.sourceLabel}` : ''}
        maxWidth="xl"
      >
        {activeResource && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-300">{activeResource.description}</p>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 text-sm text-slate-800 dark:text-slate-200 whitespace-pre-line leading-relaxed">
              {activeResource.content}
            </div>
            <p className="text-xs text-slate-500">
              <strong>Attribution &amp; License:</strong> {activeResource.licenseNote}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <Button
                variant="success"
                size="sm"
                icon={<CheckCircle2 className="w-4 h-4" />}
                onClick={() => {
                  setResourceStatus(activeResource.$id, 'completed');
                  setActiveResource(null);
                }}
              >
                Mark as Completed
              </Button>
              {safeHref(activeResource.url) && (
                <a
                  href={safeHref(activeResource.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  <span>Open Official Reference</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
