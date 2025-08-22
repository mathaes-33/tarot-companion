import React from 'react';

interface SpinnerProps {
  message?: string;
}

const Spinner: React.FC<SpinnerProps> = ({ message = "Summoning insights..." }) => {
  return (
    <div className="flex flex-col items-center justify-center gap-4" role="status" aria-label="Loading">
      <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin"></div>
      <span className="text-sub">{message}</span>
    </div>
  );
};

export default Spinner;
