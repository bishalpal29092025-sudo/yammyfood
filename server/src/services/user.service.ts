
import { pool } from "../config/database.js";

export interface UserProfile {
  clerkUserId: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  imageUrl: string | null;
}

export interface UpdateUserProfile {
  firstName: string;
  lastName: string;
}

export async function upsertUser(profile: UserProfile) {
  const query = `
    INSERT INTO users (
      clerk_user_id,
      email,
      first_name,
      last_name,
      image_url
    )
    VALUES ($1, $2, $3, $4, $5)
    ON CONFLICT (clerk_user_id)
    DO UPDATE SET
      email = EXCLUDED.email,
      first_name = EXCLUDED.first_name,
      last_name = EXCLUDED.last_name,
      image_url = EXCLUDED.image_url,
      updated_at = NOW()
    RETURNING
      clerk_user_id,
      email,
      first_name,
      last_name,
      image_url,
      created_at,
      updated_at;
  `;

  const values = [
    profile.clerkUserId,
    profile.email,
    profile.firstName,
    profile.lastName,
    profile.imageUrl,
  ];

  const result = await pool.query(query, values);

  return result.rows[0];
}

export async function getUserByClerkId(clerkUserId: string) {
  const query = `
    SELECT
      clerk_user_id,
      email,
      first_name,
      last_name,
      image_url,
      created_at,
      updated_at
    FROM users
    WHERE clerk_user_id = $1;
  `;

  const result = await pool.query(query, [clerkUserId]);

  return result.rows[0] ?? null;
}
