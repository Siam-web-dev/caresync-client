"use client";

import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

function pickSingleUrl(raw, fallback = "http://localhost:3000") {
  const first = String(raw || "")
    .split(",")
    .map((u) => u.trim().replace(/\/+$/, ""))
    .find(Boolean);
  return first || fallback;
}

export const authClient = createAuthClient({
  baseURL:
    typeof window !== "undefined"
      ? window.location.origin
      : pickSingleUrl(process.env.NEXT_PUBLIC_APP_URL),
  plugins: [jwtClient()],
});

export const { signIn, signUp, signOut, useSession } = authClient;

let cachedToken = { value: null, exp: 0 };

export async function getAuthToken({ forceRefresh = false } = {}) {
  const now = Date.now();
  if (!forceRefresh && cachedToken.value && cachedToken.exp > now + 30_000) {
    return cachedToken.value;
  }

  try {
    const res = await authClient.token();
    const token = res?.data?.token || null;
    if (token) {
      let exp = now + 10 * 60 * 1000;
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        if (payload?.exp) exp = payload.exp * 1000;
      } catch {
        // ignore decode error
      }
      cachedToken = { value: token, exp };
    } else {
      cachedToken = { value: null, exp: 0 };
    }
    return token;
  } catch {
    cachedToken = { value: null, exp: 0 };
    return null;
  }
}

export function clearAuthTokenCache() {
  cachedToken = { value: null, exp: 0 };
}
