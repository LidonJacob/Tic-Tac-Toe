import { useEffect, useState } from "react";
import { getCrosswordHistory } from "../services/crosswordService";

const useCrosswordHistory = (enabled = true) => {
  const [crosswordHistory, setCrosswordHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
    }

    const fetchHistory = async () => {
      try {
        const data = await getCrosswordHistory();
        setCrosswordHistory(data.history || []);
      } catch (error) {
        setError(error.message || "Failed to load crossword history.");
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [enabled]);

  return { crosswordHistory, loading, error };
};

export default useCrosswordHistory;
