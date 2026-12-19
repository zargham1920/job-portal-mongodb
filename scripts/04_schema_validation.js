// File: 04_schema_validation.js  (Member 5 - Schema Validation)
// Run:  mongosh "mongodb://localhost:27017" --file 04_schema_validation.js
// Covers constraints: C1 (email format), C4, C5, C6, C8, C9 + data-type checks

db = db.getSiblingDB("job_portal_db");

const validators = {

  candidates: { $jsonSchema: {
    bsonType: "object",
    required: ["name", "email", "experience_years", "skills"],          // C8
    properties: {
      name:  { bsonType: "string", minLength: 2 },
      email: { bsonType: "string", pattern: "^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$" },   // C1 format
      phone: { bsonType: "string" },
      location: { bsonType: "object", required: ["city", "country"],
        properties: { city: { bsonType: "string" }, country: { bsonType: "string" } } },
      experience_years: { bsonType: "number", minimum: 0 },             // C9
      expected_salary:  { bsonType: "number", minimum: 0 },
      skills: { bsonType: "array", items: { bsonType: "object",
        required: ["name", "level"],
        properties: { name: { bsonType: "string" },
                      level: { enum: ["beginner", "intermediate", "advanced"] } } } },
      education: { bsonType: "array", items: { bsonType: "object",
        required: ["degree", "year"],
        properties: { degree: { bsonType: "string" },
                      year: { bsonType: "number", minimum: 1950, maximum: 2100 } } } },
      created_at: { bsonType: "date" }
    } } },

  companies: { $jsonSchema: {
    bsonType: "object",
    required: ["name", "industry", "location"],                         // C8
    properties: {
      name: { bsonType: "string", minLength: 2 },
      industry: { bsonType: "string" },
      location: { bsonType: "string" },
      size: { enum: ["small", "medium", "large"] },
      website: { bsonType: "string" }
    } } },

  jobs: {
    $jsonSchema: {
      bsonType: "object",
      required: ["company_id", "title", "location", "salary_min", "salary_max",
                 "experience_level", "required_skills", "status"],      // C8
      properties: {
        company_id: { bsonType: "objectId" },
        company_name: { bsonType: "string" },
        title: { bsonType: "string", minLength: 2 },
        location: { bsonType: "string" },
        salary_min: { bsonType: "number", minimum: 0 },                 // C5
        salary_max: { bsonType: "number", minimum: 0 },                 // C5
        experience_level: { enum: ["fresher", "junior", "mid", "senior"] },
        required_skills: { bsonType: "array", minItems: 1, items: { bsonType: "string" } },
        status: { enum: ["open", "closed", "on_hold"] },                // C6
        posted_at: { bsonType: "date" }
      } },
    $expr: { $lte: ["$salary_min", "$salary_max"] }                     // C5 cross-field rule
  },

  applications: { $jsonSchema: {
    bsonType: "object",
    required: ["candidate_id", "job_id", "company_id", "status", "applied_at"],   // C8
    properties: {
      candidate_id: { bsonType: "objectId" },
      job_id: { bsonType: "objectId" },
      company_id: { bsonType: "objectId" },
      cover_note: { bsonType: "string" },
      status: { enum: ["applied", "shortlisted", "interviewed", "offered", "hired", "rejected"] },  // C4
      applied_at: { bsonType: "date" },
      status_history: { bsonType: "array", items: { bsonType: "object",
        required: ["status", "at", "by"],
        properties: {
          status: { enum: ["applied", "shortlisted", "interviewed", "offered", "hired", "rejected"] },
          at: { bsonType: "date" },
          by: { enum: ["candidate", "recruiter", "system"] } } } }
    } } },

  interviews: { $jsonSchema: {
    bsonType: "object",
    required: ["application_id", "round", "scheduled_at", "mode", "result"],      // C8
    properties: {
      application_id: { bsonType: "objectId" },
      round: { bsonType: "number", minimum: 1 },
      scheduled_at: { bsonType: "date" },
      mode: { enum: ["online", "onsite"] },
      interviewer: { bsonType: "string" },
      result: { enum: ["pending", "passed", "failed"] }
    } } },

  skills: { $jsonSchema: {
    bsonType: "object",
    required: ["name", "category"],
    properties: { name: { bsonType: "string" }, category: { bsonType: "string" } } } }
};

print("=== Step 1: check EXISTING documents against the rules ===");
for (const [name, validator] of Object.entries(validators)) {
  const bad = db[name].countDocuments({ $nor: [validator] });
  print(name.padEnd(14) + " non-conforming docs: " + bad);
  if (bad > 0) printjson(db[name].find({ $nor: [validator] }).limit(3).toArray());
}

print("\n=== Step 2: apply validators (strict + error) ===");
for (const [name, validator] of Object.entries(validators)) {
  const r = db.runCommand({ collMod: name, validator: validator,
                            validationLevel: "strict", validationAction: "error" });
  print(name.padEnd(14) + (r.ok === 1 ? "validator applied" : "FAILED " + JSON.stringify(r)));
}

print("\n=== Step 3: confirm ===");
db.getCollectionInfos().forEach(c =>
  print(c.name.padEnd(14) + " level=" + c.options.validationLevel + " action=" + c.options.validationAction));
