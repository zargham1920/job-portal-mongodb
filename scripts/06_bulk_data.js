// File: 06_bulk_data.js  (Member 5 - large dataset ONLY for explain() benchmarking)
// WHY: with 6 documents MongoDB scans everything in <1 ms, so index benefit is invisible.
// All generated docs carry  _bulk:true  so they can be removed again (see bottom).
// Run AFTER 04 and 05:  mongosh "mongodb://localhost:27017" --file 06_bulk_data.js
db = db.getSiblingDB("job_portal_db");

const N_CAND = 20000, N_JOB = 5000, N_APP = 50000, N_INT = 10000;
const cities = ["Lahore","Karachi","Islamabad","Faisalabad","Rawalpindi","Multan","Peshawar"];
const levels = ["beginner","intermediate","advanced"];
const expLvl = ["fresher","junior","mid","senior"];
const appStatus = ["applied","shortlisted","interviewed","offered","hired","rejected"];
const rnd  = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
function sample(arr, k) { const c = [...arr], out = []; while (out.length < k && c.length) out.push(c.splice(rnd(c.length), 1)[0]); return out; }
function insertChunks(coll, docs, size = 1000) { for (let i = 0; i < docs.length; i += size) db[coll].insertMany(docs.slice(i, i + size), { ordered: false }); }

// clean any earlier bulk run
["interviews","applications","jobs","candidates"].forEach(c => db[c].deleteMany({ _bulk: true }));

const skillNames = db.skills.distinct("name");
const companies  = db.companies.find({ _bulk: { $exists: false } }).toArray();

// candidates
const cands = [];
for (let i = 0; i < N_CAND; i++) cands.push({
  _id: new ObjectId(), _bulk: true,
  name: "Bulk Candidate " + i, email: "bulk" + i + "@example.com",
  location: { city: pick(cities), country: "Pakistan" },
  experience_years: rnd(16), expected_salary: 40000 + rnd(40) * 5000,
  skills: sample(skillNames, 2 + rnd(4)).map(n => ({ name: n, level: pick(levels) })),
  education: [{ degree: "BS Computer Science", year: 2005 + rnd(21) }],
  created_at: new Date()
});
insertChunks("candidates", cands);

// jobs
const jobs = [];
for (let i = 0; i < N_JOB; i++) {
  const c = companies[i % companies.length], min = 30000 + rnd(40) * 5000;
  jobs.push({ _id: new ObjectId(), _bulk: true, company_id: c._id, company_name: c.name,
    title: "Bulk Job " + i, location: pick(cities), salary_min: min, salary_max: min + 20000 + rnd(10) * 10000,
    experience_level: pick(expLvl), required_skills: sample(skillNames, 2 + rnd(3)),
    status: pick(["open","open","open","closed","on_hold"]), posted_at: new Date() });
}
insertChunks("jobs", jobs);

// applications: each (candidate, job) pair is unique by construction (respects the unique index)
const apps = [];
for (let i = 0; i < N_APP; i++) {
  const j = jobs[i % N_JOB], r = Math.floor(i / N_JOB);
  const cand = cands[(( i % N_JOB) * 37 + r * 1009) % N_CAND];
  const st = pick(appStatus), t = new Date();
  const hist = [{ status: "applied", at: t, by: "candidate" }];
  if (st !== "applied") hist.push({ status: st, at: t, by: "recruiter" });
  apps.push({ _id: new ObjectId(), _bulk: true, candidate_id: cand._id, job_id: j._id, company_id: j.company_id,
              status: st, applied_at: t, status_history: hist });
}
insertChunks("applications", apps);

// interviews
const ints = [];
for (let i = 0; i < N_INT; i++) ints.push({
  _bulk: true, application_id: apps[i * 5]._id, round: 1,
  scheduled_at: new Date(Date.now() + (1 + rnd(60)) * 86400000),
  mode: pick(["online","onsite"]), interviewer: "Interviewer " + rnd(50),
  result: pick(["pending","pending","passed","failed"]) });
insertChunks("interviews", ints);

print("Bulk data loaded:");
["candidates","jobs","applications","interviews"].forEach(c => print("  " + c.padEnd(13) + db[c].countDocuments()));

// ---- To REMOVE the benchmark data afterwards (restores the original 6/5/6/4 documents): ----
// ["interviews","applications","jobs","candidates"].forEach(c => db[c].deleteMany({ _bulk: true }));
