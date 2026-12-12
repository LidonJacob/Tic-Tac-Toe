import { useState, useEffect } from "react";
import { getCrosswordPuzzle } from "../services/crosswordService";

const useCrosswordPuzzle = (puzzleNumber) => {
  const [puzzle, setPuzzle] = useState(null);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPuzzle = async () => {
      try {
        setLoading(true);
        setError(null);

        const data = await getCrosswordPuzzle(puzzleNumber);
        setPuzzle(data.puzzle);
        setProgress(data.progress);
      } catch (err) {
        setError(
          err.response?.data?.message || "unable to load crossword puzzle",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPuzzle();
  }, [puzzleNumber]);

  return {
    puzzle,
    progress,
    loading,
    error,
  };
};

export default useCrosswordPuzzle;
