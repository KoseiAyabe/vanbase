import "server-only";
import { NextResponse } from "next/server";
import type { User } from "@supabase/supabase-js";
import { supabaseAdmin } from "@/lib/supabase/server";

/**
 * Helpers shared by the Route Handlers in app/api.
 *
 * Every route that acts for the signed-in user starts with getUserFromRequest(), then uses
 * supabaseAdmin with queries limited to that user's id. Errors are returned as
 * { message } with a Japanese message that is safe to show; details stay in the server log.
 */

/** The user behind the request's Bearer token, or null when it is missing or invalid */
export async function getUserFromRequest(
  request: Request,
): Promise<User | null> {
  const [type, token] = request.headers.get("authorization")?.split(" ") ?? [];
  if (type !== "Bearer" || !token) return null;

  const { data, error } = await supabaseAdmin.auth.getUser(token);
  return error ? null : data.user;
}

/** The JSON body as an object, or {} when the body is missing or not JSON */
export async function readJsonBody(
  request: Request,
): Promise<Record<string, unknown>> {
  const body: unknown = await request.json().catch(() => null);
  return body && typeof body === "object" && !Array.isArray(body)
    ? (body as Record<string, unknown>)
    : {};
}

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_PATTERN.test(value);
}

/** A timestamp string as returned by PostgREST, used in pagination cursors */
export function isTimestamp(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}T[\d:.]+(Z|[+-]\d{2}:\d{2})$/.test(value)
  );
}

export function jsonError(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

export function unauthorized() {
  return jsonError("ログインが必要です。", 401);
}

/** Logs the real error on the server and returns a general message to the client */
export function serverError(context: string, error: unknown) {
  console.error(`${context}:`, error);
  return jsonError(
    "サーバーでエラーが発生しました。時間をおいて再度お試しください。",
    500,
  );
}
