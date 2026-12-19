// File: 02_insert_sample_data.js
use job_portal_db;

// 1. Insert Canonical Skills (Reference List)
db.skills.insertMany([
  { name: "Python",     category: "Programming" },
  { name: "MongoDB",    category: "Database" },
  { name: "JavaScript", category: "Programming" },
  { name: "React",      category: "Frontend" },
  { name: "Node.js",    category: "Backend" },
  { name: "REST APIs",  category: "Backend" },
  { name: "SQL",        category: "Database" },
  { name: "Docker",     category: "DevOps" },
  { name: "UI/UX",      category: "Design" },
  { name: "Machine Learning", category: "AI/Data" }
]);

// 2. Insert Companies (store _ids for referencing)
const compTechNova = ObjectId();
const compDataCore = ObjectId();
const compCloudPk  = ObjectId();
const compFinEdge  = ObjectId();

db.companies.insertMany([
  {
    _id: compTechNova,
    name: "TechNova Solutions",
    industry: "IT",
    location: "Lahore",
    size: "medium",
    website: "https://technova.example.com"
  },
  {
    _id: compDataCore,
    name: "DataCore Analytics",
    industry: "Data & AI",
    location: "Islamabad",
    size: "large",
    website: "https://datacore.example.com"
  },
  {
    _id: compCloudPk,
    name: "CloudPk Systems",
    industry: "Cloud Computing",
    location: "Faisalabad",
    size: "small",
    website: "https://cloudpk.example.com"
  },
  {
    _id: compFinEdge,
    name: "FinEdge Digital",
    industry: "Banking & FinTech",
    location: "Karachi",
    size: "large",
    website: "https://finedge.example.com"
  }
]);

// 3. Insert Candidates (embedded location, skills, education)
const candAli    = ObjectId();
const candSara   = ObjectId();
const candUsman  = ObjectId();
const candAyesha = ObjectId();
const candBilal  = ObjectId();
const candHira   = ObjectId();

db.candidates.insertMany([
  {
    _id: candAli,
    name: "Ali Hassan",
    email: "ali.hassan@example.com",
    phone: "+923001234567",
    location: { city: "Lahore", country: "Pakistan" },
    experience_years: 4,
    expected_salary: 150000,
    skills: [
      { name: "Python",  level: "advanced" },
      { name: "MongoDB", level: "intermediate" },
      { name: "React",   level: "beginner" }
    ],
    education: [{ degree: "BS Computer Science", year: 2021 }],
    created_at: ISODate("2026-11-10T08:00:00Z")
  },
  {
    _id: candSara,
    name: "Sara Ahmed",
    email: "sara.ahmed@example.com",
    phone: "+923019876543",
    location: { city: "Lahore", country: "Pakistan" },
    experience_years: 3,
    expected_salary: 130000,
    skills: [
      { name: "Python",    level: "advanced" },
      { name: "REST APIs", level: "advanced" },
      { name: "SQL",       level: "intermediate" }
    ],
    education: [{ degree: "BS Software Engineering", year: 2022 }],
    created_at: ISODate("2026-11-12T09:15:00Z")
  },
  {
    _id: candUsman,
    name: "Usman Tariq",
    email: "usman.tariq@example.com",
    phone: "+923331122334",
    location: { city: "Islamabad", country: "Pakistan" },
    experience_years: 6,
    expected_salary: 260000,
    skills: [
      { name: "Python",           level: "advanced" },
      { name: "Machine Learning", level: "advanced" },
      { name: "MongoDB",          level: "intermediate" },
      { name: "Docker",           level: "intermediate" }
    ],
    education: [{ degree: "MS Data Science", year: 2020 }],
    created_at: ISODate("2026-11-14T11:30:00Z")
  },
  {
    _id: candAyesha,
    name: "Ayesha Malik",
    email: "ayesha.malik@example.com",
    phone: "+923214455667",
    location: { city: "Faisalabad", country: "Pakistan" },
    experience_years: 1,
    expected_salary: 75000,
    skills: [
      { name: "JavaScript", level: "intermediate" },
      { name: "React",      level: "intermediate" },
      { name: "UI/UX",      level: "advanced" }
    ],
    education: [{ degree: "BS Computer Science", year: 2025 }],
    created_at: ISODate("2026-11-18T14:00:00Z")
  },
  {
    _id: candBilal,
    name: "Bilal Raza",
    email: "bilal.raza@example.com",
    phone: "+923451239876",
    location: { city: "Karachi", country: "Pakistan" },
    experience_years: 5,
    expected_salary: 220000,
    skills: [
      { name: "Node.js",    level: "advanced" },
      { name: "MongoDB",    level: "advanced" },
      { name: "JavaScript", level: "advanced" },
      { name: "Docker",     level: "intermediate" }
    ],
    education: [{ degree: "BS Software Engineering", year: 2020 }],
    created_at: ISODate("2026-11-20T10:00:00Z")
  },
  {
    _id: candHira,
    name: "Hira Noor",
    email: "hira.noor@example.com",
    phone: "+923027788990",
    location: { city: "Lahore", country: "Pakistan" },
    experience_years: 0,
    expected_salary: 55000,
    skills: [
      { name: "HTML/CSS",   level: "intermediate" },
      { name: "JavaScript", level: "beginner" },
      { name: "Python",     level: "beginner" }
    ],
    education: [{ degree: "BS Artificial Intelligence", year: 2026 }],
    created_at: ISODate("2026-11-25T16:45:00Z")
  }
]);

