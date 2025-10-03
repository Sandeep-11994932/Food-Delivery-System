import Database from 'better-sqlite3';
import path from 'node:path';
import fs from 'node:fs';
const databaseUrl = process.env.DATABASE_URL || path.join(process.cwd(), 'data', 'app.db');
const dbDir = path.dirname(databaseUrl);
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}
// Type definition of better-sqlite3 can cause named type export issues in d.ts
// Keep the runtime instance but avoid exporting the complex type name
export const db = new Database(databaseUrl);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
export function runInTransaction(fn) {
    const begin = db.prepare('BEGIN');
    const commit = db.prepare('COMMIT');
    const rollback = db.prepare('ROLLBACK');
    begin.run();
    try {
        const result = fn();
        commit.run();
        return result;
    }
    catch (err) {
        rollback.run();
        throw err;
    }
}
//# sourceMappingURL=db.js.map