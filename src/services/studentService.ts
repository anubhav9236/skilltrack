import { ID, Permission, Query, Role } from 'appwrite';
import {
  APPWRITE_DATABASE_ID,
  databases,
  isAppwriteConfigured,
} from '../lib/appwrite';
import {
  AcademicRecord,
  ApplicationMeta,
  CatalogOpportunity,
  ContactInquiry,
  LearningProgress,
  LearningResource,
  NotificationPreferences,
  OpportunityReport,
  SkillAssessment,
  StudentProfileData,
} from '../types/database';

/**
 * Collection IDs for extended SkillTrack modules in Appwrite TablesDB.
 * When any collection has not yet been created in Appwrite (404) or in Demo Mode,
 * operations cleanly persist to user-scoped localStorage keys without breaking existing workflows.
 */
export const COLLECTIONS = {
  STUDENT_PROFILES: 'student_profiles',
  ACADEMIC_RECORDS: 'academic_records',
  SKILL_ASSESSMENTS: 'skill_assessments',
  CATALOG_OPPORTUNITIES: 'catalog_opportunities',
  LEARNING_RESOURCES: 'learning_resources',
  OPPORTUNITY_REPORTS: 'opportunity_reports',
} as const;

const uniqueLocalId = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const lsKey = (prefix: string, userId: string) => `skilltrack_${prefix}_${userId}`;

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors cleanly
  }
}

function userPermissions(userId: string): string[] {
  return [
    Permission.read(Role.user(userId)),
    Permission.update(Role.user(userId)),
    Permission.delete(Role.user(userId)),
  ];
}