// 4. Insert Jobs (with company_id reference and copied company_name)
const jobBackendPy   = ObjectId();
const jobDataSci     = ObjectId();
const jobFrontend    = ObjectId();
const jobFullStack   = ObjectId();
const jobJuniorPy    = ObjectId();

db.jobs.insertMany([
  {
    _id: jobBackendPy,
    company_id: compTechNova,
    company_name: "TechNova Solutions",
    title: "Backend Developer (Python)",
    location: "Lahore",
    salary_min: 120000,
    salary_max: 180000,
    experience_level: "mid",
    required_skills: ["Python", "MongoDB", "REST APIs"],
    status: "open",
    posted_at: ISODate("2026-12-01T09:00:00Z")
  },
  {
    _id: jobDataSci,
    company_id: compDataCore,
    company_name: "DataCore Analytics",
    title: "Senior Machine Learning Engineer",
    location: "Islamabad",
    salary_min: 220000,
    salary_max: 320000,
    experience_level: "senior",
    required_skills: ["Python", "Machine Learning", "MongoDB", "Docker"],
    status: "open",
    posted_at: ISODate("2026-12-02T10:30:00Z")
  },
  {
    _id: jobFrontend,
    company_id: compCloudPk,
    company_name: "CloudPk Systems",
    title: "Junior React Developer",
    location: "Faisalabad",
    salary_min: 60000,
    salary_max: 90000,
    experience_level: "junior",
    required_skills: ["JavaScript", "React", "UI/UX"],
    status: "open",
    posted_at: ISODate("2026-12-03T11:00:00Z")
  },
  {
    _id: jobFullStack,
    company_id: compFinEdge,
    company_name: "FinEdge Digital",
    title: "Full Stack Engineer (MERN)",
    location: "Karachi",
    salary_min: 180000,
    salary_max: 250000,
    experience_level: "senior",
    required_skills: ["JavaScript", "Node.js", "React", "MongoDB"],
    status: "open",
    posted_at: ISODate("2026-12-04T08:45:00Z")
  },
  {
    _id: jobJuniorPy,
    company_id: compTechNova,
    company_name: "TechNova Solutions",
    title: "Python Intern / Fresher",
    location: "Lahore",
    salary_min: 40000,
    salary_max: 60000,
    experience_level: "fresher",
    required_skills: ["Python", "SQL"],
    status: "on_hold",
    posted_at: ISODate("2026-12-05T12:00:00Z")
  }
]);

// 5. Insert Applications (with copied company_id and embedded status_history)
const app1 = ObjectId();
const app2 = ObjectId();
const app3 = ObjectId();
const app4 = ObjectId();
const app5 = ObjectId();
const app6 = ObjectId();

