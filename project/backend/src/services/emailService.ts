import dotenv from "dotenv";
dotenv.config();

import nodemailer from "nodemailer";

// ================================
//  SMTP CONFIG
// ================================
const smtpHost = process.env.SMTP_HOST;
const smtpPort = process.env.SMTP_PORT
  ? parseInt(process.env.SMTP_PORT, 10)
  : 587;
const smtpUser = process.env.SMTP_USER;
const smtpPass = process.env.SMTP_PASS;
const emailFrom = process.env.EMAIL_FROM;

// Debug (safe)
console.log("SMTP Config:", {
  SMTP_HOST: smtpHost,
  SMTP_PORT: smtpPort,
  SMTP_USER: smtpUser,
  SMTP_PASS: smtpPass ? "[REDACTED]" : undefined,
  EMAIL_FROM: emailFrom,
});

// ================================
//  TRANSPORTER
// ================================
const transporter = nodemailer.createTransport({
  host: smtpHost,
  port: smtpPort,
  secure: smtpPort === 465, // SSL only for 465
  auth: {
    user: smtpUser,
    pass: smtpPass,
  },
});

// Verify email server on startup
if (smtpHost && smtpUser && smtpPass) {
  transporter.verify((err) => {
    if (err) {
      console.error("❌ Email transporter error:", err);
    } else {
      console.log("📧 Email server ready.");
    }
  });
} else {
  console.warn("⚠️ Email service NOT configured. Set SMTP variables in .env");
}

// ================================
//  BASE SEND EMAIL
// ================================
export const sendEmail = async (
  to: string,
  subject: string,
  html: string,
): Promise<void> => {
  if (!smtpHost || !smtpUser || !smtpPass || !emailFrom) {
    console.error(`❌ Email NOT sent to ${to}: SMTP not configured`);
    return;
  }

  try {
    await transporter.sendMail({
      from: emailFrom,
      to,
      subject,
      html,
    });
    console.log(`📧 Email sent → ${to}`);
  } catch (error) {
    console.error(`❌ Failed to send email to ${to}:`, error);
  }
};

const getFrontendOrigin = () =>
  process.env.FRONTEND_URL?.split(",")[0]?.trim() || "http://localhost:5173";

// ================================
//  EMAIL TEMPLATE WRAPPER
// ================================
const wrapTemplate = (title: string, message: string): string => `
<div style="font-family:Arial, sans-serif; max-width:600px; margin:auto; padding:20px; border:1px solid #eee; border-radius:8px;">
  <h2 style="color:#0d6efd;">${title}</h2>
  <div style="font-size:15px; color:#333;">
    ${message}
  </div>
  <br/>
  <p style="color:#888; font-size:12px;">This email was sent automatically by TV Repair Kathmandu.</p>
</div>
`;

// ================================
//  PASSWORD RESET EMAIL
// ================================
export const sendPasswordResetEmail = async (
  email: string,
  token: string,
): Promise<void> => {
  const resetLink = `${getFrontendOrigin()}/reset-password?token=${token}`;

  const html = wrapTemplate(
    "Reset Your Password",
    `
      <p>You requested a password reset.</p>
      <p>Click the link below:</p>
      <p><a href="${resetLink}" style="color:#0d6efd;">Reset Password</a></p>
      <p>This link expires in <b>15 minutes</b>.</p>
    `,
  );

  await sendEmail(email, "Reset Your Password", html);
};

// ================================
//  REPAIR REQUEST — CUSTOMER EMAIL
// ================================
export const sendRepairRequestEmail = async (email: string, request: any) => {
  const html = wrapTemplate(
    "Your Repair Request Was Received ✔",
    `
      <p>Thank you for your repair request!</p>
      <p><b>Name:</b> ${request.userName}</p>
      <p><b>Brand:</b> ${request.brand}</p>
      <p><b>TV Type:</b> ${request.tvType}</p>
      <p><b>Issue:</b> ${request.issueDescription}</p>
    `,
  );

  await sendEmail(email, "Repair Request Received ✔", html);
};

// ================================
//  REPAIR REQUEST — ADMIN ALERT
// ================================
export const sendAdminRepairAlert = async (request: any) => {
  const adminEmail = "tvrepairkathmandu@gmail.com";

  const html = wrapTemplate(
    "New Repair Request Submitted",
    `
      <p><b>Name:</b> ${request.userName}</p>
      <p><b>Phone:</b> ${request.contactNumber}</p>
      <p><b>Brand:</b> ${request.brand}</p>
      <p><b>Issue:</b> ${request.issueDescription}</p>
    `,
  );

  await sendEmail(adminEmail, "🔧 New Repair Request", html);
};

// ================================
//  REPAIR STATUS UPDATE — CUSTOMER EMAIL
// ================================
export const sendRepairStatusUpdateEmail = async (
  email: string,
  request: {
    userName?: string;
    status: string;
    adminNotes?: string;
    brand?: string;
    model?: string;
    id?: string;
  },
) => {
  const trackLink = `${getFrontendOrigin()}/track`;

  const html = wrapTemplate(
    "Your Repair Status Was Updated",
    `
      <p>Hello ${request.userName || "there"},</p>
      <p>Your repair request${request.id ? ` (<b>${request.id}</b>)` : ""} has a new status: <b>${request.status}</b>.</p>
      ${request.brand ? `<p><b>Device:</b> ${request.brand} ${request.model || ""}</p>` : ""}
      ${request.adminNotes ? `<p><b>Note from technician:</b> ${request.adminNotes}</p>` : ""}
      <p>You can review the latest details or share updates at the link below.</p>
      <p><a href="${trackLink}" style="color:#0d6efd;">Track my repair</a></p>
    `,
  );

  await sendEmail(email, "Your repair status changed", html);
};

// ================================
//  CONTACT FORM EMAILS
// ================================
export const sendContactConfirmation = async (email: string, name: string) => {
  const html = wrapTemplate(
    "We Received Your Message",
    `
      <p>Hello ${name},</p>
      <p>We received your message and will reply shortly.</p>
    `,
  );

  await sendEmail(email, "Your Message Was Received ✔", html);
};

export const sendAdminContactAlert = async (data: any) => {
  const adminEmail = "tvrepairkathmandu@gmail.com";

  const html = wrapTemplate(
    "📨 New Contact Message",
    `
      <p><b>Name:</b> ${data.name}</p>
      <p><b>Email:</b> ${data.email}</p>
      <p><b>Phone:</b> ${data.phone}</p>
      <p><b>Message:</b></p>
      <p>${data.message}</p>
    `,
  );

  await sendEmail(adminEmail, "📨 New Contact Form Submission", html);
};

// ================================
//  BULK EMAIL
// ================================
export const sendBulkEmail = async (
  recipients: string[],
  subject: string,
  html: string,
): Promise<void> => {
  const jobs = recipients.map((to) => sendEmail(to, subject, html));
  await Promise.allSettled(jobs);
  console.log(`📢 Bulk email finished → ${recipients.length} recipients`);
};
