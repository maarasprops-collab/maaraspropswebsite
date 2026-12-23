import type { EnquiryItem } from "@/types";

export function sanitizeWhatsappNumber(rawNumber: string): string {
  return rawNumber.replace(/[^\d]/g, "");
}

export function buildWhatsappUrl(whatsappNumber: string, message: string): string {
  const digits = sanitizeWhatsappNumber(whatsappNumber);
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${digits}?text=${encoded}`;
}

export function buildProductWhatsappMessage(params: {
  productName: string;
  productCode: string;
  quantity: number;
  selectedColor?: string;
  productUrl: string;
}): string {
  const lines = [
    "Hello Maaras Props,",
    "",
    "I would like to enquire about the following wedding decor item:",
    `• Product: ${params.productName}`,
    `• Product Code: ${params.productCode}`,
    `• Quantity: ${params.quantity}`,
  ];
  if (params.selectedColor) {
    lines.push(`• Preferred Finish/Colour: ${params.selectedColor}`);
  }
  lines.push(`• Product Link: ${params.productUrl}`);
  lines.push("", "Please share availability and pricing details.");
  return lines.join("\n");
}

export function buildEnquiryBagWhatsappMessage(params: {
  items: EnquiryItem[];
  customerName?: string;
  phone?: string;
  city?: string;
  eventDate?: string;
  notes?: string;
  siteUrl?: string;
}): string {
  const lines = ["Hello Maaras Props,", "", "I would like to request a quote for the following items:"];

  params.items.forEach((item, index) => {
    const colorSuffix = item.selectedColor ? ` (${item.selectedColor})` : "";
    const urlPart = params.siteUrl ? ` — ${params.siteUrl}/products/${item.slug}` : "";
    lines.push(
      `${index + 1}. ${item.name} [Code: ${item.productCode}]${colorSuffix} × ${item.quantity}${urlPart}`
    );
  });

  if (params.customerName || params.phone || params.city || params.eventDate) {
    lines.push("", "Customer Details:");
    if (params.customerName) lines.push(`• Name: ${params.customerName}`);
    if (params.phone) lines.push(`• Phone: ${params.phone}`);
    if (params.city) lines.push(`• City: ${params.city}`);
    if (params.eventDate) lines.push(`• Event Date: ${params.eventDate}`);
  }

  if (params.notes) {
    lines.push("", `Additional Notes: ${params.notes}`);
  }

  return lines.join("\n");
}