export const studentService = {
  // ---------------- Student Profile ----------------
  async getStudentProfile(userId: string, fallback: StudentProfileData): Promise<StudentProfileData> {
    const localFallback = readLocal<StudentProfileData>(lsKey('profile', userId), fallback);
    if (!isAppwriteConfigured() || userId.startsWith('demo-')) {
      return localFallback;
    }

    try {
      const res = await databases.listDocuments(APPWRITE_DATABASE_ID, COLLECTIONS.STUDENT_PROFILES, [
        Query.equal('userId', userId),
        Query.limit(1),
      ]);
      if (res.documents.length === 0) return localFallback;
      const doc: any = res.documents[0];
      const rawProj = doc.projectsJson ? JSON.parse(doc.projectsJson) : [];
      const projects = Array.isArray(rawProj) ? rawProj : (rawProj?.projects || []);
      const certifications = doc.certificationsJson
        ? JSON.parse(doc.certificationsJson)
        : Array.isArray(rawProj)
        ? []
        : (rawProj?.certifications || []);

      const parsed: StudentProfileData = {
        $id: doc.$id,
        userId: doc.userId,
        name: doc.name || fallback.name,
        email: doc.email || fallback.email,
        college: doc.college || '',
        course: doc.course || '',
        semester: doc.semester || '',
        graduationYear: doc.graduationYear || '',
        gradingScale: doc.gradingScale || '10-point',
        bio: doc.bio || '',
        careerInterests: doc.careerInterestsJson ? JSON.parse(doc.careerInterestsJson) : [],
        preferredCareerPaths: doc.preferredCareerPathsJson ? JSON.parse(doc.preferredCareerPathsJson) : [],
        projects,
        certifications,
        updatedAt: doc.$updatedAt || doc.updatedAt || new Date().toISOString(),
      };
      writeLocal(lsKey('profile', userId), parsed);
      return parsed;
    } catch {
      return localFallback;
    }
  },

  async saveStudentProfile(userId: string, profile: StudentProfileData): Promise<StudentProfileData> {
    const updated: StudentProfileData = { ...profile, userId, updatedAt: new Date().toISOString() };
    writeLocal(lsKey('profile', userId), updated);

    if (!isAppwriteConfigured() || userId.startsWith('demo-')) {
      return updated;
    }

    const payload = {
      userId,
      name: updated.name,
      email: updated.email,
      college: updated.college,
      course: updated.course,
      semester: updated.semester,
      graduationYear: updated.graduationYear,
      gradingScale: updated.gradingScale,
      bio: updated.bio,
      careerInterestsJson: JSON.stringify(updated.careerInterests),
      preferredCareerPathsJson: JSON.stringify(updated.preferredCareerPaths),
      projectsJson: JSON.stringify({
        projects: updated.projects,
        certifications: updated.certifications,
      }),
      updatedAt: updated.updatedAt,
    };

    try {
      if (updated.$id) {
        const doc: any = await databases.updateDocument(
          APPWRITE_DATABASE_ID,
          COLLECTIONS.STUDENT_PROFILES,
          updated.$id,
          payload
        );
        return { ...updated, $id: doc.$id };
      }
      const existing = await databases.listDocuments(APPWRITE_DATABASE_ID, COLLECTIONS.STUDENT_PROFILES, [
        Query.equal('userId', userId),
        Query.limit(1),
      ]);
      if (existing.documents.length > 0) {
        const doc: any = await databases.updateDocument(
          APPWRITE_DATABASE_ID,
          COLLECTIONS.STUDENT_PROFILES,
          existing.documents[0].$id,
          payload
        );
        return { ...updated, $id: doc.$id };
      }
      const doc: any = await databases.createDocument(
        APPWRITE_DATABASE_ID,
        COLLECTIONS.STUDENT_PROFILES,
        ID.unique(),
        payload,
        userPermissions(userId)
      );
      const saved = { ...updated, $id: doc.$id };
      writeLocal(lsKey('profile', userId), saved);
      return saved;
    } catch {
      return updated;
    }
  },

  // ---------------- Academic Records ----------------
  async listAcademicRecords(userId: string, demoSeed: AcademicRecord[] = []): Promise<AcademicRecord[]> {
    const local = readLocal<AcademicRecord[]>(
      lsKey('academics', userId),
      userId.startsWith('demo-') ? demoSeed : []
    );
    if (!isAppwriteConfigured() || userId.startsWith('demo-')) {
      return local;
    }

    try {
      const res = await databases.listDocuments(APPWRITE_DATABASE_ID, COLLECTIONS.ACADEMIC_RECORDS, [
        Query.equal('userId', userId),
        Query.limit(100),
      ]);
      const mapped: AcademicRecord[] = res.documents.map((doc: any) => ({
        $id: doc.$id,
        userId: doc.userId,
        semester: doc.semester,
        subjectCode: doc.subjectCode || '',
        subjectName: doc.subjectName,
        credits: Number(doc.credits),
        marksObtained: Number(doc.marksObtained),
        maxMarks: Number(doc.maxMarks),
        grade: doc.grade,
        gradePoints: Number(doc.gradePoints),
        recordedAt: doc.recordedAt || doc.$createdAt,
      }));
      writeLocal(lsKey('academics', userId), mapped);
      return mapped;
    } catch {
      return local;
    }
  },

  async addAcademicRecord(
    userId: string,
    record: Omit<AcademicRecord, '$id' | 'userId' | 'recordedAt'>
  ): Promise<AcademicRecord> {
    const newRecord: AcademicRecord = {
      ...record,
      $id: uniqueLocalId('acad'),
      userId,
      recordedAt: new Date().toISOString(),
    };

    if (!isAppwriteConfigured() || userId.startsWith('demo-')) {
      const existing = readLocal<AcademicRecord[]>(lsKey('academics', userId), []);
      const next = [newRecord, ...existing];
      writeLocal(lsKey('academics', userId), next);
      return newRecord;
    }

    try {
      const doc: any = await databases.createDocument(
        APPWRITE_DATABASE_ID,
        COLLECTIONS.ACADEMIC_RECORDS,
        ID.unique(),
        {
          userId,
          semester: record.semester,
          subjectCode: record.subjectCode,
          subjectName: record.subjectName,
          credits: record.credits,
          marksObtained: record.marksObtained,
          maxMarks: record.maxMarks,
          grade: record.grade,
          gradePoints: record.gradePoints,
          recordedAt: newRecord.recordedAt,
        },
        userPermissions(userId)
      );
      const created = { ...newRecord, $id: doc.$id };
      const existing = readLocal<AcademicRecord[]>(lsKey('academics', userId), []);
      writeLocal(lsKey('academics', userId), [created, ...existing]);
      return created;
    } catch {
      const existing = readLocal<AcademicRecord[]>(lsKey('academics', userId), []);
      writeLocal(lsKey('academics', userId), [newRecord, ...existing]);
      return newRecord;
    }
  },

  async updateAcademicRecord(userId: string, id: string, updates: Partial<AcademicRecord>): Promise<void> {
    const existing = readLocal<AcademicRecord[]>(lsKey('academics', userId), []);
    const next = existing.map((r) => (r.$id === id ? { ...r, ...updates } : r));
    writeLocal(lsKey('academics', userId), next);

    if (!isAppwriteConfigured() || userId.startsWith('demo-')) return;
    try {
      const { $id: _id, userId: _uid, recordedAt: _rec, ...payload } = updates as any;
      await databases.updateDocument(APPWRITE_DATABASE_ID, COLLECTIONS.ACADEMIC_RECORDS, id, payload);
    } catch {
      // local state already updated cleanly
    }
  },

  async deleteAcademicRecord(userId: string, id: string): Promise<void> {
    const existing = readLocal<AcademicRecord[]>(lsKey('academics', userId), []);
    writeLocal(
      lsKey('academics', userId),
      existing.filter((r) => r.$id !== id)
    );
    if (!isAppwriteConfigured() || userId.startsWith('demo-')) return;
    try {
      await databases.deleteDocument(APPWRITE_DATABASE_ID, COLLECTIONS.ACADEMIC_RECORDS, id);
    } catch {
      // ignore if stored locally only
    }
  },

  // ---------------- Skill Assessments ----------------
  async listSkillAssessments(userId: string, demoSeed: SkillAssessment[] = []): Promise<SkillAssessment[]> {
    const local = readLocal<SkillAssessment[]>(
      lsKey('skills', userId),
      userId.startsWith('demo-') ? demoSeed : []
    );
    if (!isAppwriteConfigured() || userId.startsWith('demo-')) return local;

    try {
      const res = await databases.listDocuments(APPWRITE_DATABASE_ID, COLLECTIONS.SKILL_ASSESSMENTS, [
        Query.equal('userId', userId),
        Query.limit(100),
      ]);
      const mapped: SkillAssessment[] = res.documents.map((doc: any) => ({
        $id: doc.$id,
        userId: doc.userId,
        skillName: doc.skillName,
        category: doc.category,
        proficiency: Number(doc.proficiency),
        targetLevel: Number(doc.targetLevel),
        source: doc.source,
        sourceLabel: doc.sourceLabel,
        assessmentDate: doc.assessmentDate,
        evidenceNote: doc.evidenceNote || '',
      }));
      writeLocal(lsKey('skills', userId), mapped);
      return mapped;
    } catch {
      return local;
    }
  },

  async addSkillAssessment(
    userId: string,
    input: Omit<SkillAssessment, '$id' | 'userId'>
  ): Promise<SkillAssessment> {
    const newSkill: SkillAssessment = {
      ...input,
      $id: uniqueLocalId('skill'),
      userId,
    };

    if (!isAppwriteConfigured() || userId.startsWith('demo-')) {
      const existing = readLocal<SkillAssessment[]>(lsKey('skills', userId), []);
      writeLocal(lsKey('skills', userId), [newSkill, ...existing]);
      return newSkill;
    }

    try {
      const doc: any = await databases.createDocument(
        APPWRITE_DATABASE_ID,
        COLLECTIONS.SKILL_ASSESSMENTS,
        ID.unique(),
        { userId, ...input },
        userPermissions(userId)
      );
      const created = { ...newSkill, $id: doc.$id };
      const existing = readLocal<SkillAssessment[]>(lsKey('skills', userId), []);
      writeLocal(lsKey('skills', userId), [created, ...existing]);
      return created;
    } catch {
      const existing = readLocal<SkillAssessment[]>(lsKey('skills', userId), []);
      writeLocal(lsKey('skills', userId), [newSkill, ...existing]);
      return newSkill;
    }
  },

  async updateSkillAssessment(userId: string, id: string, updates: Partial<SkillAssessment>): Promise<void> {
    const existing = readLocal<SkillAssessment[]>(lsKey('skills', userId), []);
    writeLocal(
      lsKey('skills', userId),
      existing.map((s) => (s.$id === id ? { ...s, ...updates } : s))
    );
    if (!isAppwriteConfigured() || userId.startsWith('demo-')) return;
    try {
      const { $id: _id, userId: _uid, ...payload } = updates as any;
      await databases.updateDocument(APPWRITE_DATABASE_ID, COLLECTIONS.SKILL_ASSESSMENTS, id, payload);
    } catch {
      // local fallback updated
    }
  },

  async deleteSkillAssessment(userId: string, id: string): Promise<void> {
    const existing = readLocal<SkillAssessment[]>(lsKey('skills', userId), []);
    writeLocal(
      lsKey('skills', userId),
      existing.filter((s) => s.$id !== id)
    );
    if (!isAppwriteConfigured() || userId.startsWith('demo-')) return;
    try {
      await databases.deleteDocument(APPWRITE_DATABASE_ID, COLLECTIONS.SKILL_ASSESSMENTS, id);
    } catch {
      // ignore if local only
    }
  },

  // ---------------- Application Extended Metadata ----------------
  getApplicationMetaMap(userId: string): Record<string, ApplicationMeta> {
    return readLocal<Record<string, ApplicationMeta>>(lsKey('app_meta', userId), {});
  },

  saveApplicationMetaMap(userId: string, map: Record<string, ApplicationMeta>): void {
    writeLocal(lsKey('app_meta', userId), map);
  },

  // ---------------- Learning Progress & Bookmarks ----------------
  getLearningProgressMap(userId: string): Record<string, LearningProgress> {
    return readLocal<Record<string, LearningProgress>>(lsKey('learning', userId), {});
  },

  saveLearningProgressMap(userId: string, map: Record<string, LearningProgress>): void {
    writeLocal(lsKey('learning', userId), map);
  },

  // ---------------- Notification Preferences & Read State ----------------
  getNotificationPrefs(userId: string): NotificationPreferences {
    return readLocal<NotificationPreferences>(lsKey('notif_prefs', userId), {
      deadlineReminders: true,
      deadlineLeadDays: 7,
      followUpReminders: true,
      learningReminders: true,
      profileUpdates: true,
    });
  },

  saveNotificationPrefs(userId: string, prefs: NotificationPreferences): void {
    writeLocal(lsKey('notif_prefs', userId), prefs);
  },

  getReadNotificationIds(userId: string): string[] {
    return readLocal<string[]>(lsKey('notif_read', userId), []);
  },

  saveReadNotificationIds(userId: string, ids: string[]): void {
    writeLocal(lsKey('notif_read', userId), ids);
  },

  // ---------------- Shared Catalog / Admin Collections ----------------
  getCatalogOpportunities(seed: CatalogOpportunity[]): CatalogOpportunity[] {
    return readLocal<CatalogOpportunity[]>('skilltrack_catalog_opportunities', seed);
  },

  saveCatalogOpportunities(items: CatalogOpportunity[]): void {
    writeLocal('skilltrack_catalog_opportunities', items);
  },

  getLearningResources(seed: LearningResource[]): LearningResource[] {
    return readLocal<LearningResource[]>('skilltrack_learning_resources', seed);
  },

  saveLearningResources(items: LearningResource[]): void {
    writeLocal('skilltrack_learning_resources', items);
  },

  getOpportunityReports(): OpportunityReport[] {
    return readLocal<OpportunityReport[]>('skilltrack_opportunity_reports', []);
  },

  saveOpportunityReports(reports: OpportunityReport[]): void {
    writeLocal('skilltrack_opportunity_reports', reports);
  },

  getManagedCategories(defaultCats: string[]): string[] {
    return readLocal<string[]>('skilltrack_categories', defaultCats);
  },

  saveManagedCategories(cats: string[]): void {
    writeLocal('skilltrack_categories', cats);
  },

  saveContactInquiry(inquiry: ContactInquiry): void {
    const existing = readLocal<ContactInquiry[]>('skilltrack_contact_inquiries', []);
    writeLocal('skilltrack_contact_inquiries', [inquiry, ...existing]);
  },
};
