import api from "../../services/api";

export const getCrosswordJourney = async () => {
  const response = await api.get("/crossword/journey");
  return response.data;
};

export const getCrosswordPuzzle = async (puzzleNumber) => {
  const response = await api.get("/crossword", {
    params: { puzzleNumber },
  });
  return response.data;
};

export const checkCrosswordWord = async (wordData) => {
  const response = await api.post("/crossword/check-word", wordData);
  return response.data;
};

export const getCrosswordHint = async (hintData) => {
  const response = await api.post("/crossword/hint", hintData);
  return response.data;
};

export const submitCrosswordPuzzle = async (submissionData) => {
  const response = await api.post("/crossword/submit", submissionData);
  return response.data;
};

export const initializeCrosswordPayment = async () => {
  const response = await api.post("/payments/crossword/initialize");
  return response.data;
};

export const verifyCrosswordPayment = async (reference) => {
  const response = await api.post("/payments/crossword/verify", {
    reference,
  });
  return response.data;
};

export const getCrosswordHistory = async () => {
  const response = await api.get("/crossword/history");
  return response.data;
};
