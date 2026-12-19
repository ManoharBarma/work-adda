"use server";

import crypto from "crypto";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  clearWorkerSession,
  createWorkerMagicToken,
  getWorkerSessionId,
  setWorkerSession,
} from "@/lib/workerSession";
import { requireAdmin } from "@/lib/adminAuth";
import { resolveLocalityId } from "@/lib/resolveLocality";
import { sanitizeImageUrl, sanitizeWorkPhotos } from "@/lib/imageValidation";
import { composeWorkerBio, parseWorkerBio } from "@/lib/workerBio";
import {
  hashWorkerPin,
  isValidWorkerPin,
  LINK_REQUEST_MARKER,
  PIN_FAIL_MARKER,
  PIN_STORAGE_PREFIX,
  verifyWorkerPin,
} from "@/lib/workerPin";
import { INDIAN_MOBILE_ERROR, isValidIndianMobile } from "@/lib/whatsapp";

const PIN_LOCK_EXPIRY = new Date("2099-12-31T23:59:59.000Z");

export async function requestWorkerOtp(phoneInput: string) {
  const phone = phoneInput.replace(/\D/g, "").slice(-10);
  if (!isValidIndianMobile(phone)) {
    return {
      success: false,
      error: INDIAN_MOBILE_ERROR,
    };
  }

  const worker = await prisma.worker.findUnique({
    where: { phone },
    select: { id: true, fullName: true },
  });

  if (!worker) {
    return {
      success: false,
      error: "No worker profile found for this number. Please register first.",
    };
  }

  // Rate limit: max 3 OTP requests in 10 minutes per phone
  const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
  const recentCount = await prisma.otpVerification.count({
    where: {
      phone,
      createdAt: { gte: tenMinutesAgo },
      NOT: [
        { otp: { startsWith: PIN_STORAGE_PREFIX } },
        { otp: LINK_REQUEST_MARKER },
        { otp: PIN_FAIL_MARKER },
      ],
    },
  });

  if (recentCount >= 3) {
    return {
      success: false,
      error: "Too many OTP requests. Please wait a few minutes before retrying.",
    };
  }

  const otp = crypto.randomInt(100000, 1000000).toString();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  const record = await prisma.otpVerification.create({
    data: { phone, otp, expiresAt },
  });

  const fast2smsKey = process.env.FAST2SMS_API_KEY;
  if (fast2smsKey) {
    try {
      const response = await fetch("https://www.fast2sms.com/dev/bulkV2", {
        method: "POST",
        headers: {
          authorization: fast2smsKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          route: "otp",
          variables_values: otp,
          numbers: phone,
        }),
      });
      if (!response.ok) {
        await prisma.otpVerification.delete({ where: { id: record.id } }).catch(() => {});
        return {
          success: false,
          error: "Could not send SMS right now. Please try again shortly.",
        };
      }
      return { success: true };
    } catch {
      await prisma.otpVerification.delete({ where: { id: record.id } }).catch(() => {});
      return {
        success: false,
        error: "SMS service unreachable. Please try again shortly.",
      };
    }
  }

  if (process.env.NODE_ENV !== "production") {
    console.info(`[WorkAdda DEV OTP] Phone: ${phone} | OTP: ${otp}`);
    return { success: true, devOtp: otp };
  }

  // Never leak OTPs or leave an unsendable OTP active in production
  await prisma.otpVerification.delete({ where: { id: record.id } }).catch(() => {});
  return {
    success: false,
    error:
      "SMS OTP gateway (FAST2SMS_API_KEY) is not configured yet on this server. Contact Work Adda Admin to update your profile.",
  };
}

export async function verifyWorkerOtp(phoneInput: string, otpInput: string) {
  const phone = phoneInput.replace(/\D/g, "").slice(-10);
  const otp = otpInput.trim();

  if (!isValidIndianMobile(phone) || !/^\d{6}$/.test(otp)) {
    return { success: false, error: "Please enter a valid 10-digit number and 6-digit OTP." };
  }

  const match = await prisma.otpVerification.findFirst({
    where: {
      phone,
      otp,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: "desc" },
  });

  if (!match) {
    return { success: false, error: "Invalid or expired OTP. Please request a new one." };
  }

  const worker = await prisma.worker.findUnique({
    where: { phone },
    select: { id: true },
  });

  if (!worker) {
    return { success: false, error: "Worker account not found." };
  }

  await prisma.otpVerification.deleteMany({
    where: {
      phone,
      NOT: [{ otp: { startsWith: PIN_STORAGE_PREFIX } }],
    },
  });
  await prisma.worker.update({
    where: { id: worker.id },
    data: { mobileVerified: true },
  });

  setWorkerSession(worker.id);
  revalidatePath("/manage");
  return { success: true };
}

