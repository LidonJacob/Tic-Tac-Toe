const CrosswordClues = ({ entries }) => {
  const acrossClues = entries.filter((entry) => entry.direction === "ACROSS");

  const downClues = entries.filter((entry) => entry.direction === "DOWN");
  return (
    <div>
      <div>
        <h3>Across</h3>
        <ul>
          {acrossClues.map((entry, index) => (
            <li key={index}>{entry.clue}</li>
          ))}
        </ul>
      </div>

      <div>
        <h3>Down</h3>
        <ul>
          {downClues.map((entry, index) => (
            <li key={index}>{entry.clue}</li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default CrosswordClues;
