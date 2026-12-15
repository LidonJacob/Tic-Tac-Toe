import { useRef } from "react";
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
  onWordComplete,
  wordStatuses,
  setWordStatuses,
}) => {
  const clueNumbers = getClueNumbers(entries);
  const lastBackspaceIntersection = useRef(null);

  const clearWordStatusesForCell = (row, column) => {
    const affectedEntries = getEntriesForCell(entries, row, column);

    setWordStatuses((prev) => {
      const updated = { ...prev };

      affectedEntries.forEach((entry) => {
        delete updated[`${entry.direction}-${entry.row}-${entry.column}`];
      });
      return updated;
    });
  };

  const validateAffectedWords = (row, column, updatedLetters) => {
    const affectedEntries = getEntriesForCell(entries, row, column);

    affectedEntries.forEach((entry) => {
      const answerLetters = Array.from({ length: entry.length }, (_, index) => {
        const cellRow =
          entry.direction === "DOWN" ? entry.row + index : entry.row;
        const cellColumn =
          entry.direction === "ACROSS" ? entry.column + index : entry.column;

        return updatedLetters[`${cellRow}-${cellColumn}`] || "";
      });

      if (answerLetters.every(Boolean)) {
        onWordComplete(entry, answerLetters.join(""));
      }
    });
  };

  const handleLetterChange = (row, column, value) => {
    const letter = value
      .toUpperCase()
      .replace(/[^A-Z]/g, "")
      .slice(-1);

    clearWordStatusesForCell(row, column);

    setLetters((prev) => ({
      ...prev,
      [`${row}-${column}`]: letter,
    }));

    if (!letter) return;

    let nextRow = row;
    let nextColumn = column;

    if (!activeEntry) return;

    const updatedLetters = {
      ...letters,
      [`${row}-${column}`]: letter,
    };

    validateAffectedWords(row, column, updatedLetters);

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
      } else {
        const isWordEnd =
          activeDirection === "ACROSS"
            ? column === activeEntry.column + activeEntry.length - 1
            : row === activeEntry.row + activeEntry.length - 1;

        if (!isWordEnd) return;

        const crossingEntry = getEntriesForCell(entries, row, column).find(
          (entry) => entry.direction !== activeDirection,
        );

        if (!crossingEntry) return;

        const nextCrossingRow =
          crossingEntry.direction === "DOWN" ? row + 1 : row;

        const nextCrossingColumn =
          crossingEntry.direction === "ACROSS" ? column + 1 : column;

        setActiveDirection(crossingEntry.direction);
        setSelectedCell({
          row: nextCrossingRow,
          column: nextCrossingColumn,
        });

        document
          .querySelector(
            `[data-cell="${nextCrossingRow}-${nextCrossingColumn}"]`,
          )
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

  const handleKeyDown = (event, row, column) => {
    const movements = {
      ArrowLeft: { direction: "ACROSS", row: 0, column: -1 },
      ArrowRight: { direction: "ACROSS", row: 0, column: 1 },
      ArrowUp: { direction: "DOWN", row: -1, column: 0 },
      ArrowDown: { direction: "DOWN", row: 1, column: 0 },
    };

    const movement = movements[event.key];

    if (event.key === "Enter") {
      const matchingEntries = getEntriesForCell(entries, row, column);

      if (matchingEntries.length === 2) {
        event.preventDefault();
        setActiveDirection(activeDirection === "ACROSS" ? "DOWN" : "ACROSS");
      }
      return;
    }

    if (event.key === "Backspace") {
      event.preventDefault();

      const matchingEntries = getEntriesForCell(entries, row, column);

      const isIntersection = matchingEntries.length === 2;

      if (isIntersection) {
        const cellKey = `${row}-${column}`;

        if (lastBackspaceIntersection.current === cellKey) {
          setActiveDirection(activeDirection === "DOWN" ? "ACROSS" : "DOWN");

          lastBackspaceIntersection.current = null;
          return;
        }
        lastBackspaceIntersection.current = cellKey;
      }

      if (!letters[`${row}-${column}`]) {
        const entry = getEntriesForCell(entries, row, column).find(
          (item) => item.direction === activeDirection,
        );

        if (!entry) return;

        const previousRow = activeDirection === "DOWN" ? row - 1 : row;
        const previousColumn =
          activeDirection === "ACROSS" ? column - 1 : column;

        const isWithinEntry =
          activeDirection === "ACROSS"
            ? previousColumn >= entry.column
            : previousRow >= entry.row;

        if (!isWithinEntry) return;

        setSelectedCell({ row: previousRow, column: previousColumn });

        document
          .querySelector(`[data-cell="${previousRow}-${previousColumn}"]`)
          ?.focus();

        clearWordStatusesForCell(row, column);

        setLetters((prev) => ({
          ...prev,
          [`${previousRow}-${previousColumn}`]: "",
        }));
        return;
      }

      clearWordStatusesForCell(row, column);

      setLetters((prev) => ({
        ...prev,
        [`${row}-${column}`]: "",
      }));
    }

    if (!movement) return;

    event.preventDefault();

    const entry = getEntriesForCell(entries, row, column).find(
      (item) => item.direction === movement.direction,
    );

    if (!entry) return;

    const nextRow = row + movement.row;
    const nextColumn = column + movement.column;

    const isWithinEntry =
      movement.direction === "ACROSS"
        ? nextColumn >= entry.column && nextColumn < entry.column + entry.length
        : nextRow >= entry.row && nextRow < entry.row + entry.length;

    if (!isWithinEntry) return;

    setActiveDirection(movement.direction);
    setSelectedCell({ row: nextRow, column: nextColumn });

    document.querySelector(`[data-cell="${nextRow}-${nextColumn}"]`)?.focus();
  };

  const activeEntry = selectedCell
    ? getEntriesForCell(entries, selectedCell.row, selectedCell.column).find(
        (entry) => entry.direction === activeDirection,
      )
    : null;

  return (
    <div
      className="grid grid-cols-15 gap-0.5 w-[min(90vw,560px)]
      md:w-[min(65vw,calc(100dvh-300px),560px)] max-w-full shrink-0
      aspect-square"
    >
      {grid.map((row, rowIndex) =>
        row.map((isActive, columnIndex) => {
          const cellNumber = clueNumbers.get(`${rowIndex} - ${columnIndex}`);

          const cellEntries = getEntriesForCell(entries, rowIndex, columnIndex);

          const activeStatusEntry = cellEntries.find(
            (entry) => entry.direction === activeDirection,
          );

          const otherStatusEntry = cellEntries.find(
            (entry) => entry.direction !== activeDirection,
          );

          const activeStatus = activeStatusEntry
            ? wordStatuses[
                `${activeStatusEntry.direction}-${activeStatusEntry.row}-${activeStatusEntry.column}`
              ]
            : null;

          const otherStatus = otherStatusEntry
            ? wordStatuses[
                `${otherStatusEntry.direction}-${otherStatusEntry.row}-${otherStatusEntry.column}`
              ]
            : null;

          const cellStatus =
            activeStatus === "correct" || otherStatus === "correct"
              ? "correct"
              : activeStatus === "incorrect" || otherStatus === "incorrect"
                ? "incorrect"
                : null;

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
                  : cellStatus === "correct"
                    ? "bg-green-300 border-green-500"
                    : cellStatus === "incorrect"
                      ? "bg-red-300 border-red-500"
                      : selectedCell?.row === rowIndex &&
                          selectedCell?.column === columnIndex
                        ? "bg-cyan-300 border-cyan-400"
                        : isHighlighted
                          ? "bg-cyan-100 border-cyan-300"
                          : "bg-white border-gray-700"
              } ${isHighlighted ? "ring-1 ring-inset ring-cyan-400" : ""}`}
            >
              {cellNumber && (
                <span
                  className="absolute top-0 left-0 text-[10px]
              text-gray-600"
                >
                  {cellNumber}
                </span>
              )}{" "}
              {isActive && (
                <input
                  type="text"
                  data-cell={`${rowIndex}-${columnIndex}`}
                  value={letters[`${rowIndex}-${columnIndex}`] || ""}
                  onChange={(event) =>
                    handleLetterChange(
                      rowIndex,
                      columnIndex,
                      event.target.value,
                    )
                  }
                  onKeyDown={(event) =>
                    handleKeyDown(event, rowIndex, columnIndex)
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
