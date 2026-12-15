import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

async function run() {
  const { build } = await import('esbuild');
  const tmpOut = path.resolve(process.cwd(), 'dist', '.test-core.bundle.mjs');
  const entry = path.resolve(process.cwd(), 'scripts', '.test-core-entry.mjs');

  fs.mkdirSync(path.dirname(tmpOut), { recursive: true });
  fs.writeFileSync(
    entry,
    `
import assert from 'node:assert/strict';
import { computeAcademicSummary, getDeadlineStatus } from '../src/lib/utils.ts';
import {
  validateAcademicRecord,
  validateSkillAssessment,
  isValidHttpUrl,
  safeHref,
  isValidEmail,
} from '../src/lib/validation.ts';
import {
  VERIFIED_OPPORTUNITIES_CATALOG,
  LEARNING_RESOURCES_CATALOG,
} from '../src/services/catalogData.ts';

// 1. Academic summary
const empty = computeAcademicSummary([], '10-point');
assert.equal(empty.cgpa, null);
assert.equal(empty.overallPercentage, null);

const records = [
  {
    $id: '1', userId: 'u1', semester: 'Semester 1', subjectCode: 'CS101',
    subjectName: 'Algorithms', credits: 4, marksObtained: 90, maxMarks: 100,
    grade: 'A+', gradePoints: 10, recordedAt: '2026-01-01T00:00:00Z',
  },
  {
    $id: '2', userId: 'u1', semester: 'Semester 2', subjectCode: 'MA102',
    subjectName: 'Discrete Math', credits: 2, marksObtained: 60, maxMarks: 100,
    grade: 'B', gradePoints: 7, recordedAt: '2026-06-01T00:00:00Z',
  },
];
const sum10 = computeAcademicSummary(records, '10-point');
assert.equal(sum10.cgpa, 9);
assert.equal(sum10.overallPercentage, 75);
assert.equal(sum10.improvementSubjects.length, 1);
assert.equal(computeAcademicSummary(records, '4-point').cgpa, 3.6);

// 2. Deadlines
assert.equal(getDeadlineStatus('Rolling').isRolling, true);
assert.equal(getDeadlineStatus(new Date(Date.now() - 2 * 86400000).toISOString().split('T')[0]).isExpired, true);
assert.equal(getDeadlineStatus(new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0]).isUrgent, true);

// 3. Validation & XSS URL sanitization
assert.equal(safeHref('https://example.com/path'), 'https://example.com/path');
assert.equal(safeHref('http://localhost:5173'), 'http://localhost:5173/');
assert.equal(safeHref('javascript:alert(1)'), undefined);
assert.equal(safeHref('data:text/html,<script>alert(1)</script>'), undefined);
assert.equal(safeHref('vbscript:msgbox(1)'), undefined);
assert.equal(isValidHttpUrl('javascript:alert(1)'), false);
assert.equal(isValidHttpUrl('https://skilltrack-seven-blush.vercel.app'), true);
assert.equal(isValidEmail('student@university.edu'), true);
assert.equal(isValidEmail('bad-email'), false);

assert.equal(
  validateAcademicRecord({
    semester: 'Sem 1', subjectName: 'OS', credits: 4,
    marksObtained: 85, maxMarks: 100, gradePoints: 9,
  }).valid,
  true
);
assert.equal(
  validateAcademicRecord({
    semester: '', subjectName: 'OS', credits: 0,
    marksObtained: 120, maxMarks: 100, gradePoints: 12,
  }).valid,
  false
);
assert.equal(
  validateSkillAssessment({
    skillName: 'TypeScript', proficiency: 80, targetLevel: 90,
    assessmentDate: '2026-12-01', sourceLabel: 'SkillTrack Diagnostic Quiz',
  }).valid,
  true
);

// 4. Verified Catalog & Resources integrity
for (const opp of VERIFIED_OPPORTUNITIES_CATALOG) {
  assert.ok(safeHref(opp.applicationUrl), 'Unsafe catalog URL: ' + opp.title);
  assert.ok(opp.lastVerifiedDate.length === 10);
  assert.ok(opp.eligibility.length > 5);
}
for (const res of LEARNING_RESOURCES_CATALOG) {
  assert.ok(safeHref(res.url), 'Unsafe resource URL: ' + res.title);
  assert.ok(res.licenseNote.length > 5);
}

console.log('CORE_TESTS_PASSED:', {
  catalogCount: VERIFIED_OPPORTUNITIES_CATALOG.length,
  resourceCount: LEARNING_RESOURCES_CATALOG.length,
});
`,
    'utf8'
  );

  try {
    await build({
      entryPoints: [entry],
      bundle: true,
      platform: 'node',
      format: 'esm',
      outfile: tmpOut,
    });
    await import(pathToFileURL(tmpOut).href);
  } finally {
    fs.rmSync(entry, { force: true });
    fs.rmSync(tmpOut, { force: true });
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
