// Allow 5-prefixed dummy test numbers alongside standard 7/8/9 Indian mobile prefixes.
export const INDIAN_MOBILE_REGEX = /^[5789]\d{9}$/;
export const INDIAN_MOBILE_PATTERN = "^[5789]\\d{9}$";
export const INDIAN_MOBILE_INPUT_TITLE =
  "Phone number must be 10 digits starting with 5, 7, 8, or 9";
export const INDIAN_MOBILE_ERROR =
  "Enter a valid 10-digit mobile number starting with 5, 7, 8, or 9.";

export function cleanIndianPhone(phone: string): string {
  return phone.replace(/\D/g, "").slice(-10);
}

export function isValidIndianMobile(phone: string): boolean {
  return INDIAN_MOBILE_REGEX.test(phone.trim());
}

export function formatIndianPhone(phone: string): string {
  const clean = cleanIndianPhone(phone);
  return clean.length === 10 ? `${clean.slice(0, 5)} ${clean.slice(5)}` : phone;
}

export function buildWorkerWhatsAppUrl({
  phone,
  whatsappPhone,
  workerName,
  category,
  locality,
}: {
  phone: string;
  whatsappPhone?: string | null;
  workerName: string;
  category?: string;
  locality?: string;
}): string {
  const cleanWa = cleanIndianPhone(whatsappPhone || phone);
  const tradeText = category?.trim() ? ` (${category.trim()})` : "";
  const areaHint = locality?.trim() ? ` in ${locality.trim()}` : "";
  const message =
    `Hi ${workerName}, I found your${tradeText} profile on Work Adda Sircilla${areaHint}. Are you available for work?\n` +
    `నమస్తే ${workerName} గారు, Work Adda సిరిసిల్లలో మీ ప్రొఫైల్ చూశాను. మీరు పనికి అందుబాటులో ఉన్నారా?\n` +
    `(My area / నా ప్రాంతం: )`;

  return `https://wa.me/91${cleanWa}?text=${encodeURIComponent(message)}`;
}

export function buildSuggestWorkerWhatsAppUrl(categoryTitle?: string, areaName?: string): string {
  const supportPhone = (process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP || "").replace(/\D/g, "").slice(-10);
  const trade = categoryTitle ? ` (${categoryTitle})` : "";
  const area = areaName ? ` in ${areaName}` : " in Sircilla";
  const text = `Hi Work Adda Admin, I want to suggest a local worker${trade}${area}:\nName:\nPhone:`;
  if (supportPhone.length === 10) {
    return `https://wa.me/91${supportPhone}?text=${encodeURIComponent(text)}`;
  }
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
