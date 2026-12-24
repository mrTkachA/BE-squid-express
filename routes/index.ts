import express from "express";
import { gamesRouter } from "./games_route";
import { healthRouter } from "./health_check_router.ts";

export const router = express.Router();

router.use("/games", gamesRouter);
router.use("/health", healthRouter);
