import { statsRepository } from "../../repositories/statsRepository.ts";

export const getAllStatsData = async () => {
  const [players, notReady, activeGame, gameStats, salaryStats] =
    await statsRepository.getAllStats();

  const totalPlayers = parseInt(players.rows[0].total);
  const notReadyCount = parseInt(notReady.rows[0].count);
  const readyCount = totalPlayers - notReadyCount;

  return {
    total_players: totalPlayers,
    ready: readyCount,
    needs_expertise: notReadyCount,
    readiness_rate:
      totalPlayers > 0
        ? ((readyCount / totalPlayers) * 100).toFixed(1) + "%"
        : "0%",
    max_salary: salaryStats.rows[0].max_salary || 0,
    min_salary: salaryStats.rows[0].min_salary || 0,
    active_game: activeGame.rows[0] || null,
    games: gameStats.rows,
  };
};
