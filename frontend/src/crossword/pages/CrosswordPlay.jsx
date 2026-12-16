import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import LoadingScreen from "../../components/LoadingScreen";
import useCrosswordProgress from "../hooks/useCrosswordProgress";
import CrosswordGrid from "../components/CrosswordGrid";
import useCrosswordPuzzle from "../hooks/useCrosswordPuzzle";
import CrosswordClues from "../components/CrosswordClues";
import getEntriesForCell from "../utils/getEntriesForCell";
import {
  checkCrosswordWord,
  getCrosswordHint,
  submitCrosswordPuzzle,
} from "../services/crosswordService";
import SEO from "../../components/SEO";

const CrosswordPlay = () => {
  const [searchParams] = useSearchParams();

  const { completedPuzzles, currentPuzzle, hasPremiumAccess, loading, error } =
    useCrosswordProgress();

  const requestedPuzzle = Number(searchParams.get("puzzleNumber"));

  const puzzleNumber =
    requestedPuzzle ||
    (!hasPremiumAccess && currentPuzzle > 20 ? 20 : currentPuzzle);

  if (loading) {
    return (
      <>
        <SEO
          title="Play Crossword Puzzles | HavenPlay"
          description="Play engaging crossword puzzles on HavenPlay.Test your vocabulary, solve clues, and
          progress through 100 challenges"
          noindex={true}
        />
        <LoadingScreen message="Loading Your crossword Journey..." />;
      </>
    );
  }
  if (error) {
    return (
      <>
        <SEO
          title="Play Crossword Puzzles | HavenPlay"
          description="Play engaging crossword puzzles on HavenPlay.Test your vocabulary, solve clues, and
          progress through 100 challenges"
          noindex={true}
        />
        <p>{error}</p>;
      </>
    );
  }

  return (
    <CrosswordPlaySession
      key={puzzleNumber}
      puzzleNumber={puzzleNumber}
      hasPremiumAccess={hasPremiumAccess}
      completedPuzzles={completedPuzzles}
    />
  );
};

