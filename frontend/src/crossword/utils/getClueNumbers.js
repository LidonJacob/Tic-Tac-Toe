const getClueNumbers = (entries) => {
  const startCells = [
    ...new Map(
      entries.map((entry) => [
        `${entry.row} - ${entry.column}`,
        { row: entry.row, column: entry.column },
      ]),
    ).values(),
  ].sort((a, b) => a.row - b.row || a.column - b.column);

  return new Map(
    startCells.map((cell, index) => [
      `${cell.row} - ${cell.column}`,
      index + 1,
    ]),
  );
};

export default getClueNumbers;
