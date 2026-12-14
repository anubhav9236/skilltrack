import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStudent } from '../context/StudentContext';
import { SeoHead } from '../components/common/SeoHead';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { Modal } from '../components/common/Modal';
import { validateAcademicRecord, validateSkillAssessment } from '../lib/validation';
import {
  AcademicRecord,
  SkillAssessment,
  SkillCategory,
  SkillSource,
} from '../types/database';
import {
  Activity,
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  Info,
  Pencil,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { cn } from '../lib/utils';

const SKILL_CATEGORIES: SkillCategory[] = [
  'Technical',
  'Programming',
  'Problem Solving',
  'Communication',
  'Project Experience',
];

interface DiagnosticQuestion {
  id: string;
  category: SkillCategory;
  question: string;
  options: string[];
  correctIndex: number;
}

const DIAGNOSTIC_QUIZ: {
  id: string;
  title: string;
  skillName: string;
  category: SkillCategory;
  questions: DiagnosticQuestion[];
}[] = [
  {
    id: 'quiz-dsa',
    title: 'Algorithms & Problem Solving Check',
    skillName: 'Algorithms & Complexity',
    category: 'Problem Solving',
    questions: [
      {
        id: 'q1',
        category: 'Problem Solving',
        question: 'What is the worst-case time complexity of binary search on a sorted array of n elements?',
        options: ['O(n)', 'O(log n)', 'O(n log n)', 'O(1)'],
        correctIndex: 1,
      },
      {
        id: 'q2',
        category: 'Problem Solving',
        question: 'Which data structure provides O(1) average time complexity for key-value lookups?',
        options: ['Linked List', 'Binary Search Tree', 'Hash Table', 'Stack'],
        correctIndex: 2,
      },
      {
        id: 'q3',
        category: 'Problem Solving',
        question: 'Which traversal visits nodes level-by-level in a graph or tree?',
        options: ['Depth-First Search (DFS)', 'Breadth-First Search (BFS)', 'Post-order DFS', 'Topological Sort'],
        correctIndex: 1,
      },
      {
        id: 'q4',
        category: 'Problem Solving',
        question: 'When solving dynamic programming problems, memoization primarily prevents:',
        options: ['Syntax errors', 'Stack creation', 'Redundant recomputation of overlapping subproblems', 'Memory allocation'],
        correctIndex: 2,
      },
    ],
  },
  {
    id: 'quiz-web',
    title: 'Web Engineering & Security Fundamentals',
    skillName: 'Web Engineering & Security',
    category: 'Technical',
    questions: [
      {
        id: 'w1',
        category: 'Technical',
        question: 'Why should API secret keys never be placed in frontend VITE_ environment variables?',
        options: [
          'Vite ignores strings longer than 20 characters',
          'Client bundles are shipped to every user browser and can be inspected',
          'HTTPS blocks environment variables',
          'Browsers encrypt VITE_ variables automatically',
        ],
        correctIndex: 1,
      },
      {
        id: 'w2',
        category: 'Technical',
        question: 'Which HTTP status code indicates the user is unauthenticated?',
        options: ['200 OK', '301 Moved', '401 Unauthorized', '500 Server Error'],
        correctIndex: 2,
      },
      {
        id: 'w3',
        category: 'Technical',
        question: 'In React, why should list items have stable unique key props instead of array indices when items reorder?',
        options: [
          'To help React accurately match and preserve component state across renders',
          'Because JSX fails to compile without string keys',
          'To enable CSS Flexbox layout',
          'To persist data to localStorage',
        ],
        correctIndex: 0,
      },
      {
        id: 'w4',
        category: 'Technical',
        question: 'What does document-level security (Row-Level Permissions) enforce in a multi-tenant student database?',
        options: [
          'Faster CSS rendering',
          'Only authorized users (such as the record owner) can read or modify their records',
          'Automatic dark mode support',
          'Unlimited storage quotas',
        ],
        correctIndex: 1,
      },
    ],
  },
];

export const PerformancePage: React.FC = () => {
  const {
    profile,
    academicRecords,
    academicSummary,
    skillAssessments,
    performanceAnalysis,
    recommendedResources,
    addAcademicRecord,
    editAcademicRecord,
    deleteAcademicRecord,
    addSkillAssessment,
    editSkillAssessment,
    deleteSkillAssessment,
  } = useStudent();

  const [activeTab, setActiveTab] = useState<'overview' | 'academics' | 'skills'>('overview');

  // Academic form modal state
  const [acadModalOpen, setAcadModalOpen] = useState(false);
  const [editingAcad, setEditingAcad] = useState<AcademicRecord | null>(null);
  const [acadForm, setAcadForm] = useState({
    semester: 'Semester 1',
    subjectCode: '',
    subjectName: '',
    credits: 4,
    marksObtained: 80,
    maxMarks: 100,
    grade: 'A',
    gradePoints: 9,
  });
  const [acadErrors, setAcadErrors] = useState<Record<string, string>>({});

  // Skill form modal state
  const [skillModalOpen, setSkillModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<SkillAssessment | null>(null);
  const [skillForm, setSkillForm] = useState<{
    skillName: string;
    category: SkillCategory;
    proficiency: number;
    targetLevel: number;
    source: SkillSource;
    sourceLabel: string;
    assessmentDate: string;
    evidenceNote: string;
  }>({
    skillName: '',
    category: 'Technical',
    proficiency: 70,
    targetLevel: 85,
    source: 'self-reported',
    sourceLabel: 'Student Self-Assessment',
    assessmentDate: new Date().toISOString().split('T')[0],
    evidenceNote: '',
  });
  const [skillErrors, setSkillErrors] = useState<Record<string, string>>({});

  // Diagnostic quiz state
  const [activeQuizId, setActiveQuizId] = useState<string | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizResult, setQuizResult] = useState<{ score: number; total: number; pct: number } | null>(null);

  const activeQuiz = useMemo(
    () => DIAGNOSTIC_QUIZ.find((q) => q.id === activeQuizId) || null,
    [activeQuizId]
  );

  const openAddAcademic = () => {
    setEditingAcad(null);
    setAcadForm({
      semester: profile.semester || 'Semester 1',
      subjectCode: '',
      subjectName: '',
      credits: 4,
      marksObtained: 80,
      maxMarks: 100,
      grade: 'A',
      gradePoints: 9,
    });
    setAcadErrors({});
    setAcadModalOpen(true);
  };

  const openEditAcademic = (rec: AcademicRecord) => {
    setEditingAcad(rec);
    setAcadForm({
      semester: rec.semester,
      subjectCode: rec.subjectCode,
      subjectName: rec.subjectName,
      credits: rec.credits,
      marksObtained: rec.marksObtained,
      maxMarks: rec.maxMarks,
      grade: rec.grade,
      gradePoints: rec.gradePoints,
    });
    setAcadErrors({});
    setAcadModalOpen(true);
  };

  const handleSaveAcademic = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateAcademicRecord(acadForm);
    if (!validation.valid) {
      setAcadErrors(validation.errors);
      return;
    }

    if (editingAcad) {
      await editAcademicRecord(editingAcad.$id, acadForm);
    } else {
      await addAcademicRecord(acadForm);
    }
    setAcadModalOpen(false);
  };

  const openAddSkill = () => {
    setEditingSkill(null);
    setSkillForm({
      skillName: '',
      category: 'Technical',
      proficiency: 70,
      targetLevel: 85,
      source: 'self-reported',
      sourceLabel: 'Student Self-Assessment',
      assessmentDate: new Date().toISOString().split('T')[0],
      evidenceNote: '',
    });
    setSkillErrors({});
    setSkillModalOpen(true);
  };

  const openEditSkill = (skill: SkillAssessment) => {
    setEditingSkill(skill);
    setSkillForm({
      skillName: skill.skillName,
      category: skill.category,
      proficiency: skill.proficiency,
      targetLevel: skill.targetLevel,
      source: skill.source,
      sourceLabel: skill.sourceLabel,
      assessmentDate: skill.assessmentDate,
      evidenceNote: skill.evidenceNote || '',
    });
    setSkillErrors({});
    setSkillModalOpen(true);
  };

  const handleSaveSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateSkillAssessment(skillForm);
    if (!validation.valid) {
      setSkillErrors(validation.errors);
      return;
    }

    if (editingSkill) {
      await editSkillAssessment(editingSkill.$id, skillForm);
    } else {
      await addSkillAssessment(skillForm);
    }
    setSkillModalOpen(false);
  };

  const handleSubmitQuiz = async () => {
    if (!activeQuiz) return;
    let correct = 0;
    activeQuiz.questions.forEach((q) => {
      if (quizAnswers[q.id] === q.correctIndex) correct++;
    });
    const total = activeQuiz.questions.length;
    const pct = Math.round((correct / total) * 100);
    setQuizResult({ score: correct, total, pct });

    await addSkillAssessment({
      skillName: activeQuiz.skillName,
      category: activeQuiz.category,
      proficiency: pct,
      targetLevel: 85,
      source: 'verified-assessment',
      sourceLabel: 'SkillTrack Diagnostic Quiz',
      assessmentDate: new Date().toISOString().split('T')[0],
      evidenceNote: `Scored ${correct}/${total} (${pct}%) on "${activeQuiz.title}".`,
    });
  };

  const inputClass =
    'w-full bg-slate-50 dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500';
  const labelClass =
    'block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1';

  return (
    <div className="space-y-6">
      <SeoHead
        title="Student Performance Detector"
        description="Track semester grades, verified vs self-reported skill assessments, strengths, improvement areas, and personalized learning plans."
        canonicalPath="/performance"
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
            <Activity className="w-7 h-7 text-indigo-500" />
            <span>Student Performance Detector</span>
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Transparent academic & skill diagnostics backed strictly by your entered coursework and verified assessments.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={openAddAcademic} icon={<Plus className="w-4 h-4" />}>
            Add Subject Grade
          </Button>
          <Button onClick={openAddSkill} icon={<Plus className="w-4 h-4" />}>
            Log Skill Assessment
          </Button>
        </div>
      </div>

      {/* Transparency & Ethics Notice */}
      <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 flex items-start gap-3 text-xs text-slate-700 dark:text-slate-300">
        <Info className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold text-slate-900 dark:text-white">
            Measurement Integrity & Fair Use Notice
          </p>
          <p>
            Every metric below displays its exact data source and date. <strong>Self-reported skills</strong> are separated from <strong>verified assessment results</strong>. Self-entered academic marks are for personal tracking—never official transcripts—and SkillTrack never makes hiring or admission decisions from automated scores.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {[
          { id: 'overview', label: 'Analysis & Recommendations' },
          { id: 'academics', label: `Academic Records (${academicRecords.length})` },
          { id: 'skills', label: `Skill Assessments (${skillAssessments.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as any)}
            className={cn(
              'px-4 py-2 rounded-xl text-xs font-bold transition-all',
              activeTab === tab.id
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW & ANALYSIS */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Summary KPI Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-panel rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
              <span className="text-xs font-semibold text-slate-500 uppercase">{academicSummary.scaleLabel}</span>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                {academicSummary.cgpa !== null ? academicSummary.cgpa : 'No Records'}
              </p>
              <span className="text-[11px] text-slate-500">
                Source: {academicSummary.totalSubjects} student-entered subjects
              </span>
            </div>

            <div className="glass-panel rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
              <span className="text-xs font-semibold text-slate-500 uppercase">Overall Marks %</span>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                {academicSummary.overallPercentage !== null ? `${academicSummary.overallPercentage}%` : '—'}
              </p>
              <span className="text-[11px] text-slate-500">
                {academicSummary.totalCredits} total credits tracked
              </span>
            </div>

            <div className="glass-panel rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase">
                Verified Skill Avg
              </span>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                {performanceAnalysis.avgVerified !== null ? `${performanceAnalysis.avgVerified}%` : '—'}
              </p>
              <span className="text-[11px] text-slate-500">
                {performanceAnalysis.verifiedCount} verified assessment(s)
              </span>
            </div>

            <div className="glass-panel rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
              <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase">
                Self-Reported Avg
              </span>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                {performanceAnalysis.avgSelfReported !== null ? `${performanceAnalysis.avgSelfReported}%` : '—'}
              </p>
              <span className="text-[11px] text-slate-500">
                {performanceAnalysis.selfReportedCount} self-reported skill(s)
              </span>
            </div>
          </div>

          {/* Historical Academic Trend + Diagnostic Quizzes */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 glass-panel rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
                Semester-Wise Academic Performance Comparison
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                Historical progression calculated from your entered semester grades
              </p>

              {academicSummary.semesterBreakdown.length === 0 ? (
                <div className="h-56 flex flex-col items-center justify-center text-xs text-slate-500 border border-dashed border-slate-300 dark:border-slate-800 rounded-xl">
                  <GraduationCap className="w-8 h-8 mb-2 opacity-50" />
                  <span>Add subject marks across semesters to compare historical progress.</span>
                </div>
              ) : (
                <div className="h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={academicSummary.semesterBreakdown}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                      <XAxis dataKey="semester" stroke="#64748B" fontSize={11} />
                      <YAxis yAxisId="left" stroke="#6366F1" fontSize={11} domain={[0, 100]} />
                      <YAxis yAxisId="right" orientation="right" stroke="#10B981" fontSize={11} domain={[0, 10]} />
                      <Tooltip />
                      <Legend />
                      <Line
                        yAxisId="left"
                        type="monotone"
                        dataKey="percentage"
                        name="Percentage (%)"
                        stroke="#6366F1"
                        strokeWidth={2.5}
                      />
                      <Line
                        yAxisId="right"
                        type="monotone"
                        dataKey="sgpa"
                        name="Semester GPA"
                        stroke="#10B981"
                        strokeWidth={2.5}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Built-in Verified Diagnostic Quizzes */}
            <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <ClipboardCheck className="w-5 h-5 text-emerald-500" />
                  <span>Verified Diagnostic Checks</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4">
                  Complete an interactive check to generate a verified assessment score with timestamp.
                </p>

                <div className="space-y-3">
                  {DIAGNOSTIC_QUIZ.map((quiz) => (
                    <div
                      key={quiz.id}
                      className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">{quiz.title}</span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                          {quiz.questions.length} Qs
                        </span>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full"
                        onClick={() => {
                          setActiveQuizId(quiz.id);
                          setQuizAnswers({});
                          setQuizResult(null);
                        }}
                      >
                        Start Verified Check
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Strengths & Improvement Areas */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                <span>Identified Strengths</span>
              </h3>
              {performanceAnalysis.strengths.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No strengths detected yet—log your high-scoring subjects or skills (≥75%) to surface evidence-backed strengths.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {performanceAnalysis.strengths.map((s, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40"
                    >
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{s.label}</p>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{s.evidence}</p>
                      <p className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-1 font-medium">
                        Source: {s.source}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-500" />
                <span>Improvement Areas & Skill Gaps</span>
              </h3>
              {performanceAnalysis.weaknesses.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No skill gaps or subjects below 75% detected based on your current records.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {performanceAnalysis.weaknesses.map((w, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/40"
                    >
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{w.label}</p>
                      <p className="text-xs text-amber-800 dark:text-amber-300 mt-0.5">{w.gap}</p>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{w.recommendation}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Personalized Improvement Plan & Learning Recommendations */}
          <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-500" />
                  <span>Personalized Learning Plan & Practice Recommendations</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Mapped directly to your identified skill gaps and career interests
                </p>
              </div>
              <Link to="/resources" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                Open Learning Center →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {recommendedResources.slice(0, 3).map(({ resource, reasons }) => (
                <div
                  key={resource.$id}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-3"
                >
                  <div>
                    <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 uppercase">
                      {resource.category}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-1">{resource.title}</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                      {resource.description}
                    </p>
                    <p className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-2 font-medium">
                      Why: {reasons[0]}
                    </p>
                  </div>
                  <Link
                    to="/resources"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Open Practice Guide</span>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ACADEMIC RECORDS */}
      {activeTab === 'academics' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              All entries are editable so you can correct any grade or credit error anytime.
            </p>
            <Button size="sm" onClick={openAddAcademic} icon={<Plus className="w-4 h-4" />}>
              Add Subject Grade
            </Button>
          </div>

          {academicRecords.length === 0 ? (
            <EmptyState
              title="No academic records entered yet"
              description="Add your semester-wise subjects, marks, and credits to calculate your real CGPA and subject-level strengths."
              icon={<GraduationCap className="w-7 h-7 text-indigo-500" />}
              actionLabel="Add First Subject"
              onAction={openAddAcademic}
            />
          ) : (
            <div className="glass-panel rounded-2xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400 text-xs uppercase">
                    <th className="py-3 px-4">Semester</th>
                    <th className="py-3 px-4">Subject</th>
                    <th className="py-3 px-4">Credits</th>
                    <th className="py-3 px-4">Marks</th>
                    <th className="py-3 px-4">Grade / GP</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {academicRecords.map((rec) => {
                    const pct = rec.maxMarks > 0 ? Math.round((rec.marksObtained / rec.maxMarks) * 100) : 0;
                    return (
                      <tr key={rec.$id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                        <td className="py-3 px-4 font-medium text-slate-700 dark:text-slate-300">{rec.semester}</td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900 dark:text-white">{rec.subjectName}</div>
                          {rec.subjectCode && <div className="text-xs text-slate-500">{rec.subjectCode}</div>}
                        </td>
                        <td className="py-3 px-4 text-slate-700 dark:text-slate-300">{rec.credits}</td>
                        <td className="py-3 px-4 text-slate-700 dark:text-slate-300">
                          {rec.marksObtained}/{rec.maxMarks} ({pct}%)
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                            {rec.grade} · {rec.gradePoints}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() => openEditAcademic(rec)}
                            className="p-1.5 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400"
                            title="Edit record"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteAcademicRecord(rec.$id)}
                            className="p-1.5 text-slate-500 hover:text-rose-600"
                            title="Delete record"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SKILL ASSESSMENTS */}
      {activeTab === 'skills' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Self-reported skills and verified assessment results are tagged with source and date.
            </p>
            <Button size="sm" onClick={openAddSkill} icon={<Plus className="w-4 h-4" />}>
              Log Skill Assessment
            </Button>
          </div>

          {skillAssessments.length === 0 ? (
            <EmptyState
              title="No skill assessments recorded"
              description="Log your self-reported technical, communication, or problem-solving skills, or take a SkillTrack diagnostic quiz."
              icon={<Award className="w-7 h-7 text-indigo-500" />}
              actionLabel="Log First Skill"
              onAction={openAddSkill}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {skillAssessments.map((s) => (
                <div
                  key={s.$id}
                  className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {s.category}
                        </span>
                        {s.source === 'verified-assessment' ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                            <ShieldCheck className="w-3 h-3" />
                            Verified Assessment
                          </span>
                        ) : (
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30">
                            Self-Reported
                          </span>
                        )}
                      </div>
                      <h4 className="text-base font-bold text-slate-900 dark:text-white mt-2">{s.skillName}</h4>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditSkill(s)}
                        className="p-1.5 text-slate-400 hover:text-indigo-500"
                        title="Edit skill"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSkillAssessment(s.$id)}
                        className="p-1.5 text-slate-400 hover:text-rose-500"
                        title="Delete skill"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        Current: {s.proficiency}%
                      </span>
                      <span className="text-slate-500">Target: {s.targetLevel}%</span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={cn(
                          'h-full rounded-full transition-all',
                          s.source === 'verified-assessment' ? 'bg-emerald-500' : 'bg-indigo-500'
                        )}
                        style={{ width: `${s.proficiency}%` }}
                      />
                    </div>
                  </div>

                  {s.evidenceNote && (
                    <p className="text-xs text-slate-600 dark:text-slate-400">{s.evidenceNote}</p>
                  )}

                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 flex items-center justify-between">
                    <span>Source: {s.sourceLabel}</span>
                    <span>Date: {s.assessmentDate}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Academic Record Modal */}
      <Modal
        isOpen={acadModalOpen}
        onClose={() => setAcadModalOpen(false)}
        title={editingAcad ? 'Edit Subject Record' : 'Add Academic Subject Record'}
        subtitle="Enter exact marks and credits from your coursework"
      >
        <form onSubmit={handleSaveAcademic} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Semester *</label>
              <input
                type="text"
                placeholder="e.g. Semester 4"
                value={acadForm.semester}
                onChange={(e) => setAcadForm({ ...acadForm, semester: e.target.value })}
                className={inputClass}
              />
              {acadErrors.semester && <p className="text-xs text-rose-500 mt-1">{acadErrors.semester}</p>}
            </div>
            <div>
              <label className={labelClass}>Subject Code</label>
              <input
                type="text"
                placeholder="e.g. CS401"
                value={acadForm.subjectCode}
                onChange={(e) => setAcadForm({ ...acadForm, subjectCode: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Subject Name *</label>
            <input
              type="text"
              placeholder="e.g. Database Management Systems"
              value={acadForm.subjectName}
              onChange={(e) => setAcadForm({ ...acadForm, subjectName: e.target.value })}
              className={inputClass}
            />
            {acadErrors.subjectName && <p className="text-xs text-rose-500 mt-1">{acadErrors.subjectName}</p>}
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelClass}>Credits *</label>
              <input
                type="number"
                step="0.5"
                value={acadForm.credits}
                onChange={(e) => setAcadForm({ ...acadForm, credits: Number(e.target.value) })}
                className={inputClass}
              />
              {acadErrors.credits && <p className="text-xs text-rose-500 mt-1">{acadErrors.credits}</p>}
            </div>
            <div>
              <label className={labelClass}>Marks Obtained *</label>
              <input
                type="number"
                step="0.5"
                value={acadForm.marksObtained}
                onChange={(e) => setAcadForm({ ...acadForm, marksObtained: Number(e.target.value) })}
                className={inputClass}
              />
              {acadErrors.marksObtained && <p className="text-xs text-rose-500 mt-1">{acadErrors.marksObtained}</p>}
            </div>
            <div>
              <label className={labelClass}>Max Marks *</label>
              <input
                type="number"
                step="1"
                value={acadForm.maxMarks}
                onChange={(e) => setAcadForm({ ...acadForm, maxMarks: Number(e.target.value) })}
                className={inputClass}
              />
              {acadErrors.maxMarks && <p className="text-xs text-rose-500 mt-1">{acadErrors.maxMarks}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Letter Grade</label>
              <input
                type="text"
                placeholder="A+, A, B+"
                value={acadForm.grade}
                onChange={(e) => setAcadForm({ ...acadForm, grade: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Grade Points (0 - 10) *</label>
              <input
                type="number"
                step="0.1"
                value={acadForm.gradePoints}
                onChange={(e) => setAcadForm({ ...acadForm, gradePoints: Number(e.target.value) })}
                className={inputClass}
              />
              {acadErrors.gradePoints && <p className="text-xs text-rose-500 mt-1">{acadErrors.gradePoints}</p>}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <Button type="button" variant="outline" onClick={() => setAcadModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editingAcad ? 'Save Changes' : 'Add Record'}</Button>
          </div>
        </form>
      </Modal>

      {/* Skill Assessment Modal */}
      <Modal
        isOpen={skillModalOpen}
        onClose={() => setSkillModalOpen(false)}
        title={editingSkill ? 'Edit Skill Entry' : 'Log Skill Assessment'}
        subtitle="Clearly distinguish self-reported skills from verified assessment results"
      >
        <form onSubmit={handleSaveSkill} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Skill Name *</label>
              <input
                type="text"
                placeholder="e.g. React, Python, Public Speaking"
                value={skillForm.skillName}
                onChange={(e) => setSkillForm({ ...skillForm, skillName: e.target.value })}
                className={inputClass}
              />
              {skillErrors.skillName && <p className="text-xs text-rose-500 mt-1">{skillErrors.skillName}</p>}
            </div>
            <div>
              <label className={labelClass}>Skill Dimension *</label>
              <select
                value={skillForm.category}
                onChange={(e) => setSkillForm({ ...skillForm, category: e.target.value as SkillCategory })}
                className={inputClass}
              >
                {SKILL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Proficiency (0 - 100%) *</label>
              <input
                type="number"
                min={0}
                max={100}
                value={skillForm.proficiency}
                onChange={(e) => setSkillForm({ ...skillForm, proficiency: Number(e.target.value) })}
                className={inputClass}
              />
              {skillErrors.proficiency && <p className="text-xs text-rose-500 mt-1">{skillErrors.proficiency}</p>}
            </div>
            <div>
              <label className={labelClass}>Target Level (0 - 100%) *</label>
              <input
                type="number"
                min={0}
                max={100}
                value={skillForm.targetLevel}
                onChange={(e) => setSkillForm({ ...skillForm, targetLevel: Number(e.target.value) })}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Evidence Type *</label>
              <select
                value={skillForm.source}
                onChange={(e) => {
                  const src = e.target.value as SkillSource;
                  setSkillForm({
                    ...skillForm,
                    source: src,
                    sourceLabel:
                      src === 'verified-assessment'
                        ? 'External Verified Test / Coursework'
                        : 'Student Self-Assessment',
                  });
                }}
                className={inputClass}
              >
                <option value="self-reported">Self-Reported Skill</option>
                <option value="verified-assessment">Verified Assessment Result</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Assessment Date *</label>
              <input
                type="date"
                value={skillForm.assessmentDate}
                onChange={(e) => setSkillForm({ ...skillForm, assessmentDate: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Source / Verifier Name *</label>
            <input
              type="text"
              placeholder="e.g. Student Self-Assessment, University Lab Exam, AWS Exam"
              value={skillForm.sourceLabel}
              onChange={(e) => setSkillForm({ ...skillForm, sourceLabel: e.target.value })}
              className={inputClass}
            />
            {skillErrors.sourceLabel && <p className="text-xs text-rose-500 mt-1">{skillErrors.sourceLabel}</p>}
          </div>

          <div>
            <label className={labelClass}>Supporting Evidence / Notes</label>
            <textarea
              rows={2}
              placeholder="Describe the project, coursework, or test supporting this rating..."
              value={skillForm.evidenceNote}
              onChange={(e) => setSkillForm({ ...skillForm, evidenceNote: e.target.value })}
              className={`${inputClass} resize-none`}
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <Button type="button" variant="outline" onClick={() => setSkillModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editingSkill ? 'Save Changes' : 'Save Skill'}</Button>
          </div>
        </form>
      </Modal>

      {/* Diagnostic Quiz Modal */}
      <Modal
        isOpen={Boolean(activeQuiz)}
        onClose={() => setActiveQuizId(null)}
        title={activeQuiz?.title || 'Diagnostic Assessment'}
        subtitle="Results are saved as a Verified SkillTrack Diagnostic Quiz record with today's date"
        maxWidth="xl"
      >
        {activeQuiz && (
          <div className="space-y-5">
            {activeQuiz.questions.map((q, idx) => (
              <div
                key={q.id}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2.5"
              >
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {idx + 1}. {q.question}
                </p>
                <div className="space-y-1.5">
                  {q.options.map((opt, oIdx) => (
                    <label
                      key={oIdx}
                      className={cn(
                        'flex items-center gap-2.5 p-2.5 rounded-lg border text-xs cursor-pointer transition-colors',
                        quizAnswers[q.id] === oIdx
                          ? 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-500 text-indigo-800 dark:text-indigo-200 font-semibold'
                          : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      )}
                    >
                      <input
                        type="radio"
                        name={q.id}
                        checked={quizAnswers[q.id] === oIdx}
                        onChange={() => setQuizAnswers({ ...quizAnswers, [q.id]: oIdx })}
                        disabled={Boolean(quizResult)}
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}

            {quizResult && (
              <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-sm text-emerald-800 dark:text-emerald-200">
                <p className="font-bold">
                  Diagnostic Completed: {quizResult.score}/{quizResult.total} ({quizResult.pct}%)
                </p>
                <p className="text-xs mt-1">
                  Saved to your Skill Assessments under <strong>{activeQuiz.skillName}</strong> (Verified Assessment).
                </p>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <Button variant="outline" onClick={() => setActiveQuizId(null)}>
                Close
              </Button>
              {!quizResult && (
                <Button
                  onClick={handleSubmitQuiz}
                  disabled={Object.keys(quizAnswers).length < activeQuiz.questions.length}
                >
                  Submit & Record Score
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
