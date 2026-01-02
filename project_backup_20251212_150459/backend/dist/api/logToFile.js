import fs from "fs/promises";
export async function logToFile(message) {
    const logMessage = `${new Date().toISOString()} - ${message}\n`;
    await fs.appendFile("/tmp/rucg-error.log", logMessage);
}
//# sourceMappingURL=logToFile.js.map