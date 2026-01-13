import nodemailer from "nodemailer";
import { decryptPayload } from "./crypto.js";

export default async function handler(req, res) {

  console.log("API HIT");
  try {
    /* ========== METHOD CHECK ========== */
    if (req.method !== "POST") {
      return res.status(405).json({
        success: false,
        error: "Only POST requests allowed"
      });
    }

    /* ========== DECRYPT ========== */
    const { encryptedPayload } = req.body || {};
    if (!encryptedPayload) {
      throw new Error("encryptedPayload missing");
    }

    const data = decryptPayload(encryptedPayload);

    /* ========== REQUIRED FIELDS ========== */
    const {
      to,
      from,
      subject,
      smtpUser,
      smtpPassword,
      text,
      html
    } = data;

    if (!to) throw new Error("Field 'to' is compulsory");
    if (!from) throw new Error("Field 'from' is compulsory");
    if (!subject) throw new Error("Field 'subject' is compulsory");
    if (!smtpUser) throw new Error("Field 'smtpUser' is compulsory");
    if (!smtpPassword) throw new Error("Field 'smtpPassword' is compulsory");

    if (!text && !html) {
      throw new Error("Either 'text' or 'html' must be provided");
    }

    /* ========== SMTP TRANSPORT ========== */
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: smtpUser,
        pass: smtpPassword
      }
    });

    /* ========== EMAIL OBJECT ========== */
    const mailOptions = {
      from,
      to,
      subject,
      text,
      html,
      cc: data.cc,
      bcc: data.bcc,
      replyTo: data.replyTo,
      attachments: []
    };

    /* ========== ATTACHMENTS (OPTIONAL) ========== */
    if (Array.isArray(data.attachments)) {
      data.attachments.forEach((file, index) => {
        if (!file.fileName || !file.fileBase64) {
          throw new Error(
            `Attachment at index ${index} is invalid`
          );
        }

        mailOptions.attachments.push({
          filename: file.fileName,
          content: Buffer.from(file.fileBase64, "base64")
        });
      });
    }

    /* ========== SEND EMAIL ========== */
    await transporter.sendMail(mailOptions);

    return res.status(200).json({
      success: true,
      message: "Email sent successfully"
    });

  } catch (err) {
    console.error("EMAIL ERROR:", err.message);

    return res.status(500).json({
      success: false,
      error: err.message
    });
  }
}
