import crypto from "crypto";

const SECRET_KEY = process.env.SECRET_KEY;

if (!SECRET_KEY || SECRET_KEY.length !== 16) {
  throw new Error("SECRET_KEY must be exactly 16 characters");
}

export function decryptPayload(encryptedPayload) {
  try {
    const decipher = crypto.createDecipheriv(
      "aes-128-ecb",
      Buffer.from(SECRET_KEY),
      null
    );

    let decrypted = decipher.update(encryptedPayload, "base64", "utf8");
    decrypted += decipher.final("utf8");

    return JSON.parse(decrypted);
  } catch (err) {
    throw new Error("Decryption failed: " + err.message);
  }
}
