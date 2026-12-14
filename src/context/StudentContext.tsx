import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AcademicRecord,
  AcademicRecordInput,
  ApplicationMeta,
  ApplicationStatus,
  CatalogOpportunity,
  LearningProgress,
  LearningResource,
  NotificationItem,
  NotificationPreferences,
  OpportunityReport,
  SkillAssessment,
  SkillAssessmentInput,
  StudentProfileData,
} from '../types/database';
import { useAuth } from './AuthContext';
import { useOpportunities } from './OpportunityContext';
import { studentService } from '../services/studentService';
import { DEMO_ACADEMIC_SEED, DEMO_PROFILE_SEED, DEMO_SKILLS_SEED } from '../services/mockData';
import { LEARNING_RESOURCES_CATALOG, VERIFIED_OPPORTUNITIES_CATALOG } from '../services/catalogData';
import { AcademicSummary, computeAcademicSummary, getDaysLeft } from '../lib/utils';

export interface OpportunityRecommendation {
  opportunity: CatalogOpportunity;
  score: number;
  reasons: string[];
  missingSkills: string[];
}

export interface ResourceRecommendation {
  resource: LearningResource;
  reasons: string[];
}

export interface PerformanceAnalysis {
  strengths: { label: string; evidence: string; source: string }[];
  weaknesses: { label: string; gap: string; recommendation: string }[];
  selfReportedCount: number;
  verifiedCount: number;
  avgSelfReported: number | null;
  avgVerified: number | null;
}

interface StudentContextType {
  profile: StudentProfileData;
  academicRecords: AcademicRecord[];
  academicSummary: AcademicSummary;
  skillAssessments: SkillAssessment[];
  performanceAnalysis: PerformanceAnalysis;
  applicationsMeta: Record<string, ApplicationMeta>;
  catalogOpportunities: CatalogOpportunity[];
  learningResources: LearningResource[];
  learningProgress: Record<string, LearningProgress>;
  managedCategories: string[];
  opportunityReports: OpportunityReport[];
  notifications: NotificationItem[];
  unreadCount: number;
  notificationPrefs: NotificationPreferences;
  recommendedOpportunities: OpportunityRecommendation[];
  recommendedResources: ResourceRecommendation[];
  weeklyActivity: { label: string; count: number }[];
  loading: boolean;

  updateProfile: (next: StudentProfileData) => Promise<void>;
  addAcademicRecord: (input: AcademicRecordInput) => Promise<void>;
  editAcademicRecord: (id: string, updates: Partial<AcademicRecord>) => Promise<void>;
  deleteAcademicRecord: (id: string) => Promise<void>;

  addSkillAssessment: (input: SkillAssessmentInput) => Promise<void>;
  editSkillAssessment: (id: string, updates: Partial<SkillAssessment>) => Promise<void>;
  deleteSkillAssessment: (id: string) => Promise<void>;

  updateApplicationMeta: (opportunityId: string, updates: Partial<ApplicationMeta>) => void;
  recordApplicationStatusHistory: (opportunityId: string, status: ApplicationStatus, note?: string) => void;

  toggleResourceBookmark: (resourceId: string) => void;
  setResourceStatus: (resourceId: string, status: LearningProgress['status']) => void;

  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateNotificationPrefs: (prefs: NotificationPreferences) => void;

  submitOpportunityReport: (opportunityId: string, opportunityTitle: string, reason: string, details: string) => void;

  // Admin actions
  saveCatalogItem: (item: CatalogOpportunity) => void;
  deleteCatalogItem: (id: string) => void;
  saveLearningResourceItem: (item: LearningResource) => void;
  deleteLearningResourceItem: (id: string) => void;
  resolveReport: (reportId: string, status: 'resolved' | 'dismissed', adminNote: string) => void;
  saveCategories: (cats: string[]) => void;
}

const DEFAULT_CATEGORIES = [
  'Internship',
  'Hackathon',
  'Scholarship',
  'Online Course',
  'Competition',
  'Certification',
  'Student Program',
  'Open Source',
];

const StudentContext = createContext<StudentContextType | undefined>(undefined);

function buildEmptyProfile(userId: string, name: string, email: string): StudentProfileData {
  return {
    userId,
    name,
    email,
    college: '',
    course: '',
    semester: '',
    graduationYear: '',
    gradingScale: '10-point',
    bio: '',
    careerInterests: [],
    preferredCareerPaths: [],
    projects: [],
    certifications: [],
    updatedAt: new Date().toISOString(),
  };
}

