// Usage: npm run hash-password -- "your-new-password"
// Prints the line to paste into the server .env file. The $ signs are escaped so Next.js reads the hash as-is.
import bcrypt from "bcryptjs";
const pw = process.argv[2];
if (!pw || pw.length < 10) { console.error("Give a password of at least 10 characters."); process.exit(1); }
console.log(`ADMIN_PASSWORD_HASH=${(await bcrypt.hash(pw, 12)).replace(/\$/g, "\\$")}`);
