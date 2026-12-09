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
        </div>
      </section>
    </main>
  );
};

export default CrosswordHome;