export const StudentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const { opportunities } = useOpportunities();

  const [profile, setProfile] = useState<StudentProfileData>(() =>
    buildEmptyProfile('', '', '')
  );
  const [academicRecords, setAcademicRecords] = useState<AcademicRecord[]>([]);
  const [skillAssessments, setSkillAssessments] = useState<SkillAssessment[]>([]);
  const [applicationsMeta, setApplicationsMeta] = useState<Record<string, ApplicationMeta>>({});
  const [learningProgress, setLearningProgress] = useState<Record<string, LearningProgress>>({});
  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPreferences>({
    deadlineReminders: true,
    deadlineLeadDays: 7,
    followUpReminders: true,
    learningReminders: true,
    profileUpdates: true,
  });
  const [readNotifIds, setReadNotifIds] = useState<string[]>([]);
  const [catalogOpportunities, setCatalogOpportunities] = useState<CatalogOpportunity[]>(() =>
    studentService.getCatalogOpportunities(VERIFIED_OPPORTUNITIES_CATALOG)
  );
  const [learningResources, setLearningResources] = useState<LearningResource[]>(() =>
    studentService.getLearningResources(LEARNING_RESOURCES_CATALOG)
  );
  const [opportunityReports, setOpportunityReports] = useState<OpportunityReport[]>(() =>
    studentService.getOpportunityReports()
  );
  const [managedCategories, setManagedCategories] = useState<string[]>(() =>
    studentService.getManagedCategories(DEFAULT_CATEGORIES)
  );
  const [loading, setLoading] = useState<boolean>(false);

  const loadStudentData = useCallback(async () => {
    if (!user) {
      setAcademicRecords([]);
      setSkillAssessments([]);
      setApplicationsMeta({});
      setLearningProgress({});
      return;
    }

    setLoading(true);
    const isDemoSeedUser = user.$id.startsWith('demo-');
    const fallbackProfile = isDemoSeedUser
      ? { ...DEMO_PROFILE_SEED, userId: user.$id, name: user.name, email: user.email }
      : buildEmptyProfile(user.$id, user.name, user.email);

    try {
      const [loadedProfile, loadedAcad, loadedSkills] = await Promise.all([
        studentService.getStudentProfile(user.$id, fallbackProfile),
        studentService.listAcademicRecords(user.$id, isDemoSeedUser ? DEMO_ACADEMIC_SEED : []),
        studentService.listSkillAssessments(user.$id, isDemoSeedUser ? DEMO_SKILLS_SEED : []),
      ]);
      setProfile(loadedProfile);
      setAcademicRecords(loadedAcad);
      setSkillAssessments(loadedSkills);
      setApplicationsMeta(studentService.getApplicationMetaMap(user.$id));
      setLearningProgress(studentService.getLearningProgressMap(user.$id));
      setNotificationPrefs(studentService.getNotificationPrefs(user.$id));
      setReadNotifIds(studentService.getReadNotificationIds(user.$id));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadStudentData();
  }, [loadStudentData]);

  const updateProfile = async (next: StudentProfileData) => {
    if (!user) return;
    const saved = await studentService.saveStudentProfile(user.$id, next);
    setProfile(saved);
  };

  const addAcademicRecord = async (input: AcademicRecordInput) => {
    if (!user) return;
    const created = await studentService.addAcademicRecord(user.$id, input);
    setAcademicRecords((prev) => [created, ...prev]);
  };

  const editAcademicRecord = async (id: string, updates: Partial<AcademicRecord>) => {
    if (!user) return;
    await studentService.updateAcademicRecord(user.$id, id, updates);
    setAcademicRecords((prev) => prev.map((r) => (r.$id === id ? { ...r, ...updates } : r)));
  };

  const deleteAcademicRecord = async (id: string) => {
    if (!user) return;
    await studentService.deleteAcademicRecord(user.$id, id);
    setAcademicRecords((prev) => prev.filter((r) => r.$id !== id));
  };

  const addSkillAssessment = async (input: SkillAssessmentInput) => {
    if (!user) return;
    const created = await studentService.addSkillAssessment(user.$id, input);
    setSkillAssessments((prev) => [created, ...prev]);
  };

  const editSkillAssessment = async (id: string, updates: Partial<SkillAssessment>) => {
    if (!user) return;
    await studentService.updateSkillAssessment(user.$id, id, updates);
    setSkillAssessments((prev) => prev.map((s) => (s.$id === id ? { ...s, ...updates } : s)));
  };

  const deleteSkillAssessment = async (id: string) => {
    if (!user) return;
    await studentService.deleteSkillAssessment(user.$id, id);
    setSkillAssessments((prev) => prev.filter((s) => s.$id !== id));
  };

  const updateApplicationMeta = (opportunityId: string, updates: Partial<ApplicationMeta>) => {
    if (!user) return;
    setApplicationsMeta((prev) => {
      const current = prev[opportunityId] || { opportunityId, history: [] };
      const next = {
        ...prev,
        [opportunityId]: { ...current, ...updates, opportunityId },
      };
      studentService.saveApplicationMetaMap(user.$id, next);
      return next;
    });
  };

  const recordApplicationStatusHistory = (
    opportunityId: string,
    status: ApplicationStatus,
    note = ''
  ) => {
    if (!user) return;
    setApplicationsMeta((prev) => {
      const current = prev[opportunityId] || { opportunityId, history: [] };
      const entry = {
        id: 'hist-' + Date.now(),
        date: new Date().toISOString(),
        status,
        note: note || `Status updated to ${status}`,
      };
      const next = {
        ...prev,
        [opportunityId]: {
          ...current,
          appliedDate:
            status === 'Applied' && !current.appliedDate
              ? new Date().toISOString().split('T')[0]
              : current.appliedDate,
          history: [entry, ...(current.history || [])],
        },
      };
      studentService.saveApplicationMetaMap(user.$id, next);
      return next;
    });
  };

  const toggleResourceBookmark = (resourceId: string) => {
    if (!user) return;
    setLearningProgress((prev) => {
      const curr = prev[resourceId] || {
        resourceId,
        isBookmarked: false,
        status: 'not-started' as const,
        updatedAt: new Date().toISOString(),
      };
      const next = {
        ...prev,
        [resourceId]: {
          ...curr,
          isBookmarked: !curr.isBookmarked,
          updatedAt: new Date().toISOString(),
        },
      };
      studentService.saveLearningProgressMap(user.$id, next);
      return next;
    });
  };

  const setResourceStatus = (resourceId: string, status: LearningProgress['status']) => {
    if (!user) return;
    setLearningProgress((prev) => {
      const curr = prev[resourceId] || {
        resourceId,
        isBookmarked: false,
        status: 'not-started' as const,
        updatedAt: new Date().toISOString(),
      };
      const next = {
        ...prev,
        [resourceId]: {
          ...curr,
          status,
          updatedAt: new Date().toISOString(),
        },
      };
      studentService.saveLearningProgressMap(user.$id, next);
      return next;
    });
  };

  const academicSummary = useMemo(
    () => computeAcademicSummary(academicRecords, profile.gradingScale),
    [academicRecords, profile.gradingScale]
  );

  const performanceAnalysis = useMemo<PerformanceAnalysis>(() => {
    const strengths: PerformanceAnalysis['strengths'] = [];
    const weaknesses: PerformanceAnalysis['weaknesses'] = [];

    const selfReported = skillAssessments.filter((s) => s.source === 'self-reported');
    const verified = skillAssessments.filter((s) => s.source === 'verified-assessment');

    const avgSelfReported =
      selfReported.length > 0
        ? Math.round(selfReported.reduce((sum, s) => sum + s.proficiency, 0) / selfReported.length)
        : null;
    const avgVerified =
      verified.length > 0
        ? Math.round(verified.reduce((sum, s) => sum + s.proficiency, 0) / verified.length)
        : null;

    skillAssessments
      .filter((s) => s.proficiency >= 75)
      .sort((a, b) => b.proficiency - a.proficiency)
      .slice(0, 4)
      .forEach((s) => {
        strengths.push({
          label: `${s.skillName} (${s.proficiency}%)`,
          evidence: s.evidenceNote || `Recorded under ${s.category}`,
          source: `${s.source === 'verified-assessment' ? 'Verified' : 'Self-Reported'} · ${s.sourceLabel} (${s.assessmentDate})`,
        });
      });

    academicSummary.strongestSubjects.forEach((sub) => {
      const pct = sub.maxMarks > 0 ? Math.round((sub.marksObtained / sub.maxMarks) * 100) : 0;
      if (pct >= 80) {
        strengths.push({
          label: `${sub.subjectName} (${pct}%)`,
          evidence: `Grade ${sub.grade} · ${sub.credits} credits (${sub.semester})`,
          source: 'Student-Entered Academic Record',
        });
      }
    });

    skillAssessments
      .filter((s) => s.proficiency < s.targetLevel || s.proficiency < 70)
      .sort((a, b) => (b.targetLevel - b.proficiency) - (a.targetLevel - a.proficiency))
      .slice(0, 4)
      .forEach((s) => {
        const gap = Math.max(0, s.targetLevel - s.proficiency);
        weaknesses.push({
          label: `${s.skillName} (${s.proficiency}% vs target ${s.targetLevel}%)`,
          gap: `${gap}% gap in ${s.category} (${s.source === 'verified-assessment' ? 'Verified' : 'Self-Reported'})`,
          recommendation: `Complete focused practice in ${s.category} and re-verify with a diagnostic quiz or project.`,
        });
      });

    academicSummary.improvementSubjects.forEach((sub) => {
      const pct = sub.maxMarks > 0 ? Math.round((sub.marksObtained / sub.maxMarks) * 100) : 0;
      weaknesses.push({
        label: `${sub.subjectName} (${pct}%)`,
        gap: `Below 75% benchmark in ${sub.semester}`,
        recommendation: 'Review core fundamentals and track study milestones in the Learning Resource Center.',
      });
    });

    return {
      strengths,
      weaknesses,
      selfReportedCount: selfReported.length,
      verifiedCount: verified.length,
      avgSelfReported,
      avgVerified,
    };
  }, [skillAssessments, academicSummary]);

  const recommendedOpportunities = useMemo<OpportunityRecommendation[]>(() => {
    const userSkillNames = skillAssessments.map((s) => s.skillName.toLowerCase());
    const projectTechs = profile.projects.flatMap((p) => p.techStack.map((t) => t.toLowerCase()));
    const allUserTerms = [...userSkillNames, ...projectTechs, ...profile.careerInterests.map((c) => c.toLowerCase())];

    return catalogOpportunities
      .filter((item) => item.isActive)
      .map((item) => {
        const reasons: string[] = [];
        const missingSkills: string[] = [];
        let score = 0;

        // Career path alignment
        const pathMatches = item.careerPaths.filter((cp) =>
          profile.preferredCareerPaths.includes(cp)
        );
        if (pathMatches.length > 0) {
          score += 35;
          reasons.push(`Matches your preferred career path: ${pathMatches.join(', ')}`);
        }

        // Skill & project alignment
        const matchedSkills: string[] = [];
        for (const reqSkill of item.recommendedSkills) {
          const lower = reqSkill.toLowerCase();
          if (allUserTerms.some((t) => t.includes(lower) || lower.includes(t))) {
            matchedSkills.push(reqSkill);
          } else {
            missingSkills.push(reqSkill);
          }
        }

        if (matchedSkills.length > 0) {
          score += matchedSkills.length * 15;
          reasons.push(`Aligns with your skills/projects: ${matchedSkills.join(', ')}`);
        }

        // Eligibility / profile context
        if (profile.course || profile.semester) {
          score += 10;
          reasons.push(`Relevant to ${profile.course || 'your degree'} (${profile.semester || 'current term'})`);
        }

        if (reasons.length === 0) {
          reasons.push('Verified open student opportunity in your catalog — add career paths or skills in Profile to refine match reasons.');
        }

        return { opportunity: item, score, reasons, missingSkills };
      })
      .sort((a, b) => b.score - a.score);
  }, [catalogOpportunities, skillAssessments, profile]);

  const recommendedResources = useMemo<ResourceRecommendation[]>(() => {
    const gapTerms = performanceAnalysis.weaknesses.map((w) => w.label.toLowerCase());
    const interestTerms = [
      ...profile.careerInterests.map((c) => c.toLowerCase()),
      ...profile.preferredCareerPaths.map((p) => p.toLowerCase()),
    ];

    return learningResources
      .map((res) => {
        const reasons: string[] = [];
        const text = `${res.title} ${res.category} ${res.tags.join(' ')}`.toLowerCase();

        const matchedGap = gapTerms.find((g) => res.tags.some((tag) => g.includes(tag.toLowerCase())));
        if (matchedGap) {
          reasons.push(`Addresses an improvement area in your performance analysis (${matchedGap.split('(')[0].trim()})`);
        }

        const matchedInterest = interestTerms.find((term) =>
          res.tags.some((tag) => term.includes(tag.toLowerCase())) || text.includes(term.split(' ')[0])
        );
        if (matchedInterest) {
          reasons.push(`Supports your career interest in ${matchedInterest}`);
        }

        if (reasons.length === 0) {
          reasons.push(`Core ${res.category} guide (${res.difficulty}) for student career readiness`);
        }

        return { resource: res, reasons };
      });
  }, [learningResources, performanceAnalysis, profile]);

  // Real weekly progress computed from timestamps across user records
  const weeklyActivity = useMemo(() => {
    const days: { label: string; dateStr: string; count: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const dateStr = d.toISOString().split('T')[0];
      const label = d.toLocaleDateString('en-US', { weekday: 'short' });
      days.push({ label, dateStr, count: 0 });
    }

    const bump = (iso?: string) => {
      if (!iso) return;
      const dayStr = iso.split('T')[0];
      const found = days.find((d) => d.dateStr === dayStr);
      if (found) found.count += 1;
    };

    opportunities.forEach((o) => {
      bump(o.$createdAt);
      bump(o.$updatedAt);
    });
    academicRecords.forEach((r) => bump(r.recordedAt));
    skillAssessments.forEach((s) => bump(s.assessmentDate));
    Object.values(learningProgress).forEach((lp) => bump(lp.updatedAt));

    return days.map(({ label, count }) => ({ label, count }));
  }, [opportunities, academicRecords, skillAssessments, learningProgress]);

  // Data-driven Notifications
  const notifications = useMemo<NotificationItem[]>(() => {
    if (!user) return [];
    const list: NotificationItem[] = [];

    if (notificationPrefs.deadlineReminders) {
      opportunities.forEach((opp) => {
        if (['Selected', 'Rejected', 'Withdrawn'].includes(opp.status)) return;
        const days = getDaysLeft(opp.deadline);
        if (days >= 0 && days <= notificationPrefs.deadlineLeadDays) {
          const id = `deadline-${opp.$id}-${opp.deadline}`;
          list.push({
            id,
            type: 'deadline',
            title: days === 0 ? `Due Today: ${opp.title}` : `Deadline in ${days} day${days === 1 ? '' : 's'}`,
            message: `${opp.organization} (${opp.category}) deadline is ${opp.deadline}. Current status: ${opp.status}.`,
            createdAt: opp.$createdAt,
            isRead: readNotifIds.includes(id),
            actionUrl: '/applications',
          });
        }
      });
    }

    if (notificationPrefs.followUpReminders) {
      Object.values(applicationsMeta).forEach((meta) => {
        if (!meta.followUpDate) return;
        const days = getDaysLeft(meta.followUpDate);
        if (days >= 0 && days <= 3) {
          const opp = opportunities.find((o) => o.$id === meta.opportunityId);
          if (!opp) return;
          const id = `followup-${meta.opportunityId}-${meta.followUpDate}`;
          list.push({
            id,
            type: 'followup',
            title: `Follow-up Reminder: ${opp.title}`,
            message: `Scheduled follow-up with ${opp.organization} on ${meta.followUpDate}.`,
            createdAt: meta.followUpDate,
            isRead: readNotifIds.includes(id),
            actionUrl: '/applications',
          });
        }
      });
    }

    if (notificationPrefs.learningReminders) {
      const completedCount = Object.values(learningProgress).filter((p) => p.status === 'completed').length;
      if (completedCount === 0 && performanceAnalysis.weaknesses.length > 0) {
        const id = 'learning-gap-nudge';
        list.push({
          id,
          type: 'learning',
          title: 'Recommended Learning Action',
          message: `You have ${performanceAnalysis.weaknesses.length} improvement area(s) detected. Explore matching guides in the Learning Center.`,
          createdAt: new Date().toISOString(),
          isRead: readNotifIds.includes(id),
          actionUrl: '/resources',
        });
      }
    }

    if (notificationPrefs.profileUpdates && (!profile.college || !profile.course || profile.preferredCareerPaths.length === 0)) {
      const id = 'profile-incomplete';
      list.push({
        id,
        type: 'profile',
        title: 'Complete Your Student Profile',
        message: 'Add your college, course, and preferred career paths to unlock tailored opportunity recommendations.',
        createdAt: profile.updatedAt,
        isRead: readNotifIds.includes(id),
        actionUrl: '/profile',
      });
    }

    return list;
  }, [
    user,
    opportunities,
    applicationsMeta,
    notificationPrefs,
    readNotifIds,
    learningProgress,
    performanceAnalysis.weaknesses.length,
    profile,
  ]);

  const unreadCount = useMemo(() => notifications.filter((n) => !n.isRead).length, [notifications]);

  const markNotificationRead = (id: string) => {
    if (!user || readNotifIds.includes(id)) return;
    const next = [...readNotifIds, id];
    setReadNotifIds(next);
    studentService.saveReadNotificationIds(user.$id, next);
  };

  const markAllNotificationsRead = () => {
    if (!user) return;
    const allIds = Array.from(new Set([...readNotifIds, ...notifications.map((n) => n.id)]));
    setReadNotifIds(allIds);
    studentService.saveReadNotificationIds(user.$id, allIds);
  };

  const updateNotificationPrefs = (prefs: NotificationPreferences) => {
    if (!user) return;
    setNotificationPrefs(prefs);
    studentService.saveNotificationPrefs(user.$id, prefs);
  };

  const submitOpportunityReport = (
    opportunityId: string,
    opportunityTitle: string,
    reason: string,
    details: string
  ) => {
    if (!user) return;
    const report: OpportunityReport = {
      $id: 'rep-' + Date.now(),
      opportunityId,
      opportunityTitle,
      reportedByUserId: user.$id,
      reportedByEmail: user.email,
      reason,
      details,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    const next = [report, ...opportunityReports];
    setOpportunityReports(next);
    studentService.saveOpportunityReports(next);
  };

  // Admin actions (enforced by RBAC on route & action level)
  const saveCatalogItem = (item: CatalogOpportunity) => {
    if (user?.role !== 'admin') return;
    setCatalogOpportunities((prev) => {
      const exists = prev.some((c) => c.$id === item.$id);
      const next = exists ? prev.map((c) => (c.$id === item.$id ? item : c)) : [item, ...prev];
      studentService.saveCatalogOpportunities(next);
      return next;
    });
  };

  const deleteCatalogItem = (id: string) => {
    if (user?.role !== 'admin') return;
    setCatalogOpportunities((prev) => {
      const next = prev.filter((c) => c.$id !== id);
      studentService.saveCatalogOpportunities(next);
      return next;
    });
  };

  const saveLearningResourceItem = (item: LearningResource) => {
    if (user?.role !== 'admin') return;
    setLearningResources((prev) => {
      const exists = prev.some((r) => r.$id === item.$id);
      const next = exists ? prev.map((r) => (r.$id === item.$id ? item : r)) : [item, ...prev];
      studentService.saveLearningResources(next);
      return next;
    });
  };

  const deleteLearningResourceItem = (id: string) => {
    if (user?.role !== 'admin') return;
    setLearningResources((prev) => {
      const next = prev.filter((r) => r.$id !== id);
      studentService.saveLearningResources(next);
      return next;
    });
  };

  const resolveReport = (reportId: string, status: 'resolved' | 'dismissed', adminNote: string) => {
    if (user?.role !== 'admin') return;
    setOpportunityReports((prev) => {
      const next = prev.map((r) => (r.$id === reportId ? { ...r, status, adminNote } : r));
      studentService.saveOpportunityReports(next);
      return next;
    });
  };

  const saveCategories = (cats: string[]) => {
    if (user?.role !== 'admin') return;
    setManagedCategories(cats);
    studentService.saveManagedCategories(cats);
  };

  return (
    <StudentContext.Provider
      value={{
        profile,
        academicRecords,
        academicSummary,
        skillAssessments,
        performanceAnalysis,
        applicationsMeta,
        catalogOpportunities,
        learningResources,
        learningProgress,
        managedCategories,
        opportunityReports,
        notifications,
        unreadCount,
        notificationPrefs,
        recommendedOpportunities,
        recommendedResources,
        weeklyActivity,
        loading,
        updateProfile,
        addAcademicRecord,
        editAcademicRecord,
        deleteAcademicRecord,
        addSkillAssessment,
        editSkillAssessment,
        deleteSkillAssessment,
        updateApplicationMeta,
        recordApplicationStatusHistory,
        toggleResourceBookmark,
        setResourceStatus,
        markNotificationRead,
        markAllNotificationsRead,
        updateNotificationPrefs,
        submitOpportunityReport,
        saveCatalogItem,
        deleteCatalogItem,
        saveLearningResourceItem,
        deleteLearningResourceItem,
        resolveReport,
        saveCategories,
      }}
    >
      {children}
    </StudentContext.Provider>
  );
};

export function useStudent() {
  const context = useContext(StudentContext);
  if (!context) {
    throw new Error('useStudent must be used within a StudentProvider');
  }
  return context;
}
