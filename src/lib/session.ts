"use server";

import { cookies } from "next/headers";
import { User } from "@/lib/definitions";

const SESSION_COOKIE_NAME = "session";

async function createSession(user: User, token: string) {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const sessionData = JSON.stringify({ user, token, expiresAt });

  cookies().set(SESSION_COOKIE_NAME, sessionData, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    expires: expiresAt,
    sameSite: "lax",
    path: "/",
  });
}

async function getSession() {
  const cookie = cookies().get(SESSION_COOKIE_NAME)?.value;
  if (!cookie) return null;

  try {
    const session = JSON.parse(cookie);
    if (new Date(session.expiresAt) < new Date()) {
      return null;
    }
    return session;
  } catch (error) {
    return null;
  }
}

async function deleteSession() {
  cookies().delete(SESSION_COOKIE_NAME);
}

export { createSession, getSession, deleteSession };
