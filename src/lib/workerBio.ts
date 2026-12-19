export type WorkerAvailability = "available" | "busy";

const RATE_LINE_REGEX = /^Starting Rate:\s*(.+)$/i;
const AVAILABILITY_LINE_REGEX = /^Availability:\s*(.+)$/i;
const TIMINGS_LINE_REGEX = /^Timings:\s*(.+)$/i;
const PARTNER_LINE_REGEX = /^Partner:\s*(.+)$/i;
const VOUCH_LINE_REGEX = /^Vouch:\s*(.+)$/i;

export interface WorkerPartnerInfo {
  name: string;
  phone: string;
}

export interface ParsedWorkerBio {
  visitingCharge: string | null;
  availability: WorkerAvailability;
  timings: string | null;
  partner: WorkerPartnerInfo | null;
  vouchNote: string | null;
  cleanBio: string;
}

function parsePartnerValue(raw: string): WorkerPartnerInfo | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const parts = trimmed.split("|").map((p) => p.trim());
  if (parts.length < 2) return null;
  const name = parts[0].slice(0, 60);
  const phone = parts[1].replace(/\D/g, "").slice(-10);
  if (!name || phone.length !== 10) return null;
  return { name, phone };
}

export function parseWorkerBio(rawBio?: string | null): ParsedWorkerBio {
  if (!rawBio) {
    return {
      visitingCharge: null,
      availability: "available",
      timings: null,
      partner: null,
      vouchNote: null,
      cleanBio: "",
    };
  }

  const lines = rawBio.split(/\r?\n/);
  let visitingCharge: string | null = null;
  let availability: WorkerAvailability = "available";
  let timings: string | null = null;
  let partner: WorkerPartnerInfo | null = null;
  let vouchNote: string | null = null;

  let index = 0;
  while (index < lines.length) {
    const trimmed = lines[index].trim();
    if (!trimmed) {
      index += 1;
      continue;
    }

    const rateMatch = trimmed.match(RATE_LINE_REGEX);
    if (rateMatch && !visitingCharge) {
      visitingCharge = rateMatch[1].trim() || null;
      index += 1;
      continue;
    }

    const availMatch = trimmed.match(AVAILABILITY_LINE_REGEX);
    if (availMatch) {
      const val = availMatch[1].trim().toLowerCase();
      availability = val.startsWith("busy") ? "busy" : "available";
      index += 1;
      continue;
    }

    const timingsMatch = trimmed.match(TIMINGS_LINE_REGEX);
    if (timingsMatch && !timings) {
      timings = timingsMatch[1].trim() || null;
      index += 1;
      continue;
    }

    const partnerMatch = trimmed.match(PARTNER_LINE_REGEX);
    if (partnerMatch && !partner) {
      partner = parsePartnerValue(partnerMatch[1]);
      index += 1;
      continue;
    }

    const vouchMatch = trimmed.match(VOUCH_LINE_REGEX);
    if (vouchMatch && !vouchNote) {
      vouchNote = vouchMatch[1].trim().slice(0, 80) || null;
      index += 1;
      continue;
    }

    break;
  }

  const cleanBio = lines.slice(index).join("\n").trim();

  return {
    visitingCharge,
    availability,
    timings,
    partner,
    vouchNote,
    cleanBio,
  };
}

export function composeWorkerBio(
  rawBio?: string | null,
  visitingCharge?: string | null,
  options?: {
    availability?: WorkerAvailability | null;
    timings?: string | null;
    partnerName?: string | null;
    partnerPhone?: string | null;
    vouchNote?: string | null;
  }
): string | null {
  const parsed = parseWorkerBio(rawBio);
  const charge = visitingCharge?.trim() || "";
  const body = parsed.cleanBio;

  const availability =
    options?.availability !== undefined
      ? options.availability || "available"
      : parsed.availability;
  const timings =
    options?.timings !== undefined ? options.timings?.trim() || "" : parsed.timings || "";

  let partner: WorkerPartnerInfo | null = parsed.partner;
  if (options?.partnerName !== undefined || options?.partnerPhone !== undefined) {
    const pName = (options?.partnerName ?? "").trim().slice(0, 60);
    const pPhone = (options?.partnerPhone ?? "").replace(/\D/g, "").slice(-10);
    partner = pName && pPhone.length === 10 ? { name: pName, phone: pPhone } : null;
  }

  const vouchNote =
    options?.vouchNote !== undefined
      ? (options.vouchNote || "").trim().slice(0, 80)
      : parsed.vouchNote || "";

  const headers: string[] = [];
  if (charge) {
    headers.push(`Starting Rate: ${charge}`);
  }
  if (availability === "busy") {
    headers.push("Availability: Busy");
  }
  if (timings) {
    headers.push(`Timings: ${timings}`);
  }
  if (partner) {
    headers.push(`Partner: ${partner.name} | ${partner.phone}`);
  }
  if (vouchNote) {
    headers.push(`Vouch: ${vouchNote}`);
  }

  if (headers.length > 0 && body) {
    return `${headers.join("\n")}\n\n${body}`;
  }
  if (headers.length > 0) {
    return headers.join("\n");
  }
  return body || null;
}
