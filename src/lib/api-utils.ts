import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { isAdminAuthenticated } from "./auth";

export async function requireAdmin(): Promise<NextResponse | null> {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json(
      { error: "Unauthorized. Admin authentication required." },
      { status: 401 }
    );
  }
  return null;
}

export function handleApiError(error: unknown, fallbackMessage = "Internal server error") {
  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        error: error.issues[0]?.message ?? "Validation error",
        details: error.issues,
      },
      { status: 400 }
    );
  }
  console.error("[API Error]", error);
  const message = error instanceof Error ? error.message : fallbackMessage;
  return NextResponse.json({ error: message }, { status: 500 });
}
