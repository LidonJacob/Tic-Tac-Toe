const LoadingScreen = ({ message = "Loading..." }) => {
  return (
    <div className="min-h-[calc(100dvh-60px)] w-full bg-gray-950 flex items-center justify-center">
      <div className="flex flex-col items-center gap-5">
        <div className="relative flex items-center justify-center">
          <div className="w-16 h-16 border-4 border-gray-800 border-t-cyan-400 rounded-full animate-spin" />
          <div className="absolute w-10 h-10 bg-cyan-400/10 rounded-full blur-xl" />
        </div>

        <div className="text-center space-y-2">
          <h2 className="text-xl font-bold text-white tracking-wide">
            HavenPlay
          </h2>
          <p className="text-sm text-cyan-400 font-medium animate-pulse">
            {message}
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;
