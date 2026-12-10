import { useState } from "react";
import getClueNumbers from "../utils/getClueNumbers";
import getEntriesForCell from "../utils/getEntriesForCell";

const CrosswordGrid = ({ grid, entries }) => {
  const clueNumbers = getClueNumbers(entries);
  const [selectedCell, setSelectedCell] = useState(null);
  const [activeDirection, setActiveDirection] = useState("ACROSS");

  const handleClick = (row, column) => {
    const matchingEntries = getEntriesForCell(entries, row, column);

    if (matchingEntries.length === 0) return;

    setSelectedCell({ row, column });

    const hasAcross = matchingEntries.some(
      (entry) => entry.direction === "ACROSS",
    );

    const hasDown = matchingEntries.some((entry) => entry.direction === "DOWN");

    if (hasAcross && !hasDown) {
      setActiveDirection("ACROSS");
    }

    if (hasDown && !hasAcross) {
      setActiveDirection("DOWN");
    }

    if (
      hasAcross &&
      hasDown &&
      !matchingEntries.some((entry) => entry.direction === activeDirection)
    ) {
      setActiveDirection("ACROSS");
    }
  };

  const activeEntry = selectedCell
    ? getEntriesForCell(entries, selectedCell.row, selectedCell.column).find(
        (entry) => entry.direction === activeDirection,
      )
    : null;

  return (
    <div
      className="grid grid-cols-15 gap-0.5 w-[min(65vw,calc(100dvh-300px),560px)]
      shrink-0 aspect-square"
    >
      {grid.map((row, rowIndex) =>
        row.map((isActive, columnIndex) => {
          const cellNumber = clueNumbers.get(`${rowIndex} - ${columnIndex}`);

          const isHighlighted =
            activeEntry &&
            (activeEntry.direction === "ACROSS"
              ? rowIndex === activeEntry.row &&
                columnIndex >= activeEntry.column &&
                columnIndex < activeEntry.column + activeEntry.length
              : columnIndex === activeEntry.column &&
                rowIndex >= activeEntry.row &&
                rowIndex < activeEntry.row + activeEntry.length);

          return (
            <div
              onClick={() => isActive && handleClick(rowIndex, columnIndex)}
              key={`${rowIndex}-${columnIndex}`}
              className={`relative aspect-square border ${
                !isActive
                  ? "bg-gray-800 border-gray-700"
                  : selectedCell?.row === rowIndex &&
                      selectedCell?.column === columnIndex
                    ? "bg-cyan-300 border-cyan-400"
                    : isHighlighted
                      ? "bg-cyan-100 border-cyan-300"
                      : "bg-white border-gray-700"
              }`}
            >
              {cellNumber && (
                <span
                  className="absolute top-0 left-0 text-[10px]
              text-gray-600 font-bold"
                >
                  {cellNumber}
                </span>
              )}{" "}
            </div>
          );
        }),
      )}
    </div>
  );
};

export default CrosswordGrid;
