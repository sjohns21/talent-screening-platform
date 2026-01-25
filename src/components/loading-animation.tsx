'use client';

export function LoadingAnimation() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="relative">
        {/* Outer spinning ring */}
        <div className="w-24 h-24 rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin"></div>

        {/* Inner pulsing circle */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-indigo-600 rounded-full animate-pulse"></div>

        {/* Loading text */}
        <div className="absolute top-full mt-8 left-1/2 -translate-x-1/2 whitespace-nowrap">
          <p className="text-indigo-600 font-medium text-lg animate-pulse">
            Loading...
          </p>
        </div>
      </div>
    </div>
  );
}
