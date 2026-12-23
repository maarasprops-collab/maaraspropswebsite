import { NextRequest, NextResponse } from "next/server";
import { query } from "@/db";
import { getEnquiries } from "@/db/queries";
import { handleApiError, requireAdmin } from "@/lib/api-utils";
import { enquirySchema } from "@/lib/validation";

export async function GET() {
  const authErr = await requireAdmin();
  if (authErr) return authErr;

  try {
    const enquiries = await getEnquiries();
    return NextResponse.json({ enquiries });
  } catch (error) {
    return handleApiError(error, "Failed to fetch enquiries");
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = enquirySchema.parse(body);

    const res = await query(
      `INSERT INTO enquiries (
        enquiry_type, customer_name, phone, email, event_date, city, notes, items, status
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,'new')
      RETURNING *`,
      [
        parsed.enquiry_type,
        parsed.customer_name,
        parsed.phone,
        parsed.email || null,
        parsed.event_date || null,
        parsed.city || null,
        parsed.notes || null,
        JSON.stringify(parsed.items),
      ]
    );

    return NextResponse.json({ enquiry: res.rows[0] }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "Failed to submit enquiry");
  }
}
