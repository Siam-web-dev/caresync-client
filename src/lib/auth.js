import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins/jwt";
import { nextCookies } from "better-auth/next-js";
import { getAuthDb } from "./mongodb";

function parseUrls(raw) {
  return String(raw || "")
    .split(",")
    .map((u) => u.trim().replace(/\/+$/, ""))
    .filter(Boolean);
}

const authUrls = parseUrls(process.env.BETTER_AUTH_URL);
const appUrls = parseUrls(process.env.NEXT_PUBLIC_APP_URL);
const isProd = process.env.NODE_ENV === "production";
// In production prefer the https/non-localhost URL when comma-separated
const pickPrimary = (list) =>
  (isProd ? list.find((u) => !u.includes("localhost")) : list[0]) ||
  list[0] ||
  "http://localhost:3000";

const appUrl = pickPrimary(authUrls.length ? authUrls : appUrls);

const apiUrl = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1"
).replace(/\/$/, "");

let apiOrigin = "http://localhost:8000";
try {
  apiOrigin = new URL(apiUrl).origin;
} catch {
  apiOrigin = "http://localhost:8000";
}

let authInstancePromise = null;

export async function getAuth() {
  if (!authInstancePromise) {
    authInstancePromise = (async () => {
      const db = await getAuthDb();

      const hasGoogle = Boolean(
        process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      );

      return betterAuth({
        database: mongodbAdapter(db),
        secret: process.env.BETTER_AUTH_SECRET,
        baseURL: appUrl,
        trustedOrigins: [
          ...new Set([appUrl, apiOrigin, ...authUrls, ...appUrls]),
        ],
        emailAndPassword: {
          enabled: true,
          minPasswordLength: 6,
          autoSignIn: true,
        },
        socialProviders: hasGoogle
          ? {
              google: {
                clientId: process.env.GOOGLE_CLIENT_ID,
                clientSecret: process.env.GOOGLE_CLIENT_SECRET,
              },
            }
          : {},
        user: {
          additionalFields: {
            role: {
              type: "string",
              required: false,
              defaultValue: "user",
              input: true,
            },
            status: {
              type: "string",
              required: false,
              defaultValue: "active",
              input: false,
            },
            phone: {
              type: "string",
              required: false,
              defaultValue: "",
              input: true,
            },
            bio: {
              type: "string",
              required: false,
              defaultValue: "",
              input: true,
            },
            address: {
              type: "string",
              required: false,
              defaultValue: "",
              input: true,
            },
          },
        },
        databaseHooks: {
          user: {
            create: {
              before: async (user) => {
                // Security: Public registration must NEVER create an admin.
                const requestedRole = String(user.role || "user").toLowerCase();
                const safeRole =
                  requestedRole === "operator" ? "operator" : "user";
                return {
                  data: {
                    ...user,
                    role: safeRole,
                    status: "active",
                  },
                };
              },
            },
          },
        },
        session: {
          expiresIn: 60 * 60 * 24 * 7, // 7 days
          updateAge: 60 * 60 * 24,
        },
        plugins: [
          jwt({
            jwt: {
              issuer: appUrl,
              audience: appUrl,
              expirationTime: "24h",
              definePayload: ({ user }) => ({
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role || "user",
                status: user.status || "active",
                image: user.image || "",
              }),
            },
          }),
          nextCookies(),
        ],
      });
    })();
  }

  return authInstancePromise;
}
