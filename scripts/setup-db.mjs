import fs from 'fs';
import path from 'path';

/**
 * SkillTrack Appwrite TablesDB Non-Destructive Setup & Migration Script
 * - Preserves existing skilltrack_db and opportunities collection/documents
 * - Creates extended collections if missing:
 *   student_profiles, academic_records, skill_assessments
 *
 * Usage:
 *   node scripts/setup-db.mjs <PROJECT_ID> <API_KEY> [ENDPOINT]
 */

const envPath = path.resolve(process.cwd(), '.env');
let envConfig = {};

if (fs.existsSync(envPath)) {
  const content = fs.readFileSync(envPath, 'utf8');
  content.split('\n').forEach((line) => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const idx = trimmed.indexOf('=');
      if (idx !== -1) {
        const key = trimmed.slice(0, idx).trim();
        const value = trimmed.slice(idx + 1).trim();
        envConfig[key] = value;
      }
    }
  });
}

const PROJECT_ID =
  process.argv[2] || envConfig.VITE_APPWRITE_PROJECT_ID || process.env.VITE_APPWRITE_PROJECT_ID;
const API_KEY = process.argv[3] || envConfig.APPWRITE_API_KEY || process.env.APPWRITE_API_KEY;
const ENDPOINT = (
  process.argv[4] ||
  envConfig.VITE_APPWRITE_ENDPOINT ||
  'https://nyc.cloud.appwrite.io/v1'
).replace(/\/$/, '');
const DATABASE_ID = envConfig.VITE_APPWRITE_DATABASE_ID || 'skilltrack_db';
const TABLE_ID = envConfig.VITE_APPWRITE_TABLE_ID || 'opportunities';

if (!PROJECT_ID || !API_KEY) {
  console.error('\n❌ Missing required arguments!');
  console.log('Usage: node scripts/setup-db.mjs <PROJECT_ID> <API_KEY> [ENDPOINT]');
  console.log('Or set VITE_APPWRITE_PROJECT_ID and APPWRITE_API_KEY in your environment.\n');
  process.exit(1);
}

const headers = {
  'Content-Type': 'application/json',
  'X-Appwrite-Project': PROJECT_ID,
  'X-Appwrite-Key': API_KEY,
};

