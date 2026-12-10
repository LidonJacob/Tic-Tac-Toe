const getEntriesForCell = (entries, row, column) => {
  return entries.filter((entry) => {
    const isAcross = entry.direction === "ACROSS";
    const isDown = entry.direction === "DOWN";

    const matchesAcross =
      isAcross &&
      row === entry.row &&
      column >= entry.column &&
      column < entry.column + entry.length;

    const matchesDown =
      isDown &&
      column === entry.column &&
      row >= entry.row &&
      row < entry.row + entry.length;

    return matchesAcross || matchesDown;
  });
};

export default getEntriesForCell;
