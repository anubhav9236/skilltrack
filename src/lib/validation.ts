export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function sanitizeText(value: string, maxLength = 2000): string {
  return value.replace(/[<>]/g, '').trim().slice(0, maxLength);
}

export function isValidHttpUrl(url: string): boolean {
  if (!url.trim()) return true;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function safeHref(url?: string | null): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validateAcademicRecord(input: {
  semester: string;
  subjectName: string;
  credits: number;
  marksObtained: number;
  maxMarks: number;
  gradePoints: number;
}): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.semester.trim()) {
    errors.semester = 'Semester is required (e.g. Semester 4)';
  }
  if (!input.subjectName.trim()) {
    errors.subjectName = 'Subject name is required';
  }
  if (!Number.isFinite(input.credits) || input.credits <= 0 || input.credits > 30) {
    errors.credits = 'Credits must be between 0.5 and 30';
  }
  if (!Number.isFinite(input.maxMarks) || input.maxMarks <= 0) {
    errors.maxMarks = 'Maximum marks must be greater than 0';
  }
  if (!Number.isFinite(input.marksObtained) || input.marksObtained < 0 || input.marksObtained > input.maxMarks) {
    errors.marksObtained = `Marks obtained must be between 0 and ${input.maxMarks}`;
  }
  if (!Number.isFinite(input.gradePoints) || input.gradePoints < 0 || input.gradePoints > 10) {
    errors.gradePoints = 'Grade points must be between 0 and 10';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateSkillAssessment(input: {
  skillName: string;
  proficiency: number;
  targetLevel: number;
  assessmentDate: string;
  sourceLabel: string;
}): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.skillName.trim()) {
    errors.skillName = 'Skill name is required';
  }
  if (!Number.isFinite(input.proficiency) || input.proficiency < 0 || input.proficiency > 100) {
    errors.proficiency = 'Proficiency must be between 0 and 100';
  }
  if (!Number.isFinite(input.targetLevel) || input.targetLevel < 0 || input.targetLevel > 100) {
    errors.targetLevel = 'Target level must be between 0 and 100';
  }
  if (!input.assessmentDate) {
    errors.assessmentDate = 'Assessment date is required';
  }
  if (!input.sourceLabel.trim()) {
    errors.sourceLabel = 'Assessment source is required';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