async function appwriteRequest(reqPath, method = 'GET', body = null) {
  const res = await fetch(`${ENDPOINT}${reqPath}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : null,
  });
  const data = await res.json();
  return { status: res.status, ok: res.ok, data };
}

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function ensureCollection(collectionId, name, attributes) {
  console.log(`\n📄 Checking Collection '${collectionId}'...`);
  const checkCol = await appwriteRequest(`/databases/${DATABASE_ID}/collections/${collectionId}`);
  if (checkCol.ok) {
    console.log(`   Collection '${collectionId}' already exists (preserving data).`);
  } else {
    console.log(`   Creating Collection '${collectionId}' with Document Security...`);
    const createCol = await appwriteRequest(`/databases/${DATABASE_ID}/collections`, 'POST', {
      collectionId,
      name,
      permissions: ['create("users")'],
      documentSecurity: true,
    });
    if (!createCol.ok && createCol.status !== 409) {
      console.error(`   ❌ Failed to create '${collectionId}':`, createCol.data?.message);
      return;
    }
  }

  for (const attr of attributes) {
    const attrPath = `/databases/${DATABASE_ID}/collections/${collectionId}/attributes/${attr.type}`;
    const payload = {
      key: attr.key,
      required: attr.required,
      ...(attr.size ? { size: attr.size } : {}),
      ...(!attr.required && attr.default !== undefined ? { default: attr.default } : {}),
    };

    const res = await appwriteRequest(attrPath, 'POST', payload);
    if (res.ok) {
      console.log(`   + Attribute: ${attr.key} (${attr.type})`);
    } else if (res.status === 409) {
      console.log(`   = Attribute exists: ${attr.key}`);
    } else {
      console.warn(`   ⚠️ Warning on '${attr.key}':`, res.data?.message || res.status);
    }
    await sleep(220);
  }
}

async function run() {
  console.log('\n🚀 Running Non-Destructive Appwrite TablesDB Setup for SkillTrack...');
  console.log(`📡 Endpoint:    ${ENDPOINT}`);
  console.log(`🆔 Project ID:  ${PROJECT_ID}`);
  console.log(`📁 Database ID: ${DATABASE_ID}`);

  const checkDb = await appwriteRequest(`/databases/${DATABASE_ID}`);
  if (!checkDb.ok) {
    const createDb = await appwriteRequest('/databases', 'POST', {
      databaseId: DATABASE_ID,
      name: 'SkillTrack Database',
    });
    if (!createDb.ok && createDb.status !== 409) {
      console.error(`❌ Failed to create database:`, createDb.data?.message);
      process.exit(1);
    }
    console.log(`✅ Created Database '${DATABASE_ID}'`);
  } else {
    console.log(`✅ Database '${DATABASE_ID}' exists`);
  }

  // 1. Existing Opportunities Table
  await ensureCollection(TABLE_ID, 'Opportunities', [
    { type: 'string', key: 'userId', size: 255, required: true },
    { type: 'string', key: 'title', size: 255, required: true },
    { type: 'string', key: 'organization', size: 255, required: true },
    { type: 'string', key: 'category', size: 50, required: true },
    { type: 'string', key: 'description', size: 5000, required: false },
    { type: 'string', key: 'applicationUrl', size: 2048, required: false },
    { type: 'string', key: 'deadline', size: 50, required: true },
    { type: 'string', key: 'status', size: 50, required: true },
    { type: 'string', key: 'priority', size: 50, required: true },
    { type: 'string', key: 'notes', size: 5000, required: false },
    { type: 'boolean', key: 'isSaved', required: false, default: false },
  ]);

  // 2. Student Profiles
  await ensureCollection('student_profiles', 'Student Profiles', [
    { type: 'string', key: 'userId', size: 255, required: true },
    { type: 'string', key: 'name', size: 255, required: true },
    { type: 'string', key: 'email', size: 255, required: true },
    { type: 'string', key: 'college', size: 255, required: false },
    { type: 'string', key: 'course', size: 255, required: false },
    { type: 'string', key: 'semester', size: 100, required: false },
    { type: 'string', key: 'graduationYear', size: 20, required: false },
    { type: 'string', key: 'gradingScale', size: 30, required: false },
    { type: 'string', key: 'bio', size: 2000, required: false },
    { type: 'string', key: 'careerInterestsJson', size: 2000, required: false },
    { type: 'string', key: 'preferredCareerPathsJson', size: 2000, required: false },
    { type: 'string', key: 'projectsJson', size: 8000, required: false },
    { type: 'string', key: 'certificationsJson', size: 5000, required: false },
    { type: 'string', key: 'updatedAt', size: 50, required: false },
  ]);

  // 3. Academic Records
  await ensureCollection('academic_records', 'Academic Records', [
    { type: 'string', key: 'userId', size: 255, required: true },
    { type: 'string', key: 'semester', size: 100, required: true },
    { type: 'string', key: 'subjectCode', size: 50, required: false },
    { type: 'string', key: 'subjectName', size: 255, required: true },
    { type: 'float', key: 'credits', required: true },
    { type: 'float', key: 'marksObtained', required: true },
    { type: 'float', key: 'maxMarks', required: true },
    { type: 'string', key: 'grade', size: 20, required: true },
    { type: 'float', key: 'gradePoints', required: true },
    { type: 'string', key: 'recordedAt', size: 50, required: false },
  ]);

  // 4. Skill Assessments
  await ensureCollection('skill_assessments', 'Skill Assessments', [
    { type: 'string', key: 'userId', size: 255, required: true },
    { type: 'string', key: 'skillName', size: 255, required: true },
    { type: 'string', key: 'category', size: 80, required: true },
    { type: 'integer', key: 'proficiency', required: true },
    { type: 'integer', key: 'targetLevel', required: true },
    { type: 'string', key: 'source', size: 50, required: true },
    { type: 'string', key: 'sourceLabel', size: 255, required: true },
    { type: 'string', key: 'assessmentDate', size: 50, required: true },
    { type: 'string', key: 'evidenceNote', size: 1000, required: false },
  ]);

  console.log('\n🎉 Non-destructive setup and migration completed successfully!\n');
}

run().catch((err) => {
  console.error('Fatal error during setup:', err);
  process.exit(1);
});
