import getClueNumbers from "../utils/getClueNumbers";

const CrosswordClues = ({ entries, setSelectedCell, setActiveDirection }) => {
  const clueNumbers = getClueNumbers(entries);
  const acrossClues = entries.filter((entry) => entry.direction === "ACROSS");

  const downClues = entries.filter((entry) => entry.direction === "DOWN");
  return (
    <div
      className="w-full min-w-0 md:w-72 max-h-full overflow-y-auto
    bg-gray-900 border border-gray-800 rounded-xl p-4
    "
    >
      <h1 className="text-lg font-bold text-cyan-400 mb-4 text-center">
        CLUES
      </h1>
      <div>
        <h3
          className="text-sm font-bold uppercase tracking-wider
        text-cyan-300 mb-2"
        >
          Across
        </h3>
        <ul>
          {acrossClues.map((entry, index) => (
            <li
              key={index}
              onClick={() => {
                setSelectedCell({ row: entry.row, column: entry.column });
                setActiveDirection("ACROSS");
              }}
              className="cursor-pointer"
            >
              {clueNumbers.get(`${entry.row} - ${entry.column}`)}. {entry.clue}
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3
          className="text-sm font-bold uppercase tracking-wider
        text-cyan-300 mb-2"
        >
          Down
        </h3>
        <ul>
          {downClues.map((entry, index) => (
            <li
              key={index}
              onClick={() => {
                setSelectedCell({ row: entry.row, column: entry.column });
                setActiveDirection("DOWN");
              }}
              className="cursor-pointer"
            >
              {clueNumbers.get(`${entry.row} - ${entry.column}`)}. {entry.clue}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default CrosswordClues;
