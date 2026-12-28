import express from "express";
import { gamesRouter } from "./games_route";
import { healthRouter } from "./health_check_router";
import { playersRouter } from "./players_route";
import { statsRouter } from "./stats_route.ts";

export const router = express.Router();

router.use("/games", gamesRouter);
router.use("/health", healthRouter);
router.use("/players", playersRouter);
router.use("/stats", statsRouter);
