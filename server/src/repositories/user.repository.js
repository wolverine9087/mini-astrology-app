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

export function findUserByEmail(email) {
  const row = getDatabase()
    .prepare("SELECT id, name, email, password, created_at, updated_at FROM users WHERE email = ?")
    .get(email);
  return mapUser(row);
}

export function findUserById(id) {
  const row = getDatabase()
    .prepare("SELECT id, name, email, password, created_at, updated_at FROM users WHERE id = ?")
    .get(id);
  return mapUser(row);
}

export function createUser({ name, email, password }) {
  const result = getDatabase()
    .prepare("INSERT INTO users (name, email, password) VALUES (?, ?, ?)")
    .run(name, email, password);

  return findUserById(result.lastInsertRowid);
}
