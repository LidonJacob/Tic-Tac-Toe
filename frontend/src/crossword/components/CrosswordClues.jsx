import getClueNumbers from "../utils/getClueNumbers";

const CrosswordClues = ({ entries }) => {
  const clueNumbers = getClueNumbers(entries);
  const acrossClues = entries.filter((entry) => entry.direction === "ACROSS");

  const downClues = entries.filter((entry) => entry.direction === "DOWN");
  return (
    <div>
      <h1>CLUES</h1>
      <div>
        <h3>Across</h3>
        <ul>
          {acrossClues.map((entry, index) => (
            <li key={index}>
              {clueNumbers.get(`${entry.row} - ${entry.column}`)}. {entry.clue}
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3>Down</h3>
        <ul>
          {downClues.map((entry, index) => (
          <li key={index}>
              {clueNumbers.get(`${entry.row} - ${entry.column}`)}. {entry.clue}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default CrosswordClues;
