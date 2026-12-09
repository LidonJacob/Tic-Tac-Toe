import PuzzleCard from "./PuzzleCard";

const PuzzleSection = ({
  difficulty,
  puzzles,
  completedPuzzles,
  currentPuzzle,
  hasPremiumAccess,
  onPuzzleClick,
}) => {
  return (
    <section className="mt-8">
      <h2 className="text-xl font-bold text-white mb-4">{difficulty}</h2>

      <div
        className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5
      lg:grid-cols-8 gap-3"
      >
        {puzzles.map((puzzle) => {
          const isCompleted = completedPuzzles.includes(puzzle.puzzleNumber);

          const isPremiumLocked = puzzle.puzzleNumber > 20 && !hasPremiumAccess;

          const isProgressLocked = puzzle.puzzleNumber > currentPuzzle;

          const status = isCompleted
            ? "completed"
            : isPremiumLocked || isProgressLocked
              ? "locked"
              : "available";

          return (
            <PuzzleCard
              key={puzzle.puzzleNumber}
              puzzleNumber={puzzle.puzzleNumber}
              difficulty={difficulty}
              status={status}
              onClick={() => onPuzzleClick(puzzle.puzzleNumber)}
            />
          );
        })}
      </div>
    </section>
  );
};

export default PuzzleSection;
