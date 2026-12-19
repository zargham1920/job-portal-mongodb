// File: 08_test_cases.js  (Member 5 - testing: duplicates, invalid data, missing fields)
// Run AFTER 04 and 05:  mongosh "mongodb://localhost:27017" --file 08_test_cases.js
// Every test is expected to be REJECTED (except T01). The database is left unchanged.
db = db.getSiblingDB("job_portal_db");

const DUP = 11000, INVALID = 121;                    // MongoDB error codes
let passed = 0, failed = 0;
const rows = [];

function expectReject(id, constraint, desc, coll, doc, code) {
  let outcome;
  try {
    const r = db[coll].insertOne(doc);
    db[coll].deleteOne({ _id: r.insertedId });       // clean up if it was wrongly accepted
    outcome = "FAIL (document was ACCEPTED)"; failed++;
  } catch (e) {
    if (e.code === code) { outcome = "PASS (rejected, code " + e.code + ")"; passed++; }
    else { outcome = "FAIL (wrong error " + e.code + ")"; failed++; }
  }
  rows.push([id, constraint, desc, outcome]);
}
function expectAccept(id, constraint, desc, coll, doc) {
  try {
    const r = db[coll].insertOne(doc);
    db[coll].deleteOne({ _id: r.insertedId });
    rows.push([id, constraint, desc, "PASS (accepted)"]); passed++;
  } catch (e) { rows.push([id, constraint, desc, "FAIL (rejected: " + e.code + ")"]); failed++; }
}

// ---------- fixtures taken from existing sample data ----------
const existingApp = db.applications.findOne({ _bulk: { $exists: false } });
const existingInt = db.interviews.findOne({ _bulk: { $exists: false } });
const aCompany    = db.companies.findOne({ _bulk: { $exists: false } });
const goodCand = () => ({ name: "Test User", email: "test.user@example.com", experience_years: 2,
  expected_salary: 90000, skills: [{ name: "Python", level: "beginner" }], created_at: new Date() });
const goodJob  = () => ({ company_id: aCompany._id, company_name: aCompany.name, title: "Test Job",
  location: "Lahore", salary_min: 50000, salary_max: 80000, experience_level: "junior",
  required_skills: ["Python"], status: "open", posted_at: new Date() });

// ---------- A. valid data ----------
expectAccept("T01", "-", "Valid candidate is accepted", "candidates", goodCand());
expectAccept("T02", "-", "Valid job is accepted", "jobs", goodJob());

// ---------- B. duplicates (unique indexes) ----------
expectReject("T03", "C1", "Duplicate candidate email", "candidates",
  { ...goodCand(), email: "ali.hassan@example.com" }, DUP);
expectReject("T04", "C2", "Duplicate company name", "companies",
  { name: aCompany.name, industry: "IT", location: "Lahore" }, DUP);
expectReject("T05", "C3", "Same candidate applies twice to same job", "applications",
  { candidate_id: existingApp.candidate_id, job_id: existingApp.job_id, company_id: existingApp.company_id,
    status: "applied", applied_at: new Date() }, DUP);
expectReject("T06", "-", "Duplicate skill name", "skills", { name: "Python", category: "Programming" }, DUP);
expectReject("T07", "-", "Same interview round twice for one application", "interviews",
  { application_id: existingInt.application_id, round: existingInt.round, scheduled_at: new Date(),
    mode: "online", result: "pending" }, DUP);

// ---------- C. invalid data ----------
expectReject("T08", "C1", "Invalid email format", "candidates", { ...goodCand(), email: "not-an-email" }, INVALID);
expectReject("T09", "C9", "Negative experience_years", "candidates", { ...goodCand(), email: "t9@example.com", experience_years: -3 }, INVALID);
expectReject("T10", "type", "experience_years is a string", "candidates", { ...goodCand(), email: "t10@example.com", experience_years: "five" }, INVALID);
expectReject("T11", "enum", "Invalid skill level 'expert'", "candidates",
  { ...goodCand(), email: "t11@example.com", skills: [{ name: "Python", level: "expert" }] }, INVALID);
expectReject("T12", "C5", "salary_min greater than salary_max", "jobs", { ...goodJob(), salary_min: 200000, salary_max: 100000 }, INVALID);
expectReject("T13", "C5", "Negative salary", "jobs", { ...goodJob(), salary_min: -500 }, INVALID);
expectReject("T14", "C6", "Invalid job status 'paused'", "jobs", { ...goodJob(), status: "paused" }, INVALID);
expectReject("T15", "C4", "Invalid application status 'pending'", "applications",
  { candidate_id: new ObjectId(), job_id: new ObjectId(), company_id: new ObjectId(), status: "pending", applied_at: new Date() }, INVALID);
