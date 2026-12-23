import { NextRequest, NextResponse } from "next/server";
import { getSiteSettings, updateSiteSettings } from "@/db/queries";
import { handleApiError, requireAdmin } from "@/lib/api-utils";
import type { SiteSettings } from "@/types";

export async function GET() {
  try {
    const settings = await getSiteSettings();
    return NextResponse.json({ settings });
  } catch (error) {
    return handleApiError(error, "Failed to load site settings");
  }
}

export async function PUT(req: NextRequest) {
  const authErr = await requireAdmin();
  if (authErr) return authErr;

  try {
    const body = (await req.json()) as Partial<SiteSettings>;
    const settings = await updateSiteSettings(body);
    return NextResponse.json({ settings });
  } catch (error) {
    return handleApiError(error, "Failed to update site settings");
  }
}
