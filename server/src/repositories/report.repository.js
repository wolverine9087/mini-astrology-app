import { getDatabase } from "../config/database.js";

function mapReport(row, includeApiResponse = true) {
  if (!row) return null;

  const report = {
    _id: String(row.id),
    user: String(row.user_id),
    fullName: row.full_name,
    birthDate: row.birth_date,
    birthTime: row.birth_time,
    placeOfBirth: row.place_of_birth,
    timezone: row.timezone,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };

  if (includeApiResponse) {
    report.apiResponse = JSON.parse(row.api_response);
  }

  return report;
}

export function createReport({
  user,
  fullName,
  birthDate,
  birthTime,
  placeOfBirth,
  timezone,
  apiResponse
}) {
  const result = getDatabase()
    .prepare(`
      INSERT INTO reports (
        user_id, full_name, birth_date, birth_time, place_of_birth, timezone, api_response
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      user,
      fullName,
      birthDate,
      birthTime,
      placeOfBirth,
      timezone,
      JSON.stringify(apiResponse)
    );

  const row = getDatabase()
    .prepare("SELECT * FROM reports WHERE id = ?")
    .get(result.lastInsertRowid);
  return mapReport(row);
}

export function findReportsForUser(userId) {
  const rows = getDatabase()
    .prepare("SELECT * FROM reports WHERE user_id = ? ORDER BY created_at DESC, id DESC")
    .all(userId);

  return rows.map(row => mapReport(row, false));
}

export function findReportForUser(reportId, userId) {
  const row = getDatabase()
    .prepare("SELECT * FROM reports WHERE id = ? AND user_id = ?")
    .get(reportId, userId);

  return mapReport(row);
}
