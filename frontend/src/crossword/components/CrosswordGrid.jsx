import { useState } from "react";
import getClueNumbers from "../utils/getClueNumbers";

const CrosswordGrid = ({ grid, entries }) => {
  const clueNumbers = getClueNumbers(entries);
  const [selectedCell, setSelectedCell] = useState(null);

  return (
    <div
      className="grid grid-cols-15 gap-0.5 w-[min(65vw,calc(100dvh-300px),560px)]
      shrink-0 aspect-square"
    >
      {grid.map((row, rowIndex) =>
        row.map((isActive, columnIndex) => {
          const cellNumber = clueNumbers.get(`${rowIndex} - ${columnIndex}`);

          return (
            <div
              onClick={() =>
                isActive &&
                setSelectedCell({ row: rowIndex, column: columnIndex })
              }
              key={`${rowIndex}-${columnIndex}`}
              className={`relative aspect-square border ${
                !isActive
                  ? "bg-gray-800 border-gray-700"
                  : selectedCell?.row === rowIndex &&
                      selectedCell?.column === columnIndex
                    ? "bg-cyan-300 border-cyan-400"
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
