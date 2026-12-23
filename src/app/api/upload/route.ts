import { NextRequest, NextResponse } from "next/server";
import { handleApiError, requireAdmin } from "@/lib/api-utils";
import { saveUploadedImage } from "@/lib/upload";

export async function POST(req: NextRequest) {
  const authErr = await requireAdmin();
  if (authErr) return authErr;

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }
    const result = await saveUploadedImage(file);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return handleApiError(error, "Image upload failed");
  }
}
