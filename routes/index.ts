import express from "express";
import { gamesRouter } from "./games_route";
import { playersRouter } from "./players_route";
import { statsRouter } from "./stats_route.ts";

export const router = express.Router();

router.use("/games", gamesRouter);
router.use("/players", playersRouter);
router.use("/stats", statsRouter);
