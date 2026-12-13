const LoadingScreen = ({ message = "Loading..." }) => {
  return (
    <div className="min-h-[calc(100dvh-60px)] w-full bg-gray-950 flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-gray-700 border-t-cyan-500 rounded-full animate-spin" />

        <p className="text-cyan-400 font-medium animate-pulse">{message}</p>
      </div>
    </div>
  );
};

export default LoadingScreen;