const CrosswordPlaySession = ({
  puzzleNumber,
  completedPuzzles,
  hasPremiumAccess,
}) => {
  const navigate = useNavigate();

  const {
    puzzle,
    progress,
    loading: puzzleLoading,
    error: puzzleError,
  } = useCrosswordPuzzle(puzzleNumber);

  useEffect(() => {
    if (puzzleError?.includes("Crossword Premium is required")) {
      navigate("/crossword-purchase", { replace: true });
    }
  }, [puzzleError, navigate]);

  const sessionKey = `crossword-puzzle-${puzzleNumber}`;

  const [savedSession] = useState(() => {
    try {
      const saved = sessionStorage.getItem(sessionKey);
      return saved ? JSON.parse(saved) : {};
    } catch (error) {
      console.error("Failed to restore crossword session:", error);
      return {};
    }
  });

  const [selectedCell, setSelectedCell] = useState(null);
  const [activeDirection, setActiveDirection] = useState("ACROSS");
  const [letters, setLetters] = useState(savedSession.letters || {});
  const [wordStatuses, setWordStatuses] = useState(
    savedSession.wordStatuses || {},
  );
  const [hintCounts, setHintCounts] = useState({});

  const savedHintsUsed =
    progress?.hintUsage?.find((item) => item.puzzleNumber === puzzleNumber)
      ?.revealedCells.length || 0;

  const hintsUsed = hintCounts[puzzleNumber] ?? savedHintsUsed;

  useEffect(() => {
    if (!puzzle) return;
    sessionStorage.setItem(
      sessionKey,
      JSON.stringify({ letters, wordStatuses }),
    );
  }, [sessionKey, letters, wordStatuses, puzzle]);

  const handleWordCheck = async (entry, answer) => {
    try {
      const result = await checkCrosswordWord({
        puzzleNumber,
        direction: entry.direction,
        row: entry.row,
        column: entry.column,
        answer,
      });

      const statusKey = `${entry.direction}-${entry.row}-${entry.column}`;

      setWordStatuses((prev) => ({
        ...prev,
        [statusKey]: result.correct ? "correct" : "incorrect",
      }));
    } catch (error) {
      console.error("Word Validation failed", error);
    }
  };

  const handleHint = async () => {
    try {
      const result = await getCrosswordHint({
        puzzleNumber,
        letters,
      });
      const cellKey = `${result.row}-${result.column}`;

      const updatedLetters = {
        ...letters,
        [cellKey]: result.letter,
      };

      setLetters(updatedLetters);

      const affectedEntries = getEntriesForCell(
        puzzle.entries,
        result.row,
        result.column,
      );

      affectedEntries.forEach((entry) => {
        const answerLetters = Array.from(
          { length: entry.length },
          (_, index) => {
            const row =
              entry.direction === "DOWN" ? entry.row + index : entry.row;

            const column =
              entry.direction === "ACROSS"
                ? entry.column + index
                : entry.column;

            return updatedLetters[`${row}-${column}`] || "";
          },
        );
        if (answerLetters.every(Boolean)) {
          handleWordCheck(entry, answerLetters.join(""));
        }
      });

      setHintCounts((prev) => ({
        ...prev,
        [puzzleNumber]: result.hintsUsed,
      }));

      toast.success(`Hint revealed ${result.hintsRemaining} remaining`);
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to get a hint");
    }
  };

  const handlePrevious = () => {
    navigate(`/crossword/play?puzzleNumber=${puzzleNumber - 1}`);
  };

  const handleNext = async () => {
    if (completedPuzzles.includes(puzzleNumber)) {
      if (puzzleNumber === 20 && !hasPremiumAccess) {
        navigate("/crossword-purchase", { replace: true });
        return;
      }

      navigate(
        puzzleNumber === 100
          ? "/crossword/completed"
          : `/crossword/play?puzzleNumber=${puzzleNumber + 1}`,
      );
      return;
    }

    const answers = puzzle.entries.map((entry) => ({
      direction: entry.direction,
      row: entry.row,
      column: entry.column,
      answer: Array.from({ length: entry.length }, (_, index) => {
        const row = entry.direction === "DOWN" ? entry.row + index : entry.row;

        const column =
          entry.direction === "ACROSS" ? entry.column + index : entry.column;

        return letters[`${row}-${column}`] || "";
      }).join(""),
    }));

    try {
      const result = await submitCrosswordPuzzle({
        puzzleNumber,
        answers,
      });
      if (result.completed) {
        if (puzzleNumber === 20 && !hasPremiumAccess) {
          navigate("/crossword-purchase", { replace: true });
          return;
        }

        navigate(
          puzzleNumber === 100
            ? "/crossword/completed"
            : `/crossword/play?puzzleNumber=${puzzleNumber + 1}`,
        );
      } else {
        toast.error(
          result.message || "some answers are incorrect. please try again.",
        );
      }
    } catch (error) {
      console.error("Puzzle submission failed", error);
      toast.error(error.response?.data?.message || "unable to submit puzzle");
    }
  };

  const isPuzzleSolved = puzzle?.entries?.every((entry) => {
    const statusKey = `${entry.direction}-${entry.row}-${entry.column}`;
    return wordStatuses[statusKey] === "correct";
  });

  if (puzzleLoading) {
    return (
      <>
        <SEO
          title="Play Crossword Puzzles | HavenPlay"
          description="Play engaging crossword puzzles on HavenPlay.Test your vocabulary, solve clues, and
          progress through 100 challenges"
          noindex={true}
        />
        <LoadingScreen message="Preparing Your puzzle..." />;
      </>
    );
  }

  if (puzzleError) {
    if (puzzleError.includes("Crossword Premium is required")) {
      return null;
    }

    return (
      <>
        <SEO
          title="Play Crossword Puzzles | HavenPlay"
          description="Play engaging crossword puzzles on HavenPlay.Test your vocabulary, solve clues, and
          progress through 100 challenges"
          noindex={true}
        />
        <div className="text-red-400 text-center">{puzzleError}</div>;
      </>
    );
  }

  return (
    <div
      className="min-h-[calc(100dvh-60px)] w-full bg-gray-950 text-white
      flex flex-col items-center justify-start gap-3 px-3 py-3
      md:h-[calc(100dvh-60px)] md:overflow-hidden md:justify-center md:px-4"
    >
      <SEO
        title="Play Crossword Puzzles | HavenPlay"
        description="Play engaging crossword puzzles on HavenPlay.Test your vocabulary, solve clues, and
          progress through 100 challenges"
        noindex={true}
      />
      <div
        className="w-full max-w-6xl flex flex-col items-center gap-3
      flex-1 min-h-0"
      >
        <div className="relative w-full text-center shrink-0">
          <button
            onClick={() => navigate("/crossword")}
            className="absolute left-0 top-1/2 -translate-y-1/2
px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500
text-white text-sm font-bold shadow-md shadow-cyan-500/20
border border-cyan-400/40 transition-all duration-200
hover:shadow-cyan-500/40"
          >
            ← Home
          </button>
          <h1
            className="text-2xl sm:text-3xl font-bold
          text-cyan-400"
          >
            Crossword
          </h1>
          <h1>
            Puzzle: {puzzle.puzzleNumber} : {puzzle.difficulty}
          </h1>
          <h2 className="text-lg sm:text-xl font-semibold text-white mt-1">
            {isPuzzleSolved
              ? "Congratulations! You can Move to the next stage."
              : `Topic: ${puzzle.topic}`}
          </h2>
        </div>
        <div
          className="flex-1 min-h-0 w-full grid grid-cols-1 md:grid-cols-[18rem_minmax(0,560px)]
          md:justify-center grid-rows-[auto_auto] md:grid-rows-[auto_auto] 
          md:content-center gap-4 md:gap-x-0.5 md:gap-y-3"
        >
          <div
            className="flex flex-row md:flex-col items-center justify-center
          gap-3 md:gap-6 min-h-0 shrink-0 col-start-1
          row-start-1 md:col-start-2 md:row-start-1 md:justify-self-center"
          >
            <CrosswordGrid
              grid={puzzle.grid}
              entries={puzzle.entries}
              letters={letters}
              setLetters={setLetters}
              selectedCell={selectedCell}
              setSelectedCell={setSelectedCell}
              activeDirection={activeDirection}
              setActiveDirection={setActiveDirection}
              onWordComplete={handleWordCheck}
              wordStatuses={wordStatuses}
              setWordStatuses={setWordStatuses}
            />
          </div>

          <div
            className="col-start-1 row-start-2 flex flex-row items-start
            gap-3 w-full min-w-0 md:col-start-1 md:row-start-1 md:row-span-2
            md:contents"
          >
            <div
              className="flex-1 min-w-0 md:col-start-1 md:row-start-1
            md:row-span-2"
            >
              <CrosswordClues
                entries={puzzle.entries}
                setSelectedCell={setSelectedCell}
                setActiveDirection={setActiveDirection}
              />
            </div>

            <div
              className="w-28 shrink-0 self-center flex flex-col items-center
              justify-center gap-3 md:w-auto md:self-auto md:flex-row md:gap-6
              md:col-start-2 md:row-start-2 md:justify-self-center"
            >
              <button
                onClick={handlePrevious}
                disabled={puzzleNumber === 1}
                className={`px-5 py-2 rounded-lg transition ${
                  puzzleNumber === 1
                    ? "bg-gray-800 text-gray-500 cursor-not-allowed"
                    : "bg-cyan-600 hover:bg-cyan-500 text-white"
                }`}
              >
                Previous
              </button>

              <button
                onClick={handleHint}
                disabled={hintsUsed >= 4}
                className={`px-4 py-2 text-sm font-semibold rounded-lg transition ${
                  hintsUsed >= 4
                    ? "bg-gray-700 text-gray-500 cursor-not-allowed"
                    : "bg-cyan-600 hover:bg-cyan-500 text-white"
                }`}
              >
                Hint
              </button>
              <span className="text-yellow-400 text-sm">
                {4 - hintsUsed} hints remaining
              </span>

              <button
                onClick={handleNext}
                disabled={
                  !isPuzzleSolved && !completedPuzzles.includes(puzzleNumber)
                }
                className={`px-5 py-2 rounded-lg font-semibold transition-colors ${
                  isPuzzleSolved || completedPuzzles.includes(puzzleNumber)
                    ? "bg-cyan-600 hover:bg-cyan-500 text-white"
                    : "bg-gray-800 text-gray-500 cursor-not-allowed"
                }`}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CrosswordPlay;
