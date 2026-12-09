import { useState } from "react";

const CrosswordGrid = ({ grid }) => {
  const [selectedCell, setSelectedCell] = useState(null);

  return (
    <div
      className="grid grid-cols-15 gap-0.5 h-full aspect-square
    w-auto max-w-full"
    >
      {grid.map((row, rowIndex) =>
        row.map((isActive, columnIndex) => (
          <div
            onClick={() =>
              isActive &&
              setSelectedCell({ row: rowIndex, column: columnIndex })
            }
            key={`${rowIndex}-${columnIndex}`}
            className={`aspect-square border ${
              !isActive
                ? "bg-gray-800 border-gray-700"
                : selectedCell?.row === rowIndex &&
                    selectedCell?.column === columnIndex
                  ? "bg-cyan-300 border-cyan-400"
                  : "bg-white border-gray-700"
            }`}
          />
        )),
      )}
    </div>
  );
};

export default CrosswordGrid;