expectReject("T16", "enum", "Invalid interview result 'maybe'", "interviews",
  { application_id: new ObjectId(), round: 1, scheduled_at: new Date(), mode: "online", result: "maybe" }, INVALID);
expectReject("T17", "enum", "Invalid interview mode 'phone'", "interviews",
  { application_id: new ObjectId(), round: 1, scheduled_at: new Date(), mode: "phone", result: "pending" }, INVALID);
expectReject("T18", "type", "Interview round = 0", "interviews",
  { application_id: new ObjectId(), round: 0, scheduled_at: new Date(), mode: "online", result: "pending" }, INVALID);

// ---------- D. missing required fields (C8) ----------
const noName = goodCand(); delete noName.name;
expectReject("T19", "C8", "Candidate without name", "candidates", { ...noName, email: "t19@example.com" }, INVALID);
const noTitle = goodJob(); delete noTitle.title;
expectReject("T20", "C8", "Job without title", "jobs", noTitle, INVALID);
expectReject("T21", "C8", "Application without candidate_id", "applications",
  { job_id: new ObjectId(), company_id: new ObjectId(), status: "applied", applied_at: new Date() }, INVALID);
expectReject("T22", "C8", "Company without industry", "companies", { name: "Ghost Co", location: "Lahore" }, INVALID);

// ---------- E. referential integrity (C7, C10) ----------
// MongoDB has NO foreign keys, so a validator cannot check this. We enforce it in an application-level
// helper and prove the database stays clean with $lookup orphan checks.
function safeInsertApplication(doc) {
  if (!db.candidates.countDocuments({ _id: doc.candidate_id })) throw new Error("C7: candidate does not exist");
  if (!db.jobs.countDocuments({ _id: doc.job_id }))             throw new Error("C7: job does not exist");
  return db.applications.insertOne(doc);
}
function safeInsertInterview(doc) {
  if (!db.applications.countDocuments({ _id: doc.application_id })) throw new Error("C10: application does not exist");
  return db.interviews.insertOne(doc);
}
try { safeInsertApplication({ candidate_id: new ObjectId(), job_id: new ObjectId(), company_id: new ObjectId(), status: "applied", applied_at: new Date() });
      rows.push(["T23","C7","Application for non-existent candidate/job","FAIL (accepted)"]); failed++; }
catch (e) { rows.push(["T23","C7","Application for non-existent candidate/job","PASS (" + e.message + ")"]); passed++; }
try { safeInsertInterview({ application_id: new ObjectId(), round: 1, scheduled_at: new Date(), mode: "online", result: "pending" });
      rows.push(["T24","C10","Interview for non-existent application","FAIL (accepted)"]); failed++; }
catch (e) { rows.push(["T24","C10","Interview for non-existent application","PASS (" + e.message + ")"]); passed++; }

const orphanApps = db.applications.aggregate([
  { $lookup: { from: "candidates", localField: "candidate_id", foreignField: "_id", as: "c" } },
  { $lookup: { from: "jobs",       localField: "job_id",       foreignField: "_id", as: "j" } },
  { $match: { $or: [{ c: { $size: 0 } }, { j: { $size: 0 } }] } }, { $count: "n" }]).toArray();
const orphanInts = db.interviews.aggregate([
  { $lookup: { from: "applications", localField: "application_id", foreignField: "_id", as: "a" } },
  { $match: { a: { $size: 0 } } }, { $count: "n" }]).toArray();
const nA = orphanApps.length ? orphanApps[0].n : 0, nI = orphanInts.length ? orphanInts[0].n : 0;
rows.push(["T25","C7/C10","Orphan scan: applications / interviews with broken references",
           (nA + nI === 0 ? "PASS (0 orphans)" : "FAIL (" + nA + " + " + nI + " orphans)")]);
(nA + nI === 0) ? passed++ : failed++;

// ---------- report ----------
print("\nID  | RULE   | TEST".padEnd(72) + "| RESULT");
print("-".repeat(120));
rows.forEach(r => print(r[0].padEnd(4) + "| " + r[1].padEnd(7) + "| " + r[2].padEnd(60) + "| " + r[3]));
print("-".repeat(120));
print("TOTAL: " + (passed + failed) + "   PASSED: " + passed + "   FAILED: " + failed);
