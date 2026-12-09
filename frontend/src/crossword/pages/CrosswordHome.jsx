const CrosswordHome = () => {
  return (
    <main className="min-h-[calc(100dvh-60px)] bg-gray-950 text-white px-4 py-4 sm:py-6">
      <section className="max-w-6xl mx-auto">
        <h1 className="text-2xl sm:text-3xl font-bold text-cyan-400 text-center">
          Crossword
        </h1>
        <p className="text-gray-400 text-center mt-2 max-w-xl mx-auto">
          Challenge your mind, explore new topics, and complete your crossword
          journey one puzzle at a time
        </p>
        <div className="mt-6 bg-gray-900 border border-gray-800 rounded-2xl p-4 sm:p-5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-white">Your Progress</h2>
            <span className="text-sm text-cyan-400">0/100 Completed</span>
          </div>

          <div className="w-full bg-gray-800 rounded-full h-2">
            <div className="bg-cyan-400 h-2 rounded-full w-0" />
          </div>

          <p className="text-gray-500 text-sm mt-2">
            Complete puzzles to track your crossword journey
          </p>
        </div>

        <div className="mt-6 mb-4">
          <h2 className="text-2xl font-bold text-white">Puzzle Journey</h2>
          <p className="text-gray-400 text-sm mt-2">
            Choose a puzzle and put your vocabulary to the test{" "}
          </p>
        </div>
        <div className="mb-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-xl font-bold text-green-400">Easy</h3>
              <p className="text-gray-400 text-sm">Puzzles 1-20</p>
            </div>
            <span
              className="text-xs font-semibold text-green-400
            bg-green-400/10 px-3 py-1 rounded-full"
            >
              FREE
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-10 gap-2"></div>
        </div>
      </section>
    </main>
  );
};

export default CrosswordHome;