export async function checkWorkerPortalAccount(phoneInput: string) {
  const phone = phoneInput.replace(/\D/g, "").slice(-10);
  if (!isValidIndianMobile(phone)) {
    return {
      success: false,
      error: INDIAN_MOBILE_ERROR,
    };
  }

  const worker = await prisma.worker.findUnique({
    where: { phone },
    select: { id: true, fullName: true },
  });

  if (!worker) {
    return { success: true, exists: false, hasPin: false };
  }

  const pinRecord = await prisma.otpVerification.findFirst({
    where: {
      phone,
      otp: { startsWith: PIN_STORAGE_PREFIX },
    },
    select: { id: true },
  });

  return {
    success: true,
    exists: true,
    hasPin: Boolean(pinRecord),
    workerName: worker.fullName,
  };
}

export async function loginWithWorkerPin(phoneInput: string, pinInput: string) {
  const phone = phoneInput.replace(/\D/g, "").slice(-10);
  const pin = pinInput.trim();

  if (!isValidIndianMobile(phone) || !isValidWorkerPin(pin)) {
    return {
      success: false,
      error: "Enter a valid 10-digit mobile number and 4-digit PIN.",
    };
  }

  const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
  const failedAttempts = await prisma.otpVerification.count({
    where: {
      phone,
      otp: PIN_FAIL_MARKER,
      createdAt: { gte: fifteenMinutesAgo },
    },
  });

  if (failedAttempts >= 5) {
    return {
      success: false,
      locked: true,
      error: "Too many wrong PIN attempts. Wait 15 minutes or request a 1-tap WhatsApp link.",
    };
  }

  const [worker, pinRecord] = await Promise.all([
    prisma.worker.findUnique({
      where: { phone },
      select: { id: true },
    }),
    prisma.otpVerification.findFirst({
      where: {
        phone,
        otp: { startsWith: PIN_STORAGE_PREFIX },
      },
      orderBy: { createdAt: "desc" },
      select: { otp: true },
    }),
  ]);

  if (!worker || !pinRecord) {
    return {
      success: false,
      noPin: Boolean(worker && !pinRecord),
      error: worker
        ? "No 4-digit PIN set for this number yet. Request a 1-tap WhatsApp edit link below."
        : "No worker profile found for this number.",
    };
  }

  if (!verifyWorkerPin(pin, pinRecord.otp)) {
    await prisma.otpVerification.create({
      data: {
        phone,
        otp: PIN_FAIL_MARKER,
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      },
    });
    return {
      success: false,
      error: "Incorrect 4-digit PIN. Please check and try again.",
    };
  }

  await prisma.otpVerification.deleteMany({
    where: { phone, otp: PIN_FAIL_MARKER },
  });

  setWorkerSession(worker.id);
  revalidatePath("/manage");
  return { success: true };
}

export async function setOwnWorkerPin(pinInput: string) {
  const workerId = getWorkerSessionId();
  if (!workerId) {
    return { success: false, error: "Session expired. Please log in again." };
  }

  const pin = pinInput.trim();
  if (!isValidWorkerPin(pin)) {
    return { success: false, error: "PIN must be exactly 4 digits (0-9)." };
  }

  const worker = await prisma.worker.findUnique({
    where: { id: workerId },
    select: { phone: true },
  });

  if (!worker) {
    return { success: false, error: "Worker not found." };
  }

  const hashed = hashWorkerPin(pin);
  await prisma.$transaction([
    prisma.otpVerification.deleteMany({
      where: {
        phone: worker.phone,
        OR: [
          { otp: { startsWith: PIN_STORAGE_PREFIX } },
          { otp: PIN_FAIL_MARKER },
        ],
      },
    }),
    prisma.otpVerification.create({
      data: {
        phone: worker.phone,
        otp: hashed,
        expiresAt: PIN_LOCK_EXPIRY,
      },
    }),
  ]);

  revalidatePath("/manage");
  return { success: true };
}

