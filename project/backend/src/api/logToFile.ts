import { Request, Response } from "express";
import fs from "fs/promises";

export async function logToFile(message: string): Promise<void> {
  const logMessage = `${new Date().toISOString()} - ${message}\n`;
  await fs.appendFile("/tmp/rucg-error.log", logMessage);
}
