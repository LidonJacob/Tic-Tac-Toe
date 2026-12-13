import { getGameHistory } from "../utils/gameHistory";
import LoadingScreen from "../components/LoadingScreen";
import {
  tableFeatures,
  useTable,
  rowSortingFeature,
  createSortedRowModel,
  sortFn_alphanumeric,
  columnFilteringFeature,
  globalFilteringFeature,
  createFilteredRowModel,
  filterFn_includesString,
} from "@tanstack/react-table";
import { useEffect, useState } from "react";
import { useAuth } from "../context/useAuth";
import api from "../services/api";
import useCrosswordHistory from "../crossword/hooks/useCrosswordHistory";

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
  },
  columnFilteringFeature,
  globalFilteringFeature,
  filteredRowModel: createFilteredRowModel(),
  filterFns: {
    includesString: filterFn_includesString,
  },
});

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
  const {
    crosswordHistory,
    loading: crosswordLoading,
    error: crosswordError,
  } = useCrosswordHistory(Boolean(user && !authLoading));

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
      activity.board[0].length === 9;

    if (activeFilter === "ultimate") return isUltimate;

    return activity.activityType === "game" && !isUltimate;
  });

  const totalGames = history.length;
  const totalWins = user
    ? history.filter((game) => isUserWinner(game, user)).length
    : 0;
  const totalPuzzles = crosswordHistory.length;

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

  const columns = [
    {
      header: "Game",
      accessorFn: (row) =>
        row.board && row.board.length === 9 && row.board[0]?.length === 9
          ? "Ultimate Tic Tac Toe"
          : "Tic-Tac-Toe",
    },
    {
      header: "Date",
      id: "date",
      accessorFn: (row) => row.date || row.createdAt,
      cell: (info) => new Date(info.getValue()).toLocaleString(),
    },
    {
      header: "Game Mode",
      accessorKey: "gameMode",
      cell: (info) => {
        const mode = info.getValue();

        if (mode === "online") return "Online Multiplayer";
        if (mode === "player") return "Player vs Player";
        if (mode === "local") return "Player vs Player";

        return "Player vs AI";
      },
    },
    {
      header: "Winner",
      accessorFn: (row) =>
        row.winner ||
        (row.isDraw || row.status === "draw" ? "Draw" : "Unknown"),
      cell: (info) => {
        const game = info.row.original;

        if (!game.winner) {
          return game.isDraw || game.status === "draw" ? "Draw" : "Unknown";
        }

        if (game.gameMode !== "online") {
          return `Player ${game.winner}`;
        }

        const winner = game.players?.find(
          (player) => player.symbol === game.winner,
        )?.user;

        if (!winner || typeof winner === "string") {
          return `Player ${game.winner}`;
        }

        return String(winner._id) === String(user._id)
          ? `You (${winner.username})`
          : `Opponent (${winner.username})`;
      },
    },

    {
      header: "AI Difficulty",
      accessorKey: "aiDifficulty",
      cell: (info) => info.getValue() || "_",
    },
  ];
  const table = useTable({
    features,
    columns,
    data: history,
    initialState: {
      sorting: [{ id: "date", desc: true }],
    },
  });
  const handleSearch = (event) => {
    table.setGlobalFilter(event.target.value);
  };
  const rows = table.getRowModel().rows;

  if (authLoading || crosswordLoading) {
    return <LoadingScreen message="Loading your gaming activity..." />;
  }
  return (
    <div className="min-h-screen bg-gray-950 text-white px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Game Activity</h1>
          <p className="text-gray-400 text-sm">
            Your gaming journey, all in one place.
          </p>
        </div>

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

        <div className="flex justify-center mb-6">
          <input
            type="text"
            value={table.state.globalFilter ?? ""}
            placeholder="Search games"
            onChange={handleSearch}
            className="w-full max-w-md px-4 py-3 bg-[#1a1a1a] border border-gray-700 rounded-lg text-white
         placeholder-gray-400 focus:outline-none focus:border-[#00d4ff] transition-colors text-center"
          />
        </div>
        {history.length === 0 ? (
          <p>No games Played yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse overflow-hidden rounded-xl">
              <thead className="bg-[#1a1a1a] text-gray-300">
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <th
                        key={header.id}
                        className="px-6 py-4 text-left text-sm font-semibold
                  uppercase tracking-wider"
                      >
                        {header.isPlaceholder ? null : (
                          <div
                            onClick={header.column.getToggleSortingHandler()}
                            className="cursor-pointer"
                          >
                            <table.FlexRender header={header} />
                            {{
                              asc: <span>&#9650;</span>,
                              desc: <span>&#9660;</span>,
                            }[header.column.getIsSorted()] ?? null}
                          </div>
                        )}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody className="divide-y divide-gray-800">
                {rows.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-[#1a1a1a] transition-colors"
                  >
                    {row.getAllCells().map((cell) => (
                      <td
                        key={cell.id}
                        className="px-6 py-4 whitespace-nowrap text-sm text-gray-300"
                      >
                        <table.FlexRender cell={cell} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default History;
