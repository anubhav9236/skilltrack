import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import {
  AcademicRecord,
  ApplicationStatus,
  GradingScale,
  OpportunityCategory,
  OpportunityPriority,
} from '../types/database';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString: string): string {
  if (!dateString) return 'No deadline';
  if (dateString.toLowerCase() === 'rolling') return 'Rolling / Ongoing';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(date);
  } catch {
    return dateString;
  }
}

export function getDaysLeft(dateString: string): number {
  if (!dateString || dateString.toLowerCase() === 'rolling') return 999;
  const deadline = new Date(dateString);
  if (isNaN(deadline.getTime())) return 999;
  const now = new Date();

  deadline.setHours(23, 59, 59, 999);
  now.setHours(0, 0, 0, 0);

  const diffTime = deadline.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export function getDeadlineStatus(dateString: string): {
  label: string;
  isUrgent: boolean;
  isExpired: boolean;
  isRolling: boolean;
  colorClass: string;
} {
  if (!dateString || dateString.toLowerCase() === 'rolling') {
    return {
      label: 'Rolling / Open',
      isUrgent: false,
      isExpired: false,
      isRolling: true,
      colorClass:
        'text-indigo-700 dark:text-indigo-300 bg-indigo-500/10 border-indigo-500/30',
    };
  }

  const days = getDaysLeft(dateString);

  if (days < 0) {
    return {
      label: `Expired ${Math.abs(days)} ${Math.abs(days) === 1 ? 'day' : 'days'} ago`,
      isUrgent: false,
      isExpired: true,
      isRolling: false,
      colorClass: 'text-rose-700 dark:text-red-400 bg-rose-500/10 border-rose-500/30',
    };
  }

  if (days === 0) {
    return {
      label: 'Due today!',
      isUrgent: true,
      isExpired: false,
      isRolling: false,
      colorClass:
        'text-amber-700 dark:text-amber-300 bg-amber-500/15 border-amber-500/40 animate-pulse',
    };
  }

  if (days <= 7) {
    return {
      label: `${days} ${days === 1 ? 'day' : 'days'} left`,
      isUrgent: true,
      isExpired: false,
      isRolling: false,
      colorClass: 'text-amber-700 dark:text-amber-300 bg-amber-500/15 border-amber-500/30',
    };
  }

  return {
    label: `${days} days left`,
    isUrgent: false,
    isExpired: false,
    isRolling: false,
    colorClass:
      'text-slate-700 dark:text-slate-300 bg-slate-500/10 border-slate-500/30',
  };
}

export function getCategoryBadge(category: OpportunityCategory): {
  bg: string;
  text: string;
  border: string;
  glow: string;
} {
  switch (category) {
    case 'Hackathon':
      return {
        bg: 'bg-purple-500/15',
        text: 'text-purple-700 dark:text-purple-300',
        border: 'border-purple-500/30',
        glow: 'shadow-purple-500/10',
      };
    case 'Internship':
      return {
        bg: 'bg-blue-500/15',
        text: 'text-blue-700 dark:text-blue-300',
        border: 'border-blue-500/30',
        glow: 'shadow-blue-500/10',
      };
    case 'Scholarship':
      return {
        bg: 'bg-emerald-500/15',
        text: 'text-emerald-700 dark:text-emerald-300',
        border: 'border-emerald-500/30',
        glow: 'shadow-emerald-500/10',
      };
    case 'Certification':
      return {
        bg: 'bg-indigo-500/15',
        text: 'text-indigo-700 dark:text-indigo-300',
        border: 'border-indigo-500/30',
        glow: 'shadow-indigo-500/10',
      };
    case 'Open Source':
      return {
        bg: 'bg-pink-500/15',
        text: 'text-pink-700 dark:text-pink-300',
        border: 'border-pink-500/30',
        glow: 'shadow-pink-500/10',
      };
    case 'Online Course':
      return {
        bg: 'bg-cyan-500/15',
        text: 'text-cyan-700 dark:text-cyan-300',
        border: 'border-cyan-500/30',
        glow: 'shadow-cyan-500/10',
      };
    case 'Competition':
      return {
        bg: 'bg-orange-500/15',
        text: 'text-orange-700 dark:text-orange-300',
        border: 'border-orange-500/30',
        glow: 'shadow-orange-500/10',
      };
    case 'Student Program':
      return {
        bg: 'bg-teal-500/15',
        text: 'text-teal-700 dark:text-teal-300',
        border: 'border-teal-500/30',
        glow: 'shadow-teal-500/10',
      };
    default:
      return {
        bg: 'bg-slate-500/15',
        text: 'text-slate-700 dark:text-slate-300',
        border: 'border-slate-500/30',
        glow: '',
      };
  }
}

export function getStatusBadge(status: ApplicationStatus): {
  bg: string;
  text: string;
  border: string;
  dot: string;
} {
  switch (status) {
    case 'Interested':
      return {
        bg: 'bg-slate-500/15',
        text: 'text-slate-700 dark:text-slate-300',
        border: 'border-slate-500/30',
        dot: 'bg-slate-400',
      };
    case 'Planning':
    case 'Planning to Apply':
      return {
        bg: 'bg-cyan-500/15',
        text: 'text-cyan-700 dark:text-cyan-300',
        border: 'border-cyan-500/30',
        dot: 'bg-cyan-400',
      };
    case 'Applied':
      return {
        bg: 'bg-blue-500/15',
        text: 'text-blue-700 dark:text-blue-300',
        border: 'border-blue-500/30',
        dot: 'bg-blue-400',
      };
    case 'Under Review':
    case 'Shortlisted':
      return {
        bg: 'bg-amber-500/15',
        text: 'text-amber-700 dark:text-amber-300',
        border: 'border-amber-500/30',
        dot: 'bg-amber-400',
      };
    case 'Interview':
      return {
        bg: 'bg-violet-500/15',
        text: 'text-violet-700 dark:text-violet-300',
        border: 'border-violet-500/30',
        dot: 'bg-violet-400',
      };
    case 'Selected':
      return {
        bg: 'bg-emerald-500/15',
        text: 'text-emerald-700 dark:text-emerald-300',
        border: 'border-emerald-500/30',
        dot: 'bg-emerald-400',
      };
    case 'Rejected':
      return {
        bg: 'bg-rose-500/15',
        text: 'text-rose-700 dark:text-rose-300',
        border: 'border-rose-500/30',
        dot: 'bg-rose-400',
      };
    case 'Withdrawn':
      return {
        bg: 'bg-zinc-500/15',
        text: 'text-zinc-700 dark:text-zinc-300',
        border: 'border-zinc-500/30',
        dot: 'bg-zinc-400',
      };
    default:
      return {
        bg: 'bg-slate-500/15',
        text: 'text-slate-700 dark:text-slate-300',
        border: 'border-slate-500/30',
        dot: 'bg-slate-400',
      };
  }
}

export function getPriorityBadge(priority: OpportunityPriority): {
  bg: string;
  text: string;
  border: string;
} {
  switch (priority) {
    case 'High':
      return {
        bg: 'bg-rose-500/15',
        text: 'text-rose-700 dark:text-rose-300',
        border: 'border-rose-500/30',
      };
    case 'Medium':
      return {
        bg: 'bg-amber-500/15',
        text: 'text-amber-700 dark:text-amber-300',
        border: 'border-amber-500/30',
      };
    case 'Low':
      return {
        bg: 'bg-slate-500/15',
        text: 'text-slate-600 dark:text-slate-400',
        border: 'border-slate-500/30',
      };
  }
}

export interface AcademicSummary {
  totalSubjects: number;
  totalCredits: number;
  overallPercentage: number | null;
  cgpa: number | null;
  scaleLabel: string;
  semesterBreakdown: {
    semester: string;
    credits: number;
    percentage: number;
    sgpa: number;
    subjectCount: number;
  }[];
  strongestSubjects: AcademicRecord[];
  improvementSubjects: AcademicRecord[];
}

export function computeAcademicSummary(
  records: AcademicRecord[],
  gradingScale: GradingScale = '10-point'
): AcademicSummary {
  if (records.length === 0) {
    return {
      totalSubjects: 0,
      totalCredits: 0,
      overallPercentage: null,
      cgpa: null,
      scaleLabel: gradingScale === '4-point' ? 'GPA (4.0)' : gradingScale === 'percentage' ? 'Percentage' : 'CGPA (10.0)',
      semesterBreakdown: [],
      strongestSubjects: [],
      improvementSubjects: [],
    };
  }

  let totalCredits = 0;
  let weightedGradePoints = 0;
  let totalObtained = 0;
  let totalMax = 0;

  const semMap = new Map<
    string,
    { credits: number; weightedGP: number; obtained: number; max: number; count: number }
  >();

  for (const r of records) {
    const credits = r.credits > 0 ? r.credits : 1;
    totalCredits += credits;
    weightedGradePoints += r.gradePoints * credits;
    totalObtained += r.marksObtained;
    totalMax += r.maxMarks;

    const existing = semMap.get(r.semester) || {
      credits: 0,
      weightedGP: 0,
      obtained: 0,
      max: 0,
      count: 0,
    };
    existing.credits += credits;
    existing.weightedGP += r.gradePoints * credits;
    existing.obtained += r.marksObtained;
    existing.max += r.maxMarks;
    existing.count += 1;
    semMap.set(r.semester, existing);
  }

  const rawCgpa10 = totalCredits > 0 ? weightedGradePoints / totalCredits : 0;
  const cgpa =
    gradingScale === '4-point'
      ? Number(((rawCgpa10 / 10) * 4).toFixed(2))
      : Number(rawCgpa10.toFixed(2));

  const overallPercentage = totalMax > 0 ? Number(((totalObtained / totalMax) * 100).toFixed(1)) : 0;

  const semesterBreakdown = Array.from(semMap.entries())
    .map(([semester, val]) => {
      const semRaw10 = val.credits > 0 ? val.weightedGP / val.credits : 0;
      const sgpa =
        gradingScale === '4-point'
          ? Number(((semRaw10 / 10) * 4).toFixed(2))
          : Number(semRaw10.toFixed(2));
      const percentage = val.max > 0 ? Number(((val.obtained / val.max) * 100).toFixed(1)) : 0;
      return {
        semester,
        credits: val.credits,
        percentage,
        sgpa,
        subjectCount: val.count,
      };
    })
    .sort((a, b) => a.semester.localeCompare(b.semester, undefined, { numeric: true }));

  const sortedByPercent = [...records].sort((a, b) => {
    const pctA = a.maxMarks > 0 ? a.marksObtained / a.maxMarks : 0;
    const pctB = b.maxMarks > 0 ? b.marksObtained / b.maxMarks : 0;
    return pctB - pctA;
  });

  const strongestSubjects = sortedByPercent.slice(0, 3);
  const improvementSubjects = [...sortedByPercent]
    .reverse()
    .filter((r) => (r.maxMarks > 0 ? (r.marksObtained / r.maxMarks) * 100 < 75 : false))
    .slice(0, 3);

  return {
    totalSubjects: records.length,
    totalCredits,
    overallPercentage,
    cgpa,
    scaleLabel: gradingScale === '4-point' ? 'GPA (4.0)' : gradingScale === 'percentage' ? 'Percentage' : 'CGPA (10.0)',
    semesterBreakdown,
    strongestSubjects,
    improvementSubjects,
  };
}
