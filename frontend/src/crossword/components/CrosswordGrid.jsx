import { useState } from "react";

const CrosswordGrid = ({ grid }) => {
  const [selectedCell, setSelectedCell] = useState(null);

  return (
    <div className="grid grid-cols-15 gap-0.5 size-[min(min(80vw,100dvh),500px)]">
      {grid.map((row, rowIndex) =>
        row.map((isActive, columnIndex) => (
          <div
            onClick={() =>
              isActive &&
              setSelectedCell({ row: rowIndex, colunn: columnIndex })
            }
            key={`${rowIndex}-${columnIndex}`}
            className={`aspect-square border ${
              !isActive
                ? "bg-gray-950 border-transparent"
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