db.applications.insertMany([
  {
    _id: app1,
    candidate_id: candAli,
    job_id: jobBackendPy,
    company_id: compTechNova,
    cover_note: "I have 4 years of Python and MongoDB experience.",
    status: "shortlisted",
    applied_at: ISODate("2026-12-01T10:00:00Z"),
    status_history: [
      { status: "applied",     at: ISODate("2026-12-01T10:00:00Z"), by: "candidate" },
      { status: "shortlisted", at: ISODate("2026-12-03T09:30:00Z"), by: "recruiter" }
    ]
  },
  {
    _id: app2,
    candidate_id: candSara,
    job_id: jobBackendPy,
    company_id: compTechNova,
    cover_note: "Strong REST API and Python backend background.",
    status: "interviewed",
    applied_at: ISODate("2026-12-02T09:00:00Z"),
    status_history: [
      { status: "applied",     at: ISODate("2026-12-02T09:00:00Z"), by: "candidate" },
      { status: "shortlisted", at: ISODate("2026-12-03T11:00:00Z"), by: "recruiter" },
      { status: "interviewed", at: ISODate("2026-12-06T15:00:00Z"), by: "recruiter" }
    ]
  },
  {
    _id: app3,
    candidate_id: candUsman,
    job_id: jobDataSci,
    company_id: compDataCore,
    cover_note: "MS Data Science with 6 years ML engineering experience.",
    status: "offered",
    applied_at: ISODate("2026-12-03T14:00:00Z"),
    status_history: [
      { status: "applied",     at: ISODate("2026-12-03T14:00:00Z"), by: "candidate" },
      { status: "shortlisted", at: ISODate("2026-12-04T10:00:00Z"), by: "recruiter" },
      { status: "interviewed", at: ISODate("2026-12-07T16:00:00Z"), by: "recruiter" },
      { status: "offered",     at: ISODate("2026-12-09T12:00:00Z"), by: "recruiter" }
    ]
  },
  {
    _id: app4,
    candidate_id: candAyesha,
    job_id: jobFrontend,
    company_id: compCloudPk,
    cover_note: "Passionate about React and clean UI/UX design.",
    status: "hired",
    applied_at: ISODate("2026-12-04T09:30:00Z"),
    status_history: [
      { status: "applied",     at: ISODate("2026-12-04T09:30:00Z"), by: "candidate" },
      { status: "shortlisted", at: ISODate("2026-12-05T10:00:00Z"), by: "recruiter" },
      { status: "interviewed", at: ISODate("2026-12-08T14:00:00Z"), by: "recruiter" },
      { status: "offered",     at: ISODate("2026-12-10T11:00:00Z"), by: "recruiter" },
      { status: "hired",       at: ISODate("2026-12-12T09:00:00Z"), by: "recruiter" }
    ]
  },
  {
    _id: app5,
    candidate_id: candBilal,
    job_id: jobFullStack,
    company_id: compFinEdge,
    cover_note: "5 years building scalable Node.js and MongoDB apps.",
    status: "applied",
    applied_at: ISODate("2026-12-05T13:20:00Z"),
    status_history: [
      { status: "applied", at: ISODate("2026-12-05T13:20:00Z"), by: "candidate" }
    ]
  },
  {
    _id: app6,
    candidate_id: candHira,
    job_id: jobBackendPy,
    company_id: compTechNova,
    cover_note: "Eager to learn and grow as a Python developer.",
    status: "rejected",
    applied_at: ISODate("2026-12-06T08:15:00Z"),
    status_history: [
      { status: "applied",  at: ISODate("2026-12-06T08:15:00Z"), by: "candidate" },
      { status: "rejected", at: ISODate("2026-12-07T10:00:00Z"), by: "recruiter" }
    ]
  }
]);

// 6. Insert Interviews (linked to applications)
db.interviews.insertMany([
  {
    application_id: app1,
    round: 1,
    scheduled_at: ISODate("2026-12-20T14:00:00Z"),
    mode: "online",
    interviewer: "Sara Khan",
    result: "pending"
  },
  {
    application_id: app2,
    round: 1,
    scheduled_at: ISODate("2026-12-06T14:00:00Z"),
    mode: "onsite",
    interviewer: "Zainab Ali",
    result: "passed"
  },
  {
    application_id: app3,
    round: 1,
    scheduled_at: ISODate("2026-12-07T15:00:00Z"),
    mode: "online",
    interviewer: "Kamran Shah",
    result: "passed"
  },
  {
    application_id: app4,
    round: 1,
    scheduled_at: ISODate("2026-12-08T13:00:00Z"),
    mode: "onsite",
    interviewer: "Nadia Butt",
    result: "passed"
  }
]);

print("Sample dataset inserted successfully.");
