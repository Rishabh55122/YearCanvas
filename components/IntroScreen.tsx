
import React from 'react';

interface IntroScreenProps {
  onStart: () => void;
}

const IntroScreen: React.FC<IntroScreenProps> = ({ onStart }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8 text-center animate-fadeIn">
      <div className="max-w-2xl bg-white p-12 rough-border shadow-xl transform -rotate-1">
        <h1 className="hand-title text-5xl font-bold mb-6 text-gray-800">Next Year Visual Planning</h1>
        <p className="text-xl text-gray-600 mb-8 font-medium">
          “This is a quiet space to think about your next year. 
          It takes around 30–45 minutes. 
          Find a calm place. There’s no right or wrong way to fill this.”
        </p>
        
        <div className="space-y-4">
          <button 
            onClick={onStart}
            className="w-full sm:w-auto bg-gray-800 text-white px-10 py-4 rounded-full hand-title text-2xl hover:bg-black transition-all transform hover:scale-105 shadow-lg"
          >
            Start My Year
          </button>
          <p className="text-sm text-gray-400 pt-4">No signup. No clouds. Just you and your paper.</p>
        </div>
      </div>
      
      <div className="mt-12 text-gray-400 italic font-medium">
        Take a breath. Slow down.
      </div>
    </div>
  );
};

export default IntroScreen;
