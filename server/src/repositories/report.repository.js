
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
    report.apiResponse = row.api_response;
  }

  return report;
}

export async function createReport({
  user,
  fullName,
  birthDate,
  birthTime,
  placeOfBirth,
  timezone,
  apiResponse
}) {
  const result = await getDatabase().query(
    `INSERT INTO reports (
      user_id, full_name, birth_date, birth_time,
      place_of_birth, timezone, api_response
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING *`,
    [
      user,
      fullName,
      birthDate,
      birthTime,
      placeOfBirth,
      timezone,
      JSON.stringify(apiResponse)
    ]
  );

  return mapReport(result.rows[0]);
}

export async function findReportsForUser(userId) {
  const result = await getDatabase().query(
    `SELECT * FROM reports
     WHERE user_id = $1
     ORDER BY created_at DESC, id DESC`,
    [userId]
  );

  return result.rows.map(row => mapReport(row, false));
}

export async function findReportForUser(reportId, userId) {
  const result = await getDatabase().query(
    `SELECT * FROM reports
     WHERE id = $1 AND user_id = $2`,
    [reportId, userId]
  );

  return mapReport(result.rows[0]);
}
