import { getGameHistory } from "../utils/gameHistory";
import LoadingScreen from "../components/LoadingScreen";

import { useEffect, useState } from "react";
import { useAuth } from "../context/useAuth";
import api from "../services/api";
import useCrosswordHistory from "../crossword/hooks/useCrosswordHistory";
import SEO from "../components/SEO";

const isUserWinner = (game, user) => {
  if (!game.winner || !user) return false;

  const player = game.players?.find(
    (player) => String(player.user?._id || player.user) === String(user._id),
  );

  const userSymbol = player?.symbol || game.playerSymbol;

  return userSymbol === game.winner;
};
const History = () => {
  const { user, loading: authLoading } = useAuth();
  const [history, setHistory] = useState([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const { crosswordHistory, loading: crosswordLoading } = useCrosswordHistory(
    Boolean(user && !authLoading),
  );

  const activities = [
    ...history.map((game) => ({
      ...game,
      activityType: "game",
      activityDate: game.date || game.createdAt,
    })),

    ...crosswordHistory.map((puzzle) => ({
      ...puzzle,
      activityType: "crossword",
      activityDate: puzzle.createdAt,
    })),
  ].sort(
    (a, b) =>
      new Date(b.activityDate).getTime() - new Date(a.activityDate).getTime(),
  );

  const filteredActivities = activities.filter((activity) => {
    if (activeFilter === "all") return true;

    if (activeFilter === "crossword") {
      return activity.activityType === "crossword";
    }

    const isUltimate =
      activity.activityType === "game" &&
      activity.board?.length === 9 &&
      activity.board[0]?.length === 9;

    if (activeFilter === "ultimate") return isUltimate;

    return activity.activityType === "game" && !isUltimate;
  });

  const searchedActivities = filteredActivities.filter((activity) => {
    const searchValue = searchTerm.toLowerCase();

    const activityName =
      activity.activityType === "crossword"
        ? `Crossword Puzzle ${activity.puzzleNumber}`
        : activity.board?.length === 9 && activity.board[0]?.length === 9
          ? "Ultimate Tic Tac Toe"
          : "Tic Tac Toe";

    const searchableText = [
      activityName,
      activity.gameMode,
      activity.winner,
      activity.aiDifficulty,
      activity.puzzleNumber,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return searchableText.includes(searchValue);
  });

  const totalGames = history.length;
  const totalWins = user
    ? history.filter((game) => isUserWinner(game, user)).length
    : 0;
  const totalPuzzles = crosswordHistory.length;

  const totalRegularGames = history.filter(
    (game) => !(game.board?.length === 9 && game.board[0]?.length === 9),
  ).length;

  const totalUltimateGames = history.length - totalRegularGames;

  useEffect(() => {
    if (authLoading) return;

    const fetchHistory = async () => {
      try {
        if (user) {
          const [gamesResponse, ultimateGamesResponse] =
            await Promise.allSettled([
              api.get("/games"),
              api.get("/ultimate-game-history"),
            ]);

          if (gamesResponse.status === "rejected") {
            throw gamesResponse.reason;
          }

          const games = gamesResponse.value.data.games || [];

          const ultimateGames =
            ultimateGamesResponse.status === "fulfilled"
              ? ultimateGamesResponse.value.data.history || []
              : [];

          setHistory([...games, ...ultimateGames]);
        } else {
          setHistory(getGameHistory());
        }
      } catch (error) {
        console.error("Error fetching game history:", error);
        setHistory([]);
      }
    };
    fetchHistory();
  }, [user, authLoading]);

  if (authLoading || crosswordLoading) {
    return (
      <>
        <SEO
          title="Game History | HavenPlay"
          description="View your completed games, matches, and crossword puzzles on HavenPlay"
          noindex={true}
        />
        <LoadingScreen message="Loading your gaming activity..." />;
      </>
    );
  }
  return (
    <div className="min-h-screen bg-gray-950 text-white px-4 py-8">
      <SEO
        title="Game History | HavenPlay"
        description="View your completed games, matches, and crossword puzzles on HavenPlay"
        noindex={true}
      />
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Game Activity</h1>
          <p className="text-gray-400 text-sm">
            Your gaming journey, all in one place.
          </p>
        </div>

        {activeFilter !== "all" && (
          <div className="flex justify-center mb-6">
            <input
              type="text"
              value={searchTerm}
              placeholder="Search activities"
              onChange={(event) => setSearchTerm(event.target.value)}
              className="w-full max-w-md px-4 py-3 bg-[#1a1a1a] border border-gray-700 rounded-lg text-white
         placeholder-gray-400 focus:outline-none focus:border-[#00d4ff] transition-colors text-center"
            />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-[#1a1a1a] border border-gray-800 rounded-xl p-5">
            <p className="text-gray-400 text-sm">Total Games</p>
            <p className="text-3xl font-bold text-[#00d4ff] mt-2">
              {totalGames}
            </p>
          </div>

          <div className="bg-[#1a1a1a] border border-gray-800 rounded-xl p-5">
            <p className="text-gray-400 text-sm">Total Wins</p>
            <p className="text-3xl font-bold text-green-400 mt-2">
              {totalWins}
            </p>
          </div>

          <div className="bg-[#1a1a1a] border border-gray-800 rounded-xl p-5">
            <p className="text-gray-400 text-sm">Completed Puzzles</p>
            <p className="text-3xl font-bold text-yellow-400 mt-2">
              {totalPuzzles}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3 mb-6">
          {[
            { label: "All Activity", value: "all" },
            { label: "Tic-Tac-Toe", value: "tic-tac-toe" },
            { label: "Ultimate", value: "ultimate" },
            { label: "Crossword", value: "crossword" },
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => setActiveFilter(tab.value)}
              className={`px-5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                activeFilter === tab.value
                  ? "bg-[#00d4ff] text-gray-950"
                  : "bg-[#1a1a1a] text-gray-300 border border-gray-700 hover:border-[#00d4ff]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeFilter === "all" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <button
              onClick={() => setActiveFilter("tic-tac-toe")}
              className="text-left bg-[#1a1a1a] border border-gray-800 rounded-xl p-5 hover:border-[#00d4ff] transition-colors"
            >
              <h3 className="font-semibold text-white">Tic-Tac-Toe</h3>
              <p className="text-3xl font-bold text-[#00d4ff] mt-3">
                {totalRegularGames}
              </p>
              <p className="text-gray-400 text-sm mt-1">Completed matches</p>
              <p className="text-[#00d4ff] text-sm mt-4">View history →</p>
            </button>

            <button
              onClick={() => setActiveFilter("ultimate")}
              className="text-left bg-[#1a1a1a] border border-gray-800 rounded-xl p-5 hover:border-[#00d4ff] transition-colors"
            >
              <h3 className="font-semibold text-white">Ultimate Tic-Tac-Toe</h3>
              <p className="text-3xl font-bold text-[#00d4ff] mt-3">
                {totalUltimateGames}
              </p>
              <p className="text-gray-400 text-sm mt-1">Completed matches</p>
              <p className="text-[#00d4ff] text-sm mt-4">View history →</p>
            </button>

            <button
              onClick={() => setActiveFilter("crossword")}
              className="text-left bg-[#1a1a1a] border border-gray-800 rounded-xl p-5 hover:border-[#00d4ff] transition-colors"
            >
              <h3 className="font-semibold text-white">Crossword</h3>
              <p className="text-3xl font-bold text-[#00d4ff] mt-3">
                {totalPuzzles}
              </p>
              <p className="text-gray-400 text-sm mt-1">Completed puzzles</p>
              <p className="text-[#00d4ff] text-sm mt-4">View history →</p>
            </button>
          </div>
        ) : searchedActivities.length === 0 ? (
          <div className="text-center py-16 bg-[#1a1a1a] border border-gray-800 rounded-xl">
            <p className="text-gray-300 font-semibold">
              {filteredActivities.length === 0
                ? "No completed activities in this category yet"
                : "No activities match your search."}
            </p>
            <p className="text-gray-500 text-sm mt-2">
              Your completed games and puzzles will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {searchedActivities.map((activity) => {
              const isCrossword = activity.activityType === "crossword";
              const isUltimate =
                !isCrossword &&
                activity.board?.length === 9 &&
                activity.board[0]?.length === 9;

              const activityName = isCrossword
                ? `Crossword Puzzle #${activity.puzzleNumber}`
                : isUltimate
                  ? "Ultimate Tic-Tac-Toe"
                  : "Tic-Tac-Toe";

              const activityDate = new Date(
                activity.activityDate,
              ).toLocaleString();

              const winnerLabel =
                activity.isDraw || activity.status === "draw"
                  ? "Draw"
                  : activity.winner
                    ? `Player ${activity.winner}`
                    : "Unknown";

              return (
                <div
                  key={
                    isCrossword
                      ? `crossword-${activity.puzzleNumber}-${activity._id}`
                      : `game-${activity._id}`
                  }
                  className="bg-[#1a1a1a] border border-gray-800 rounded-xl p-5 hover:border-[#00d4ff] transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-white">
                        {activityName}
                      </h3>
                      <p className="text-gray-400 text-sm mt-1">
                        {activityDate}
                      </p>
                    </div>

                    <span className="text-xs font-semibold px-3 py-1 rounded-full bg-green-500/10 text-green-400">
                      {isCrossword ? "Completed" : winnerLabel}
                    </span>
                  </div>

                  <div className="border-t border-gray-800 mt-4 pt-4">
                    {isCrossword ? (
                      <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-400">
                        <span>Topic: {activity.topic || "—"}</span>
                        <span>
                          Difficulty:{" "}
                          {activity.difficulty
                            ? activity.difficulty.charAt(0) +
                              activity.difficulty.slice(1).toLowerCase()
                            : "—"}
                        </span>
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-400">
                        <span>
                          Mode:{" "}
                          {activity.gameMode === "online"
                            ? "Online Multiplayer"
                            : activity.gameMode === "player" ||
                                activity.gameMode === "local"
                              ? "Player vs Player"
                              : "Player vs AI"}
                        </span>

                        {activity.aiDifficulty && (
                          <span>AI: {activity.aiDifficulty}</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default History;
