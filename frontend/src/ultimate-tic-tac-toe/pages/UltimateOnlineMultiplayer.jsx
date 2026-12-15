import { useEffect, useState, useRef } from "react";
import { socket } from "../../socket/socket";
import { useAuth } from "../../context/useAuth";
import UltimateGameBoard from "../components/UltimateGameBoard";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import LoadingScreen from "../../components/LoadingScreen";
import SEO from "../../components/SEO";

const UltimateOnlineMultiPlayer = () => {
  const { user, loading } = useAuth();

  const [connectionStatus, setConnectionStatus] = useState("disconnected");
  const [isSearching, setIsSearching] = useState(false);
  const [match, setMatch] = useState(null);
  const [showLeaveConfirmation, setShowLeaveConfirmation] = useState(false);
  const [opponentDisconnected, setOpponentDisconnected] = useState(false);
  const [rematchInvitation, setRematchInvitation] = useState(false);
  const [rematchWaiting, setRematchWaiting] = useState(false);
  const [rematchCountdown, setRematchCountdown] = useState(15);
  const [isForfeit, setIsForfeit] = useState(false);

  const currentUserId = user?._id || user?.id;

  const findMatch = () => {
    socket.emit("find-ultimate-match");
    setIsSearching(true);
  };

  const requestRematch = () => {
    if (!match?.roomId) return;

    socket.emit("request-ultimate-rematch", { roomId: match.roomId });
    setRematchWaiting(true);
  };

  const respondToRematch = (accepted) => {
    if (!match?.roomId) return;

    socket.emit("respond-ultimate-rematch", { roomId: match.roomId, accepted });
    setRematchInvitation(false);
  };

  const goBackHome = () => {
    setMatch(null);
    setIsSearching(false);
    setRematchInvitation(false);
    setRematchWaiting(false);
    setRematchCountdown(15);
  };

  const leaveMatch = () => {
    setShowLeaveConfirmation(true);
  };

  const confirmLeaveMatch = () => {
    socket.emit("leave-ultimate-game");
    setShowLeaveConfirmation(false);
    setMatch(null);
  };

  const hasShownConnectionError = useRef(false);
  const hasConnectedBefore = useRef(false);
  const forfeitTimerRef = useRef(null);
  const rematchTimerRef = useRef(null);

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
      setRematchInvitation(false);
      setRematchWaiting(false);
      setRematchCountdown(15);
      setIsForfeit(false);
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

    const handleRematchInvitation = ({ timeout }) => {
      setRematchInvitation(true);
      setRematchCountdown(timeout || 15);
    };

    const handleRematchExpired = () => {
      setRematchInvitation(false);
      setRematchWaiting(false);
      setRematchCountdown(15);
      toast.info("The rematch invitation has expired.");
    };

    const handleRematchRejected = () => {
      setRematchWaiting(false);
      setRematchInvitation(false);
      setRematchCountdown(15);
      toast.info("Your rematch request was declined");
    };

    const handleRematchWaiting = ({ timeout }) => {
      setRematchWaiting(true);
      setRematchCountdown(timeout || 15);
    };

    const handleRematchOpponentOffline = () => {
      setRematchWaiting(false);
      setRematchCountdown(15);
      toast.info("Your opponent is offline.");
    };

    const handleRematchRequesterOffline = () => {
      setRematchInvitation(false);
      setRematchCountdown(15);
      toast.info("The player who requested the rematch disconnected.");
    };

    const handleRematchError = () => {
      setRematchInvitation(false);
      setRematchWaiting(false);
      setRematchCountdown(15);
      toast.error("Unable to start the Rematch. Please try again.");
    };

    const handleGameUpdated = (gameState) => {
      setMatch((currentMatch) =>
        currentMatch ? { ...currentMatch, ...gameState } : currentMatch,
      );
    };

    const handleGameForfeited = ({ winner }) => {
      setMatch((currentMatch) =>
        currentMatch
          ? { ...currentMatch, status: "finished", winner, isDraw: false }
          : currentMatch,
      );
      toast.info(`player ${winner} wins by forfeit`);
      setIsForfeit(true);
      forfeitTimerRef.current = setTimeout(() => {
        setMatch(null);
      }, 5000);
    };

    const handleOpponentDisconnected = ({ timeout }) => {
      setOpponentDisconnected(true);
      toast.warning(
        `your Opponent has disconnected. waiting ${timeout} seconds for reconnection...`,
      );
    };

    const handleOpponentReconnected = () => {
      setOpponentDisconnected(false);
      toast.success("Opponent has reconnected");
    };

    socket.on("connect", handleConnect);

    socket.on("ultimate-match-found", handleNewMatch);
    socket.on("ultimate-match-restored", handleMatchRestored);

    socket.on("ultimate-waiting-for-opponent", handleWaitingForOpponent);

    socket.on("ultimate-rematch-invitation", handleRematchInvitation);

    socket.on("ultimate-rematch-expired", handleRematchExpired);
    socket.on("ultimate-rematch-rejected", handleRematchRejected);
    socket.on("ultimate-rematch-waiting", handleRematchWaiting);
    socket.on(
      "ultimate-rematch-opponent-offline",
      handleRematchOpponentOffline,
    );
    socket.on(
      "ultimate-rematch-requester-offline",
      handleRematchRequesterOffline,
    );
    socket.on("ultimate-rematch-error", handleRematchError);
    socket.on("ultimate-game-updated", handleGameUpdated);

    socket.on("ultimate-game-forfeited", handleGameForfeited);

    socket.on("ultimate-opponent-disconnected", handleOpponentDisconnected);

    socket.on("ultimate-opponent-reconnected", handleOpponentReconnected);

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
      socket.off("ultimate-game-forfeited", handleGameForfeited);
      socket.off("ultimate-opponent-disconnected", handleOpponentDisconnected);
      socket.off("ultimate-opponent-reconnected", handleOpponentReconnected);
      socket.off("ultimate-rematch-invitation", handleRematchInvitation);
      socket.off("ultimate-rematch-expired", handleRematchExpired);
      socket.off("ultimate-rematch-rejected", handleRematchRejected);
      socket.off("ultimate-rematch-waiting", handleRematchWaiting);
      socket.off(
        "ultimate-rematch-opponent-offline",
        handleRematchOpponentOffline,
      );
      socket.off(
        "ultimate-rematch-requester-offline",
        handleRematchRequesterOffline,
      );
      socket.off("ultimate-rematch-error", handleRematchError);
      clearTimeout(forfeitTimerRef.current);
    };
  }, [loading, user]);

  useEffect(() => {
    if ((!rematchInvitation && !rematchWaiting) || rematchCountdown <= 0)
      return;

    rematchTimerRef.current = setTimeout(() => {
      setRematchCountdown((current) => current - 1);
    }, 1000);

    return () => clearTimeout(rematchTimerRef.current);
  }, [rematchInvitation, rematchWaiting, rematchCountdown]);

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

  if (loading) {
    return (
      <>
        <SEO
          title="Ultimate Online Multiplayer | HavenPlay"
          description="Challenge players online in real-time
          Ultimate Tic-Tac-Toe multiplayer matches on HavenPlay."
          noindex={true}
        />
        <LoadingScreen message="Connecting to your account..." />;
      </>
    );
  }
  return (
    <div
      className="min-h-[calc(100dvh-60px)] bg-gray-950 flex flex-col items-center
    justify-center gap-5 px-4 py-6 text-white"
    >
      <SEO
        title="Ultimate Online Multiplayer | HavenPlay"
        description="Challenge players online in real-time
          Ultimate Tic-Tac-Toe multiplayer matches on HavenPlay."
        noindex={true}
      />
      {!isSearching && !match && (
        <div className="text-center space-y-2">
          <h1 className="text-3xl sm:text-4xl font-bold text-cyan-400">
            Ultimate Online
          </h1>
          <p className="text-gray-400">
            Challenge another player in Ultimate Tic-Tac-Toe.
          </p>
        </div>
      )}

      {!loading && !user && (
        <div className="flex flex-col items-center gap-4">
          <p className="text-red-400 font-semibold">
            Please log in to play online.
          </p>

          <Link
            to="/account"
            className="px-6 py-3 rounded-lg bg-cyan-500 hover:bg-cyan-400
        text-gray-950 font-bold transition-colors"
          >
            Go to Login
          </Link>
        </div>
      )}
      {!loading && user && connectionStatus === "disconnected" && (
        <p className="text-cyan-400 font-semibold animate-pulse">
          Connecting to the game server...
        </p>
      )}

      {!loading && user && !isSearching && !match && (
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

          {opponentDisconnected && (
            <p className="text-amber-400 font-semibold text-center animate-pulse">
              Your opponent is experiencing connection problems. Waiting for
              them to reconnect...
            </p>
          )}

          <p className="text-xl font-semibold text-white">
            {match.winner
              ? `Player ${match.winner} wins!`
              : match.isDraw
                ? "It's a draw!"
                : `Player ${match.currentPlayer}'s turn`}
          </p>
          <div className="flex flex-col sm:flex-row items-center sm:items-center gap-4">
            <UltimateGameBoard
              board={match.board}
              miniBoardWinners={match.miniBoardWinners}
              nextMiniBoard={match.nextMiniBoard}
              onSquareClick={makeMove}
              isGameOver={match.status !== "active"}
            />
            {match.status === "active" && (
              <button
                onClick={leaveMatch}
                className="px-5 py-2 rounded-lg bg-red-500 hover:bg-red-400
    text-white font-semibold transition-colors"
              >
                Leave Match
              </button>
            )}
            {match.status === "finished" && !isForfeit && (
              <div className="flex flex-col items-center gap-3">
                <button
                  onClick={requestRematch}
                  disabled={rematchWaiting || rematchInvitation}
                  className="px-5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400
        text-gray-950 font-semibold disabled:opacity-50"
                >
                  Rematch
                </button>

                <button
                  disabled={rematchInvitation || rematchWaiting}
                  onClick={goBackHome}
                  className="px-5 py-2 rounded-lg bg-gray-700 hover:bg-gray-600
        text-white font-semibold transition-colors disabled:opacity-50"
                >
                  Back to Find Match
                </button>
              </div>
            )}
          </div>

          {match.status === "finished" && rematchInvitation && (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-cyan-500/30 bg-gray-900 p-5">
              <p className="font-semibold text-cyan-400">
                Your opponent wants a rematch!
              </p>

              <p className="text-sm text-gray-400">
                Respond within {rematchCountdown} seconds.
              </p>

              <div className="flex gap-3">
                <button
                  onClick={() => respondToRematch(true)}
                  className="rounded-lg bg-green-500 px-5 py-2 font-semibold text-gray-950 hover:bg-green-400"
                >
                  Accept
                </button>

                <button
                  onClick={() => respondToRematch(false)}
                  className="rounded-lg bg-red-500 px-5 py-2 font-semibold text-white hover:bg-red-400"
                >
                  Reject
                </button>
              </div>
            </div>
          )}
          {rematchWaiting && (
            <div className="flex flex-col items-center gap-2 rounded-xl border border-cyan-500/30 bg-gray-900 p-5">
              <p className="font-semibold text-cyan-400 animate-pulse">
                Waiting for your opponent...
              </p>

              <p className="text-sm text-gray-400">
                They have {rematchCountdown} seconds to respond.
              </p>
            </div>
          )}
        </div>
      )}

      {showLeaveConfirmation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
          <div className="w-full max-w-sm rounded-xl border border-gray-700 bg-gray-900 p-6 shadow-2xl">
            <h2 className="text-xl font-bold text-white">Leave this match?</h2>

            <p className="mt-3 text-sm text-gray-400">
              Leaving now means forfeiting the match. Are you sure?
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowLeaveConfirmation(false)}
                className="rounded-lg bg-gray-700 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-600 transition-colors"
              >
                Stay in Match
              </button>

              <button
                onClick={confirmLeaveMatch}
                className="rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold text-white hover:bg-red-400 transition-colors"
              >
                Leave Match
              </button>
            </div>
          </div>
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
