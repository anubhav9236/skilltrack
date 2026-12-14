import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useOpportunities } from '../context/OpportunityContext';
import { useStudent } from '../context/StudentContext';
import { OpportunityCard } from '../components/opportunities/OpportunityCard';
import { OpportunityForm, ALL_OPPORTUNITY_CATEGORIES } from '../components/opportunities/OpportunityForm';
import { OpportunityDetailsModal } from '../components/opportunities/OpportunityDetailsModal';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { EmptyState } from '../components/common/EmptyState';
import { Button } from '../components/common/Button';
import { SeoHead } from '../components/common/SeoHead';
import { Opportunity, OpportunityInput, OpportunityCategory } from '../types/database';
import { Bookmark, BookOpen, Plus, Search } from 'lucide-react';

const CATEGORIES: (OpportunityCategory | 'All')[] = ['All', ...ALL_OPPORTUNITY_CATEGORIES];

export const SavedOpportunitiesPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    opportunities,
    toggleSave,
    changeStatus,
    removeOpportunity,
    editOpportunity,
    addOpportunity,
  } = useOpportunities();
  const { learningResources, learningProgress, toggleResourceBookmark } = useStudent();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<OpportunityCategory | 'All'>('All');
  const [selectedOpportunity, setSelectedOpportunity] = useState<Opportunity | null>(null);
  const [editingOpportunity, setEditingOpportunity] = useState<Opportunity | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const savedOpportunities = useMemo(() => {
    return opportunities.filter((opp: Opportunity) => {
      if (!opp.isSaved) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const matches = `${opp.title} ${opp.organization} ${opp.description || ''}`.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (selectedCategory !== 'All' && opp.category !== selectedCategory) return false;
      return true;
    });
  }, [opportunities, search, selectedCategory]);

  const savedResources = useMemo(
    () => learningResources.filter((r) => learningProgress[r.$id]?.isBookmarked),
    [learningResources, learningProgress]
  );

  const handleUpdate = async (data: OpportunityInput) => {
    if (editingOpportunity) {
      await editOpportunity(editingOpportunity.$id, data);
      setEditingOpportunity(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingId) return;
    await removeOpportunity(deletingId);
    setDeletingId(null);
  };

  return (
    <div className="space-y-6">
      <SeoHead
        title="Saved Opportunities & Resources"
        description="Access your bookmarked opportunities and saved educational learning guides."
        canonicalPath="/saved"
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
            <Bookmark className="w-6 h-6 text-amber-500 fill-amber-400/20" />
            <span>Saved &amp; Bookmarked Hub</span>
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Your bookmarked opportunities and saved learning center guides in one place.
          </p>
        </div>

        <Button onClick={() => setIsAddModalOpen(true)} icon={<Plus className="w-4 h-4" />}>
          Add Opportunity
        </Button>
      </div>

      <div className="glass-panel rounded-2xl p-4 border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-8 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search saved opportunities..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="sm:col-span-4">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value as any)}
            className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                Category: {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {savedOpportunities.length === 0 ? (
        <EmptyState
          title="No saved opportunities found"
          description={
            search || selectedCategory !== 'All'
              ? 'No saved opportunities match your current filters.'
              : 'You have not bookmarked any opportunities yet. Click the bookmark icon on any card to pin it here.'
          }
          icon={<Bookmark className="w-7 h-7 text-amber-500" />}
          actionLabel="Explore Opportunities Hub"
          onAction={() => navigate('/opportunities')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {savedOpportunities.map((opportunity: Opportunity) => (
            <OpportunityCard
              key={opportunity.$id}
              opportunity={opportunity}
              onView={(opp: Opportunity) => setSelectedOpportunity(opp)}
              onEdit={(opp: Opportunity) => setEditingOpportunity(opp)}
              onDelete={(id: string) => setDeletingId(id)}
              onToggleSave={toggleSave}
              onChangeStatus={changeStatus}
            />
          ))}
        </div>
      )}

      {/* Bookmarked Learning Resources */}
      <section className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-500" />
            <span>Bookmarked Learning Guides ({savedResources.length})</span>
          </h3>
          <Link to="/resources" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
            Browse Learning Center →
          </Link>
        </div>

        {savedResources.length === 0 ? (
          <div className="p-5 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            No learning resources bookmarked yet. Bookmark study guides in the Learning Resource Center for quick access.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {savedResources.map((res) => (
              <div
                key={res.$id}
                className="glass-panel rounded-2xl p-4 border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3"
              >
                <div>
                  <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 uppercase">
                    {res.category}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">{res.title}</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">{res.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleResourceBookmark(res.$id)}
                  className="p-2 text-amber-500"
                  title="Remove bookmark"
                >
                  <Bookmark className="w-4 h-4 fill-amber-400" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <OpportunityForm
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={async (data: OpportunityInput) => {
          await addOpportunity(data);
        }}
      />
      <OpportunityForm
        isOpen={Boolean(editingOpportunity)}
        onClose={() => setEditingOpportunity(null)}
        onSubmit={handleUpdate}
        initialData={editingOpportunity}
      />
      <OpportunityDetailsModal
        isOpen={Boolean(selectedOpportunity)}
        onClose={() => setSelectedOpportunity(null)}
        opportunity={selectedOpportunity}
        onEdit={(opp: Opportunity) => setEditingOpportunity(opp)}
        onToggleSave={toggleSave}
        onChangeStatus={changeStatus}
      />
      <ConfirmModal
        isOpen={Boolean(deletingId)}
        onClose={() => setDeletingId(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Opportunity"
        message="Are you sure you want to delete this saved opportunity?"
        confirmText="Delete"
      />
    </div>
  );
};
