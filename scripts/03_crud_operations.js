// File: 03_crud_operations.js (CREATE section)
use job_portal_db;

// FR1: Register a new candidate
db.candidates.insertOne({
  name: "Hamza Javed",
  email: "hamza.javed@example.com",
  phone: "+923009998877",
  location: { city: "Lahore", country: "Pakistan" },
  experience_years: 2,
  expected_salary: 100000,
  skills: [
    { name: "Python",  level: "intermediate" },
    { name: "MongoDB", level: "beginner" }
  ],
  education: [{ degree: "BS Computer Science", year: 2024 }],
  created_at: new Date()
});

// FR2: Register a new company
db.companies.insertOne({
  name: "NextGen AI Labs",
  industry: "Artificial Intelligence",
  location: "Lahore",
  size: "small",
  website: "https://nextgenai.example.com"
});

// FR3: Post a new job for TechNova Solutions
const techNova = db.companies.findOne({ name: "TechNova Solutions" });
db.jobs.insertOne({
  company_id: techNova._id,
  company_name: techNova.name,
  title: "DevOps Engineer",
  location: "Lahore",
  salary_min: 140000,
  salary_max: 200000,
  experience_level: "mid",
  required_skills: ["Docker", "Python", "MongoDB"],
  status: "open",
  posted_at: new Date()
});

// FR4: Candidate applies to a job
const hamza = db.candidates.findOne({ email: "hamza.javed@example.com" });
const devOpsJob = db.jobs.findOne({ title: "DevOps Engineer" });
db.applications.insertOne({
  candidate_id: hamza._id,
  job_id: devOpsJob._id,
  company_id: devOpsJob.company_id,
  cover_note: "Excited to contribute to your cloud and DevOps team.",
  status: "applied",
  applied_at: new Date(),
  status_history: [
    { status: "applied", at: new Date(), by: "candidate" }
  ]
});

// FR8: Schedule an interview for a shortlisted application
const targetApp = db.applications.findOne({ status: "shortlisted" });
db.interviews.insertOne({
  application_id: targetApp._id,
  round: 2,
  scheduled_at: ISODate("2026-12-22T11:00:00Z"),
  mode: "online",
  interviewer: "Tariq Mehmood",
  result: "pending"
});

// ============================================================
// READ
// ============================================================
// READ examples across collections

// Read all open jobs in Lahore with projection
db.jobs.find(
  { location: "Lahore", status: "open" },
  { _id: 0, title: 1, company_name: 1, salary_min: 1, salary_max: 1, required_skills: 1 }
).pretty();

// Read a specific candidate by email
db.candidates.findOne({ email: "ali.hassan@example.com" });

// Read all applications for a specific candidate
const ali = db.candidates.findOne({ email: "ali.hassan@example.com" });
db.applications.find({ candidate_id: ali._id }).pretty();

// Read all upcoming pending interviews
db.interviews.find({ result: "pending" }).sort({ scheduled_at: 1 }).pretty();

// Read all registered companies
db.companies.find({}, { _id: 0, name: 1, industry: 1, location: 1 }).pretty();

// ============================================================
// UPDATE
// ============================================================
// UPDATE examples

// FR5: Update application status and push entry to status_history atomically
db.applications.updateOne(
  { candidate_id: hamza._id, job_id: devOpsJob._id },
  {
    $set: { status: "shortlisted" },
    $push: {
      status_history: {
        status: "shortlisted",
        at: new Date(),
        by: "recruiter"
      }
    }
  }
);

// FR1: Add a new skill and update expected salary for a candidate
db.candidates.updateOne(
  { email: "hamza.javed@example.com" },
  {
    $set: { expected_salary: 115000 },
    $push: { skills: { name: "Docker", level: "beginner" } }
  }
);

// FR3: Close a job posting
db.jobs.updateOne(
  { title: "Python Intern / Fresher" },
  { $set: { status: "closed" } }
);

// FR8: Record interview result
db.interviews.updateOne(
  { round: 2, interviewer: "Tariq Mehmood" },
  { $set: { result: "passed" } }
);

// ============================================================
// DELETE
// ============================================================
// DELETE examples

// Delete a cancelled/test interview
db.interviews.deleteOne({ round: 2, interviewer: "Tariq Mehmood" });

// Delete a withdrawn application
db.applications.deleteOne({ candidate_id: hamza._id, job_id: devOpsJob._id });

// Delete the test job posting
db.jobs.deleteOne({ title: "DevOps Engineer" });

// Delete the test candidate profile
db.candidates.deleteOne({ email: "hamza.javed@example.com" });

// Delete the test company
db.companies.deleteOne({ name: "NextGen AI Labs" });
