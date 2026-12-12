export type WorkerAvailability = "available" | "busy";

const RATE_LINE_REGEX = /^Starting Rate:\s*(.+)$/i;
const AVAILABILITY_LINE_REGEX = /^Availability:\s*(.+)$/i;
const TIMINGS_LINE_REGEX = /^Timings:\s*(.+)$/i;

export interface ParsedWorkerBio {
  visitingCharge: string | null;
  availability: WorkerAvailability;
  timings: string | null;
  cleanBio: string;
}

export function parseWorkerBio(rawBio?: string | null): ParsedWorkerBio {
  if (!rawBio) {
    return {
      visitingCharge: null,
      availability: "available",
      timings: null,
      cleanBio: "",
    };
  }

  const lines = rawBio.split(/\r?\n/);
  let visitingCharge: string | null = null;
  let availability: WorkerAvailability = "available";
  let timings: string | null = null;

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

    break;
  }

  const cleanBio = lines.slice(index).join("\n").trim();

  return {
    visitingCharge,
    availability,
    timings,
    cleanBio,
  };
}

export function composeWorkerBio(
  rawBio?: string | null,
  visitingCharge?: string | null,
  options?: {
    availability?: WorkerAvailability | null;
    timings?: string | null;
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

  if (headers.length > 0 && body) {
    return `${headers.join("\n")}\n\n${body}`;
  }
  if (headers.length > 0) {
    return headers.join("\n");
  }
  return body || null;
}
