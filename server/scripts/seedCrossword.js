import "dotenv/config";
import mongoose from "mongoose";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

import connectDB from "../config/db.js";
import CrosswordPuzzle from "../models/crossword/CrosswordPuzzle.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const puzzlesFilePath = path.join(__dirname, "../data/crossword/puzzles.json");

const loadPuzzles = async () => {
  const fileContent = await readFile(puzzlesFilePath, "utf-8");
  return JSON.parse(fileContent);
};
