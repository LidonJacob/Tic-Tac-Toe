import { useState, useEffect } from "react";
import { getCrosswordJourney } from "../services/crosswordService";

const useCrosswordProgress = () => {
  const [puzzles, setPuzzles] = useState([]);
  const [completedPuzzles, setCompletedPuzzles] = useState([]);
  const [currentPuzzle, setCurrentPuzzle] = useState(1);
  const [hasPremiumAccess, setHasPremiumAccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchJourney = async () => {
      try {
        const data = await getCrosswordJourney();
        setPuzzles(data.puzzles);
        setCompletedPuzzles(data.progress.completedPuzzles);
        setCurrentPuzzle(data.progress.currentPuzzle);
        setHasPremiumAccess(data.hasPremiumAccess);
      } catch (err) {
        setError(
          err.response?.data?.message || "unable to load crossword progress",
        );
      } finally {
        setLoading(false);
      }
    };
    fetchJourney();
  }, []);
  return {
    puzzles,
    completedPuzzles,
    currentPuzzle,
    hasPremiumAccess,
    loading,
    error,
  };
};

export default useCrosswordProgress;
