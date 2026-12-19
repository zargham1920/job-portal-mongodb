// File: 07_explain_comparison.js  (Member 5 - explain() before vs after indexing)
// Run AFTER 05 and 06:  mongosh "mongodb://localhost:27017" --file 07_explain_comparison.js
// "BEFORE" = forced full collection scan with .hint({$natural:1})  (same as having no index)
// "AFTER"  = normal query, MongoDB chooses the best index itself
db = db.getSiblingDB("job_portal_db");

function stagesOf(e) {
  const s = JSON.stringify(e.queryPlanner.winningPlan);
  return [...new Set([...s.matchAll(/"stage":"(\w+)"/g)].map(m => m[1]))].join(">");
}
function run(coll, filter, sort, hint) {
  let c = db[coll].find(filter);
  if (sort) c = c.sort(sort);
  if (hint) c = c.hint(hint);
  const e = c.explain("executionStats"), s = e.executionStats;
  return { plan: stagesOf(e), keys: s.totalKeysExamined, docs: s.totalDocsExamined, ret: s.nReturned, ms: s.executionTimeMillis };
}

const sampleJobId = db.jobs.findOne({ _bulk: true })._id;

const tests = [
  ["Q1 open jobs, Lahore, salary>=60000", "jobs",
     { status: "open", location: "Lahore", salary_min: { $gte: 60000 } }, null],
  ["Q2 jobs needing Python AND MongoDB",  "jobs",
     { required_skills: { $all: ["Python", "MongoDB"] }, status: "open" }, null],
  ["Q3 candidates: skill Python, Lahore", "candidates",
     { "skills.name": "Python", "location.city": "Lahore" }, null],
  ["Q4 candidate lookup by email",        "candidates",
     { email: "bulk12345@example.com" }, null],
  ["Q5 applications of one job + status", "applications",
     { job_id: sampleJobId, status: "applied" }, null],
  ["Q6 pending interviews by date",       "interviews",
     { result: "pending" }, { scheduled_at: 1 }]
];

print("\nTEST".padEnd(40) + "| MODE   | PLAN".padEnd(30) + "| keys   | docs   | ret  | ms");
print("-".repeat(112));
tests.forEach(([label, coll, filter, sort]) => {
  const before = run(coll, filter, sort, { $natural: 1 });
  const after  = run(coll, filter, sort, null);
  [["BEFORE", before], ["AFTER ", after]].forEach(([m, r]) =>
    print(label.padEnd(40) + "| " + m + " | " + r.plan.padEnd(24) + "| " +
          String(r.keys).padEnd(7) + "| " + String(r.docs).padEnd(7) + "| " + String(r.ret).padEnd(5) + "| " + r.ms));
  const gain = before.docs === 0 ? "n/a" : (before.docs / Math.max(after.docs, 1)).toFixed(1) + "x fewer docs examined";
  print("   -> improvement: " + gain + "\n");
});

// Full explain output of one query (for your report screenshot):
print("=== Full explain, Q1 WITHOUT index (COLLSCAN) ===");
printjson(db.jobs.find(tests[0][2]).hint({ $natural: 1 }).explain("executionStats").executionStats);
print("=== Full explain, Q1 WITH index (IXSCAN) ===");
printjson(db.jobs.find(tests[0][2]).explain("executionStats").executionStats);
