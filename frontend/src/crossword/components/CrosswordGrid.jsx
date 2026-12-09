const CrosswordGrid = ({ grid }) => {
  return (
    <div className="grid grid-cols-15 gap-0.5 size-[min(min(90vw,100dvh),500px)]">
      {grid.map((row, rowIndex) =>
        row.map((isActive, columnIndex) => (
          <div
            key={`${rowIndex}-${columnIndex}`}
            className={`aspect-square border border-gray-700 ${
              isActive ? "bg-white" : "bg-gray-950 border-transparent"
            }`}
          />
        )),
      )}
    </div>
  );
};

export default CrosswordGrid;
