const PuzzleCard = ({ puzzleNumber, difficulty, status, onClick }) => {
  return (
    <button
      onClick={onClick}
      disabled={status === "locked"}
      className="bg-gray-900 border border-gray-800 rounded-xl p-4
    hover:border-cyan-400 transition-all duration-200
    disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <span className="text-white font-semibold">Puzzle {puzzleNumber} </span>
      <span className="text-gray-400 text-xs block mt-1">{difficulty}</span>
      <span
        className={`text-xs font-medium mt-2 block ${
          status === "completed"
            ? "text-green-400"
            : status === "locked"
              ? "text-yellow-400"
              : "text-cyan-400"
        }`}
      >
        {status === "completed"
          ? "Completed"
          : status === "locked"
            ? "Premium Locked"
            : "Available"}
      </span>
    </button>
  );
};

export default PuzzleCard;