export async function getLoggedInWorker() {
  const workerId = getWorkerSessionId();
  if (!workerId) return null;

  const worker = await prisma.worker.findUnique({
    where: { id: workerId },
    include: {
      locality: true,
      categories: true,
      workPhotos: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!worker) return null;

  const pinRecord = await prisma.otpVerification.findFirst({
    where: {
      phone: worker.phone,
      otp: { startsWith: PIN_STORAGE_PREFIX },
    },
    select: { id: true },
  });

  return {
    ...worker,
    hasPin: Boolean(pinRecord),
  };
}

export async function updateOwnWorkerProfile(formData: FormData) {
  const workerId = getWorkerSessionId();
  if (!workerId) {
    return { success: false, error: "Session expired. Please log in again." };
  }

  const fullName = (formData.get("fullName") as string)?.trim();
  const fullNameTelugu = (formData.get("fullNameTelugu") as string)?.trim() || null;
  const rawWhatsapp = (formData.get("whatsappPhone") as string)?.replace(/\D/g, "").slice(-10);
  const rawLocalityId = formData.get("locality") as string;
  const experienceYears = Math.max(0, parseInt(formData.get("experience") as string) || 0);
  const rawBio = (formData.get("bio") as string) || null;
  const visitingCharge = (formData.get("visitingCharge") as string) || null;
  const rawAvailability = (formData.get("availability") as string) || "available";
  const availability = rawAvailability === "busy" ? "busy" : "available";
  const timings = (formData.get("timings") as string) || null;
  const partnerName = (formData.get("partnerName") as string)?.trim() || "";
  const partnerPhoneRaw = (formData.get("partnerPhone") as string)?.trim() || "";
  const partnerPhoneClean = partnerPhoneRaw.replace(/\D/g, "").slice(-10);
  const vouchNote = (formData.get("vouchNote") as string)?.trim() || "";
  const rawLanguages = formData
    .getAll("languages")
    .map((l) => String(l).trim())
    .filter((l) => ["Telugu", "Hindi", "English"].includes(l));
  const languages = rawLanguages.length > 0 ? Array.from(new Set(rawLanguages)) : ["Telugu"];

  if ((partnerName && !partnerPhoneClean) || (partnerPhoneRaw && !isValidIndianMobile(partnerPhoneClean))) {
    return {
      success: false,
      error: "Helper / Partner needs a valid 10-digit mobile number (or leave both blank).",
    };
  }

  const bio = composeWorkerBio(rawBio, visitingCharge, {
    availability,
    timings,
    partnerName,
    partnerPhone: partnerPhoneClean,
    vouchNote,
  });
  const profilePhotoUrl = sanitizeImageUrl(formData.get("profilePhotoUrl") as string | null);
  const workPhotos = sanitizeWorkPhotos(formData.getAll("workPhotos"));

  if (!fullName) {
    return { success: false, error: "Full name is required." };
  }

  if (rawWhatsapp && !isValidIndianMobile(rawWhatsapp)) {
    return {
      success: false,
      error: INDIAN_MOBILE_ERROR,
    };
  }

  const existing = await prisma.worker.findUnique({
    where: { id: workerId },
    select: { phone: true },
  });

  if (!existing) {
    return { success: false, error: "Worker not found." };
  }

  const localityId = await resolveLocalityId(rawLocalityId);

  await prisma.worker.update({
    where: { id: workerId },
    data: {
      fullName,
      fullNameTelugu,
      whatsappPhone: rawWhatsapp || existing.phone,
      localityId,
      experienceYears,
      languages,
      bio,
      profilePhotoUrl,
      workPhotos: {
        deleteMany: {},
        create: workPhotos.map((photoUrl) => ({ photoUrl })),
      },
    },
  });

  revalidatePath("/", "layout");
  return { success: true };
}

export async function toggleOwnAvailability() {
  const workerId = getWorkerSessionId();
  if (!workerId) {
    return { success: false, error: "Session expired. Please log in again." };
  }

  const worker = await prisma.worker.findUnique({
    where: { id: workerId },
    select: { bio: true },
  });

  if (!worker) {
    return { success: false, error: "Worker not found." };
  }

  const parsed = parseWorkerBio(worker.bio);
  const nextAvailability = parsed.availability === "busy" ? "available" : "busy";
  const nextBio = composeWorkerBio(parsed.cleanBio, parsed.visitingCharge, {
    availability: nextAvailability,
    timings: parsed.timings,
    partnerName: parsed.partner?.name ?? "",
    partnerPhone: parsed.partner?.phone ?? "",
    vouchNote: parsed.vouchNote ?? "",
  });

  await prisma.worker.update({
    where: { id: workerId },
    data: { bio: nextBio },
  });

  revalidatePath("/", "layout");
  return { success: true, availability: nextAvailability };
}

export async function toggleOwnVisibility() {
  const workerId = getWorkerSessionId();
  if (!workerId) {
    return { success: false, error: "Session expired. Please log in again." };
  }

  const worker = await prisma.worker.findUnique({
    where: { id: workerId },
    select: { status: true },
  });

  if (!worker) {
    return { success: false, error: "Worker not found." };
  }

  if (worker.status !== "APPROVED" && worker.status !== "INACTIVE") {
    return {
      success: false,
      error: "Only approved profiles can be paused or resumed.",
    };
  }

  const nextStatus = worker.status === "APPROVED" ? "INACTIVE" : "APPROVED";

  await prisma.worker.update({
    where: { id: workerId },
    data: { status: nextStatus },
  });

  revalidatePath("/", "layout");
  return { success: true, status: nextStatus };
}

export async function requestFreeMagicLink(phoneInput: string) {
  const phone = phoneInput.replace(/\D/g, "").slice(-10);
  if (!isValidIndianMobile(phone)) {
    return {
      success: false,
      error: INDIAN_MOBILE_ERROR,
    };
  }

  const worker = await prisma.worker.findUnique({
    where: { phone },
    select: { id: true, fullName: true },
  });

  if (!worker) {
    return {
      success: false,
      notRegistered: true,
      error: "No worker profile found for this mobile number. Please register free first.",
    };
  }

  const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
  const existingRecent = await prisma.otpVerification.findFirst({
    where: {
      phone,
      otp: "LINK_REQ",
      createdAt: { gte: tenMinutesAgo },
    },
    select: { id: true },
  });

  if (!existingRecent) {
    await prisma.otpVerification.create({
      data: {
        phone,
        otp: "LINK_REQ",
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });
    revalidatePath("/admin");
  }

  return {
    success: true,
    workerName: worker.fullName,
    alreadyQueued: Boolean(existingRecent),
  };
}

export async function getPendingEditLinkRequestsForAdmin() {
  requireAdmin();

  const requests = await prisma.otpVerification.findMany({
    where: {
      otp: "LINK_REQ",
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  if (requests.length === 0) return [];

  const uniquePhones = Array.from(new Set(requests.map((r) => r.phone)));
  const workers = await prisma.worker.findMany({
    where: { phone: { in: uniquePhones } },
    select: {
      id: true,
      fullName: true,
      phone: true,
      whatsappPhone: true,
      status: true,
    },
  });

  const workerByPhone = new Map(workers.map((w) => [w.phone, w]));
  const seenPhones = new Set<string>();

  return requests
    .filter((req) => {
      if (seenPhones.has(req.phone)) return false;
      seenPhones.add(req.phone);
      return workerByPhone.has(req.phone);
    })
    .map((req) => {
      const w = workerByPhone.get(req.phone)!;
      const token = createWorkerMagicToken(w.id);
      return {
        requestId: req.id,
        phone: req.phone,
        createdAt: req.createdAt,
        workerId: w.id,
        workerName: w.fullName,
        whatsappPhone: w.whatsappPhone || w.phone,
        status: w.status,
        magicPath: `/api/worker/magic-login?token=${encodeURIComponent(token)}`,
      };
    });
}

export async function dismissEditLinkRequest(phoneInput: string) {
  requireAdmin();
  const phone = phoneInput.replace(/\D/g, "").slice(-10);
  await prisma.otpVerification.deleteMany({
    where: { phone, otp: "LINK_REQ" },
  });
  revalidatePath("/admin");
  return { success: true };
}

export async function getOwnEditLinkPath() {
  const workerId = getWorkerSessionId();
  if (!workerId) return { success: false, error: "Not logged in." };
  const token = createWorkerMagicToken(workerId);
  return {
    success: true,
    path: `/api/worker/magic-login?token=${encodeURIComponent(token)}`,
  };
}

export async function generateWorkerEditLink(workerId: string) {
  requireAdmin();

  const worker = await prisma.worker.findUnique({
    where: { id: workerId },
    select: { id: true, fullName: true, phone: true, whatsappPhone: true },
  });

  if (!worker) {
    return { success: false, error: "Worker not found." };
  }

  const token = createWorkerMagicToken(worker.id);
  return {
    success: true,
    path: `/api/worker/magic-login?token=${encodeURIComponent(token)}`,
    workerName: worker.fullName,
    phone: worker.whatsappPhone || worker.phone,
  };
}

export async function logoutWorker() {
  clearWorkerSession();
  revalidatePath("/manage");
  return { success: true };
}
