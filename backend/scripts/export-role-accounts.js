/**
 * Export current TeleCRM login identifiers by role from Clever Cloud MySQL.
 *
 * Usage:
 *   node backend/scripts/export-role-accounts.js
 *   node backend/scripts/export-role-accounts.js ./role-accounts.csv
 *
 * Passwords are intentionally excluded: the database stores bcrypt hashes,
 * which cannot be converted back into the original passwords.
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const db = require("../config/db");

const outputPath = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.join(os.tmpdir(), "telecrm-role-accounts.csv");

const csvCell = (value) => {
  const text = value == null ? "" : String(value);
  return `"${text.replace(/"/g, '""')}"`;
};

async function exportRoleAccounts() {
  try {
    const [rows] = await db.promise().query(`
      SELECT id, name, email, 'admin' AS role, status, 'admins' AS source_table
      FROM admins
      WHERE role = 'admin'

      UNION ALL

      SELECT id, name, email, role, status, 'users' AS source_table
      FROM users
      WHERE role IN ('manager', 'caller', 'field_employee')

      ORDER BY role, name
    `);

    const header = ["id", "name", "email", "role", "status", "source_table"];
    const csv = [
      header.map(csvCell).join(","),
      ...rows.map((row) => header.map((key) => csvCell(row[key])).join(",")),
    ].join("\n") + "\n";

    fs.writeFileSync(outputPath, csv, { encoding: "utf8", mode: 0o600 });
    const counts = rows.reduce((result, row) => {
      result[row.role] = (result[row.role] || 0) + 1;
      return result;
    }, {});

    console.log("TeleCRM role accounts exported from the configured database.");
    console.log("Counts:", counts);
    console.log("CSV:", outputPath);
    console.log("Passwords were not exported. Stored bcrypt hashes are not reversible.");
  } catch (error) {
    console.error("Could not export role accounts:", error.message);
    process.exitCode = 1;
  } finally {
    db.end();
  }
}

exportRoleAccounts();
