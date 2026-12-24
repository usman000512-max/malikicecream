// Deletes the local test database and uploads. Stop the dev server first. Never touches Supabase.
import fs from "node:fs";
fs.rmSync(".data", { recursive: true, force: true });
console.log("Local data removed. The next start creates a fresh database with the starter data.");
