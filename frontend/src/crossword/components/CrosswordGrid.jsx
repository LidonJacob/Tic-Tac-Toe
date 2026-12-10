import getClueNumbers from "../utils/getClueNumbers";
import getEntriesForCell from "../utils/getEntriesForCell";

const CrosswordGrid = ({
  grid,
  entries,
  letters,
  setLetters,
  selectedCell,
  setSelectedCell,
  activeDirection,
  setActiveDirection,
}) => {
  const clueNumbers = getClueNumbers(entries);

  const handleLetterChange = (row, column, value) => {
    const letter = value
      .toUpperCase()
      .replace(/[^A-Z]/g, "")
      .slice(-1);

    setLetters((prev) => ({
      ...prev,
      [`${row}-${column}`]: letter,
    }));

    if (!letter || !activeEntry) return;

    let nextRow = row;
    let nextColumn = column;

    const moveToNextCell = () => {
      if (activeDirection === "ACROSS") {
        nextColumn++;
      } else {
        nextRow++;
      }

      while (
        (activeDirection === "ACROSS"
          ? nextColumn < activeEntry.column + activeEntry.length
          : nextRow < activeEntry.row + activeEntry.length) &&
        letters[`${nextRow}-${nextColumn}`]
      ) {
        if (activeDirection === "ACROSS") {
          nextColumn++;
        } else {
          nextRow++;
        }
      }

      const isWithinWord =
        activeDirection === "ACROSS"
          ? nextColumn < activeEntry.column + activeEntry.length
          : nextRow < activeEntry.row + activeEntry.length;

      if (isWithinWord) {
        setSelectedCell({ row: nextRow, column: nextColumn });

        document
          .querySelector(`[data-cell="${nextRow}-${nextColumn}"]`)
          ?.focus();
      }
    };

    moveToNextCell();
  };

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

    if (hasAcross && hasDown) {
      if (selectedCell?.row === row && selectedCell?.column === column) {
        setActiveDirection(activeDirection === "ACROSS" ? "DOWN" : "ACROSS");
      } else if (
        !matchingEntries.some((entry) => entry.direction === activeDirection)
      ) {
        setActiveDirection("ACROSS");
      }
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
              {isActive && (
                <input
                  type="text"
                  maxLength={1}
                  data-cell={`${rowIndex}-${columnIndex}`}
                  value={letters[`${rowIndex}-${columnIndex}`] || ""}
                  onChange={(event) =>
                    handleLetterChange(
                      rowIndex,
                      columnIndex,
                      event.target.value,
                    )
                  }
                  className="absolute inset-0 w-full h-full bg-transparent
    text-center text-sm sm:text-base font-bold uppercase
    text-gray-900 outline-none"
                />
              )}
            </div>
          );
        }),
      )}
    </div>
  );
};

export default CrosswordGrid;
