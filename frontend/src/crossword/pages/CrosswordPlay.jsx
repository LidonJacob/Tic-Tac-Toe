import { useEffect, useRef, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import useCrosswordProgress from "../hooks/useCrosswordProgress";
import CrosswordGrid from "../components/CrosswordGrid";
import useCrosswordPuzzle from "../hooks/useCrosswordPuzzle";
import CrosswordClues from "../components/CrosswordClues";
import {
  checkCrosswordWord,
  submitCrosswordPuzzle,
} from "../services/crosswordService";

const CrosswordPlay = () => {
  const [searchParams] = useSearchParams();

  const { completedPuzzles, currentPuzzle, loading, error } =
    useCrosswordProgress();

  const puzzleNumber =
    Number(searchParams.get("puzzleNumber")) || currentPuzzle;

  if (loading) return <p>Loading...</p>;
  if (error) return <p>{error}</p>;

  return (
    <CrosswordPlaySession
      key={puzzleNumber}
      puzzleNumber={puzzleNumber}
      completedPuzzles={completedPuzzles}
    />
  );
};

const CrosswordPlaySession = ({ puzzleNumber, completedPuzzles }) => {
  const navigate = useNavigate();

  const {
    puzzle,
    loading: puzzleLoading,
    error: puzzleError,
  } = useCrosswordPuzzle(puzzleNumber);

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
  const syncAttemptedRef = useRef(false);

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

  const handlePrevious = () => {
    navigate(`/crossword/play?puzzleNumber=${puzzleNumber - 1}`);
  };

  const handleNext = async () => {
    if (completedPuzzles.includes(puzzleNumber)) {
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

  useEffect(() => {
    if (
      !puzzle?.entries?.length ||
      !isPuzzleSolved ||
      completedPuzzles.includes(puzzleNumber) ||
      syncAttemptedRef.current
    ) {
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

    syncAttemptedRef.current = true;

    const syncCompletedPuzzle = async () => {
      try {
        const result = await submitCrosswordPuzzle({ puzzleNumber, answers });

        if (result.completed) {
          console.log(`Puzzle ${puzzleNumber} recovered and saved.`);
        } else {
          syncAttemptedRef.current = false;
          toast.error(result.message || "Puzzle recovery failed.");
        }
      } catch (error) {
        syncAttemptedRef.current = false;
        console.error("failed to recover completed puzzle:", error);
      }
    };
    syncCompletedPuzzle();
  }, [puzzle, puzzleNumber, completedPuzzles, isPuzzleSolved, letters]);

  if (puzzleLoading) {
    return <div className="text-white text-center">Loading Puzzles...</div>;
  }

  if (puzzleError) {
    return <div className="text-red-400 text-center">{puzzleError}</div>;
  }

  return (
    <div
      className="h-[calc(100dvh-60px)] w-full overflow-hidden bg-gray-950 
    text-white flex flex-col items-center justify-center gap-3
    px-4 py-3"
    >
      <div
        className="w-full max-w-6xl flex flex-col items-center gap-3
      flex-1 min-h-0"
      >
        <div className="w-full text-center shrink-0">
          <h1
            className="text-2xl sm:text-3xl font-bold
          text-cyan-400"
          >
            Crossword
          </h1>
          <h1>Puzzle: {puzzle.puzzleNumber}</h1>
          <h2 className="text-lg sm:text-xl font-semibold text-white mt-1">
            {isPuzzleSolved
              ? "Congratulations! You can Move to the next stage."
              : `Topic: ${puzzle.topic}`}
          </h2>
        </div>
        <div className="flex-1 min-h-0 w-full flex items-start justify-center gap-8">
          <div>
            <CrosswordClues
              entries={puzzle.entries}
              setSelectedCell={setSelectedCell}
              setActiveDirection={setActiveDirection}
            />
          </div>

          <div className="flex flex-col items-center justify-center gap-6 min-h-0 shrink-0">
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

            <div className="flex items-center justify-center gap-6 shrink-0">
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

              <button className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-semibold rounded-lg transition">
                Hint
              </button>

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
