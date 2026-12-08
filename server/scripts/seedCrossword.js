import "dotenv/config";
import mongoose from "mongoose";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { path } from "node:path";

import connectDB from "../config/db.js";
import CrosswordPuzzle from "../models/crossword/CrosswordPuzzle.js";
