import { getDatabase } from "../config/database.js";

function mapUser(row) {
  if (!row) return null;

  return {
    _id: String(row.id),
    name: row.name,
    email: row.email,
    password: row.password,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export async function findUserByEmail(email) {
  const result = await getDatabase().query(
    "SELECT id, name, email, password, created_at, updated_at FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1",
    [email]
  );
  return mapUser(result.rows[0]);
}

export async function findUserById(id) {
  const result = await getDatabase().query(
    "SELECT id, name, email, password, created_at, updated_at FROM users WHERE id = $1 LIMIT 1",
    [id]
  );
  return mapUser(result.rows[0]);
}

export async function createUser({ name, email, password }) {
  const result = await getDatabase().query(
    `INSERT INTO users (name, email, password)
     VALUES ($1, $2, $3)
     RETURNING id, name, email, password, created_at, updated_at`,
    [name, email.toLowerCase().trim(), password]
  );
  return mapUser(result.rows[0]);
}
