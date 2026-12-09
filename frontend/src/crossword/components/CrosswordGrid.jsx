const CrosswordGrid = ({ grid }) => {
  return (
    <div
      className="grid grid-cols-15 gap-0.5 w-full max-w-150 max-h-[calc(100dvh-360px)]
    aspect-square"
    >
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
