"use server";

import { cookies } from "next/headers";
import { User, SessionPayload } from "@/lib/definitions";

const SESSION_COOKIE_NAME = "session";

export async function createSession(user: User, token: string) {
  const expiresAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000); // 1 year
  const sessionData = JSON.stringify({ user, token });

  cookies().set(SESSION_COOKIE_NAME, sessionData, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    expires: expiresAt,
    sameSite: "lax",
    path: "/",
  });
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookie = cookies().get(SESSION_COOKIE_NAME)?.value;
  if (!cookie) return null;

  try {
    const session = JSON.parse(cookie);
    // No need to manually check expiry, browser handles it.
    return session;
  } catch (error) {
    console.error("Failed to parse session cookie:", error);
    // If parsing fails, the cookie is invalid, delete it.
    await deleteSession();
    return null;
  }
}

export async function deleteSession() {
  cookies().delete(SESSION_COOKIE_NAME, {
    path: "/",
  });
}
