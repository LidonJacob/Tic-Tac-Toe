const UltimatePurchase = () => {
  return (
    <div
      className="min-h-[calc(100dvh-60px)] w-full bg-gray-950
text-white flex flex-col items-center justify-start px-4 py-10"
    >
      <div className="max-w-2xl text-center space-y-4 mb-10">
        <h1 className="text-3xl sm:text-4xl font-bold text-cyan-400">
          Unlock Ultimate Tic-Tac-Toe
        </h1>

        <p className="text-gray-400 text-base sm:text-lg">
          Get permanent access to the full Ultimate Tic-Tac-Toe experience.
        </p>
      </div>
      <div
        className="w-full max-w-md rounded-2xl border border-cyan-500/30
bg-gray-900 p-6 sm:p-8 shadow-xl shadow-cyan-500/5"
      >
        <div className="text-center space-y-3">
          <h2 className="text-xl font-semibold text-white">
            Ultimate Tic-Tac-Toe Premium
          </h2>

          <p className="text-gray-400 text-sm">
            One payment. Unlimited access.
          </p>

          <div className="py-4">
            <span className="text-4xl sm:text-5xl font-bold text-cyan-400">
              KES 100
            </span>
            <p className="text-gray-500 text-sm mt-2">One-time payment</p>
          </div>
          <div className="border-t border-gray-800 pt-5 mt-2 space-y-4">
            <h3 className="text-white font-semibold">What you'll get</h3>

            <ul className="space-y-3 text-gray-300 text-sm">
              <li className="flex items-center gap-3">
                <span className="text-cyan-400">✓</span>
                Permanent access to Ultimate Tic-Tac-Toe
              </li>

              <li className="flex items-center gap-3">
                <span className="text-cyan-400">✓</span>
                Play against AI opponents
              </li>

              <li className="flex items-center gap-3">
                <span className="text-cyan-400">✓</span>
                Play online multiplayer
              </li>

              <li className="flex items-center gap-3">
                <span className="text-cyan-400">✓</span>
                No recurring subscriptions
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UltimatePurchase;
