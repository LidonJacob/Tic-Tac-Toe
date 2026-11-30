import { useEffect, useState, useRef } from "react";
import { socket } from "../../socket/socket";
import { useAuth } from "../../context/useAuth";
import UltimateGameBoard from "../components/UltimateGameBoard";
import { toast } from "react-toastify";

const UltimateOnlineMultiPlayer = () => {
  const { user, loading } = useAuth();

  const [connectionStatus, setConnectionStatus] = useState("disconnected");
  const [isSearching, setIsSearching] = useState(false);
  const [match, setMatch] = useState(null);

  const currentUserId = user?._id || user?.id;

  const findMatch = () => {
    socket.emit("find-ultimate-match");
    setIsSearching(true);
  };

  const hasShownConnectionError = useRef(false);
  const hasConnectedBefore = useRef(false);
  useEffect(() => {
    if (loading || !user) return;

    const handleConnect = () => {
      setConnectionStatus("connected");
      hasShownConnectionError.current = false;
      if (hasConnectedBefore.current) {
        toast.success("connection restored!");
      }
      hasConnectedBefore.current = true;
      socket.emit("rejoin-ultimate-game");
    };

    const handleMatchFound = (matchData) => {
      setMatch({
        ...matchData,
        ...matchData.gameState,
      });

      setIsSearching(false);
    };

    const handleNewMatch = (matchData) => {
      handleMatchFound(matchData);
      toast.success("Opponent Found!");
    };

    const handleMatchRestored = (matchData) => {
      handleMatchFound(matchData);
      toast.success("Game restored successfully");
    };

    const handleWaitingForOpponent = () => {
      setIsSearching(true);
      toast.info("Searching for an opponent...");
    };

    const handleGameUpdated = (gameState) => {
      setMatch((currentMatch) =>
        currentMatch ? { ...currentMatch, ...gameState } : currentMatch,
      );
    };

    socket.on("connect", handleConnect);

    socket.on("ultimate-match-found", handleNewMatch);
    socket.on("ultimate-match-restored", handleMatchRestored);

    socket.on("ultimate-waiting-for-opponent", handleWaitingForOpponent);

    socket.on("ultimate-game-updated", handleGameUpdated);

    const handleDisconnect = () => {
      setConnectionStatus("disconnected");
      toast.warning("connection lost, Reconnecting...");
    };

    socket.on("disconnect", handleDisconnect);

    const handleConnectError = () => {
      setConnectionStatus("error");
      if (!hasShownConnectionError.current) {
        toast.error("Unable to connect to the game server");
        hasShownConnectionError.current = true;
      }
    };

    socket.on("connect_error", handleConnectError);

    if (socket.connected) {
      handleConnect();
    } else {
      socket.connect();
    }

    return () => {
      socket.off("connect", handleConnect);
      socket.off("ultimate-match-found", handleNewMatch);
      socket.off("ultimate-match-restored", handleMatchRestored);
      socket.off("ultimate-waiting-for-opponent", handleWaitingForOpponent);
      socket.off("ultimate-game-updated", handleGameUpdated);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);
    };
  }, [loading, user]);

  const makeMove = (miniBoardIndex, squareIndex) => {
    if (!match || match.status !== "active") return;

    const playerSymbol = match.players.find(
      (player) => player.userId === currentUserId,
    )?.symbol;

    if (match.currentPlayer !== playerSymbol) return;

    socket.emit("make-ultimate-move", {
      roomId: match.roomId,
      miniBoardIndex,
      squareIndex,
    });
  };
  return (
    <div
      className="min-h-[calc(100dvh-60px)] bg-gray-950 flex flex-col items-center
    justify-start gap-5 px-4 py-6 text-white"
    >
      {loading && (
        <p className="text-cyan-400 font-semibold animate-pulse">
          Checking authentication...
        </p>
      )}

      {!loading && !user && (
        <p className="text-red-400 font-semibold">
          Please log in to play online.
        </p>
      )}
      {!loading && user && connectionStatus === "disconnected" && (
        <p className="text-cyan-400 font-semibold animate-pulse">
          Connecting to the game server...
        </p>
      )}

      {!isSearching && !match && (
        <button
          onClick={findMatch}
          className="px-6 py-3 rounded-lg bg-cyan-500 hover:bg-cyan-400
    text-gray-950 font-bold transition-colors"
        >
          Find an Opponent
        </button>
      )}

      {isSearching && !match && (
        <div className="flex flex-col items-center gap-4">
          <div className="relative flex items-center justify-center w-20 h-20">
            <div className="absolute w-full h-full rounded-full bg-cyan-500/20 animate-ping" />
            <div className="w-5 h-5 rounded-full bg-cyan-400" />
          </div>

          <p className="text-cyan-400 font-semibold animate-pulse">
            Searching for an opponent...
          </p>
        </div>
      )}

      {match && (
        <div className="flex flex-col items-center gap-4">
          <p className="text-green-400 font-semibold">
            Opponent found! You are{" "}
            {
              match.players.find((player) => player.userId === currentUserId)
                ?.symbol
            }
          </p>

          <p className="text-xl font-semibold text-white">
            {match.winner
              ? `Player ${match.winner} wins!`
              : match.isDraw
                ? "It's a draw!"
                : `Player ${match.currentPlayer}'s turn`}
          </p>

          <UltimateGameBoard
            board={match.board}
            miniBoardWinners={match.miniBoardWinners}
            nextMiniBoard={match.nextMiniBoard}
            onSquareClick={makeMove}
            isGameOver={match.status !== "active"}
          />
        </div>
      )}

      {!loading && user && connectionStatus === "error" && (
        <p className="text-red-400 font-semibold">
          Unable to connect to the game server. Please try again.
        </p>
      )}
    </div>
  );
};

export default UltimateOnlineMultiPlayer;
