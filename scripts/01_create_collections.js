// File: 01_create_collections.js
// Run in mongosh: mongosh < 01_create_collections.js

use job_portal_db;

// Drop existing collections for a clean reset (optional during development)
db.candidates.drop();
db.companies.drop();
db.jobs.drop();
db.applications.drop();
db.interviews.drop();
db.skills.drop();

// Create the 6 collections based on Member 2's Hybrid Design
db.createCollection("skills");
db.createCollection("companies");
db.createCollection("candidates");
db.createCollection("jobs");
db.createCollection("applications");
db.createCollection("interviews");

print("Collections created successfully:");
printjson(db.getCollectionNames());
