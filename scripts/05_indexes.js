// File: 05_indexes.js  (Member 5 - Indexes)
// Run:  mongosh "mongodb://localhost:27017" --file 05_indexes.js
db = db.getSiblingDB("job_portal_db");

// ---- UNIQUE indexes (enforce business rules) ----
db.candidates.createIndex({ email: 1 },                  { unique: true, name: "uniq_candidate_email" });       // C1
db.companies.createIndex({ name: 1 },                    { unique: true, name: "uniq_company_name" });          // C2
db.applications.createIndex({ candidate_id: 1, job_id: 1 }, { unique: true, name: "uniq_candidate_job" });      // C3
db.interviews.createIndex({ application_id: 1, round: 1 }, { unique: true, name: "uniq_app_round" });
db.skills.createIndex({ name: 1 },                       { unique: true, name: "uniq_skill_name" });

// ---- PERFORMANCE indexes (match Member 4's queries/reports) ----
// Q1: open jobs by city + minimum salary       (ESR order: Equality, Equality, Range)
db.jobs.createIndex({ status: 1, location: 1, salary_min: 1 }, { name: "idx_jobs_status_loc_salary" });
// Q2: jobs by required skills ($all)  -> multikey
db.jobs.createIndex({ required_skills: 1 },              { name: "idx_jobs_skills" });
// R3/R4: report on experience level
db.jobs.createIndex({ experience_level: 1 },             { name: "idx_jobs_exp_level" });
db.jobs.createIndex({ company_id: 1 },                   { name: "idx_jobs_company" });
// Q3: candidates by embedded skill + city      -> multikey + compound
db.candidates.createIndex({ "skills.name": 1, "location.city": 1 }, { name: "idx_cand_skill_city" });
db.candidates.createIndex({ "location.city": 1, experience_years: 1 }, { name: "idx_cand_city_exp" });
// R1: applications per job / R2: funnel per company
db.applications.createIndex({ job_id: 1, status: 1 },    { name: "idx_app_job_status" });
db.applications.createIndex({ company_id: 1, status: 1 },{ name: "idx_app_company_status" });
// Q8: interview schedule
db.interviews.createIndex({ result: 1, scheduled_at: 1 },{ name: "idx_int_result_date" });

print("\n=== Indexes per collection ===");
db.getCollectionNames().forEach(c => {
  print("\n" + c);
  db[c].getIndexes().forEach(i => print("   " + i.name.padEnd(28) + JSON.stringify(i.key) + (i.unique ? "  [UNIQUE]" : "")));
});
