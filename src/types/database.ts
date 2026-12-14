export type UserRole = 'student' | 'admin';

export type OpportunityCategory =
  | 'Hackathon'
  | 'Internship'
  | 'Scholarship'
  | 'Certification'
  | 'Open Source'
  | 'Online Course'
  | 'Competition'
  | 'Student Program';

export type ApplicationStatus =
  | 'Interested'
  | 'Planning to Apply'
  | 'Planning'
  | 'Applied'
  | 'Under Review'
  | 'Shortlisted'
  | 'Interview'
  | 'Selected'
  | 'Rejected'
  | 'Withdrawn';

export type OpportunityPriority = 'Low' | 'Medium' | 'High';

export type WorkMode = 'Remote' | 'On-site' | 'Hybrid';

export interface Opportunity {
  $id: string;
  $createdAt: string;
  $updatedAt?: string;
  $permissions?: string[];
  userId: string;
  title: string;
  organization: string;
  category: OpportunityCategory;
  description: string;
  applicationUrl: string;
  deadline: string; // ISO Date YYYY-MM-DD or Rolling
  status: ApplicationStatus;
  priority: OpportunityPriority;
  notes?: string;
  isSaved: boolean;
}

export type OpportunityInput = Omit<Opportunity, '$id' | '$createdAt' | '$updatedAt' | '$permissions'>;

export interface ApplicationHistoryEntry {
  id: string;
  date: string;
  status: ApplicationStatus;
  note: string;
}

export interface ApplicationMeta {
  opportunityId: string;
  appliedDate?: string;
  positionName?: string;
  companyName?: string;
  followUpDate?: string;
  location?: string;
  workMode?: WorkMode;
  eligibility?: string;
  lastVerifiedDate?: string;
  catalogId?: string;
  history: ApplicationHistoryEntry[];
}

export interface CatalogOpportunity {
  $id: string;
  title: string;
  organization: string;
  category: OpportunityCategory;
  description: string;
  applicationUrl: string;
  deadline: string; // YYYY-MM-DD or 'Rolling'
  lastVerifiedDate: string; // YYYY-MM-DD
  location: string;
  workMode: WorkMode;
  eligibility: string;
  recommendedSkills: string[];
  careerPaths: string[];
  isActive: boolean;
}

export interface OpportunityFilters {
  search: string;
  category: OpportunityCategory | 'All';
  status: ApplicationStatus | 'All';
  priority: OpportunityPriority | 'All';
  sortBy: 'deadline' | 'createdAt' | 'title' | 'priority';
  sortOrder: 'asc' | 'desc';
}

export interface UserProfile {
  $id: string;
  name: string;
  email: string;
  emailVerification?: boolean;
  role: UserRole;
}

export interface StudentProject {
  id: string;
  title: string;
  description: string;
  techStack: string[];
  url?: string;
  completedDate?: string;
}

export interface StudentCertification {
  id: string;
  title: string;
  issuer: string;
  issueDate: string;
  credentialUrl?: string;
}

export type GradingScale = '10-point' | '4-point' | 'percentage';

export interface StudentProfileData {
  $id?: string;
  userId: string;
  name: string;
  email: string;
  college: string;
  course: string;
  semester: string;
  graduationYear: string;
  gradingScale: GradingScale;
  bio: string;
  careerInterests: string[];
  preferredCareerPaths: string[];
  projects: StudentProject[];
  certifications: StudentCertification[];
  updatedAt: string;
}

export interface AcademicRecord {
  $id: string;
  userId: string;
  semester: string;
  subjectCode: string;
  subjectName: string;
  credits: number;
  marksObtained: number;
  maxMarks: number;
  grade: string;
  gradePoints: number; // on 10-point or 4-point scale matching user preference or normalized
  recordedAt: string;
}

export type AcademicRecordInput = Omit<AcademicRecord, '$id' | 'userId' | 'recordedAt'>;

export type SkillCategory =
  | 'Technical'
  | 'Programming'
  | 'Problem Solving'
  | 'Communication'
  | 'Project Experience';

export type SkillSource = 'self-reported' | 'verified-assessment';

export interface SkillAssessment {
  $id: string;
  userId: string;
  skillName: string;
  category: SkillCategory;
  proficiency: number; // 0-100
  targetLevel: number; // 0-100
  source: SkillSource;
  sourceLabel: string; // e.g., "Self-Assessment", "SkillTrack Diagnostic Quiz"
  assessmentDate: string; // YYYY-MM-DD
  evidenceNote?: string;
}

export type SkillAssessmentInput = Omit<SkillAssessment, '$id' | 'userId'>;

export type LearningResourceCategory =
  | 'Programming Tutorials'
  | 'Web Development'
  | 'Interview Preparation'
  | 'Resume Guidance'
  | 'Career Guidance'
  | 'Technical Learning Paths'
  | 'Project Ideas';

export interface LearningResource {
  $id: string;
  title: string;
  category: LearningResourceCategory;
  description: string;
  content: string;
  url: string;
  sourceLabel: string;
  licenseNote: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedMinutes: number;
  tags: string[];
}

export interface LearningProgress {
  resourceId: string;
  isBookmarked: boolean;
  status: 'not-started' | 'in-progress' | 'completed';
  updatedAt: string;
}

export type NotificationType = 'deadline' | 'followup' | 'learning' | 'profile' | 'system';

export interface NotificationItem {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  createdAt: string;
  isRead: boolean;
  actionUrl?: string;
}

export interface NotificationPreferences {
  deadlineReminders: boolean;
  deadlineLeadDays: 3 | 7 | 14;
  followUpReminders: boolean;
  learningReminders: boolean;
  profileUpdates: boolean;
}

export interface OpportunityReport {
  $id: string;
  opportunityId: string;
  opportunityTitle: string;
  reportedByUserId: string;
  reportedByEmail: string;
  reason: string;
  details: string;
  status: 'pending' | 'resolved' | 'dismissed';
  createdAt: string;
  adminNote?: string;
}

export interface ContactInquiry {
  $id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface AppwriteConfigStatus {
  isConfigured: boolean;
  endpoint: string;
  projectId: string;
  databaseId: string;
  tableId: string;
  hasErrors?: boolean;
  errorMessage?: string;
}
