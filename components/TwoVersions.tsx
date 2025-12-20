
import React from 'react';
import { TwoVersionsOfYou } from '../types';

interface TwoVersionsProps {
  data: TwoVersionsOfYou;
  onChange: (data: Partial<TwoVersionsOfYou>) => void;
}

export const TwoVersions: React.FC<TwoVersionsProps> = ({ data, onChange }) => {
  return (
    <div className={`relative p-8 pt-12 my-16 rough-border bg-white/40 shadow-sm transition-all ${data.isPrivate ? 'print:hidden' : ''}`}>
      <div className="absolute -top-5 left-6 bg-[var(--bg-paper)] px-3 hand-title text-2xl font-bold tracking-tight text-[var(--text-main)] z-10">
        Two Versions of You
      </div>
      
      <div className="absolute top-2 right-4 flex items-center gap-2 no-print">
         <span className="text-[10px] uppercase font-bold opacity-30">Private?</span>
         <button 
           onClick={() => onChange({ isPrivate: !data.isPrivate })}
           className={`w-10 h-5 rounded-full relative transition-colors ${data.isPrivate ? 'bg-gray-800' : 'bg-gray-200'}`}
         >
           <div className={`absolute top-1 w-3 h-3 rounded-full bg-white transition-all ${data.isPrivate ? 'left-6' : 'left-1'}`} />
         </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mt-6 relative">
        <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px bg-current opacity-10" />
        
        {/* Present */}
        <div className="space-y-4">
           <h4 className="hand-title text-3xl text-gray-500">Me, right now</h4>
           <div className="text-[10px] uppercase font-bold opacity-30 mb-2">How I feel most days • Current season</div>
           <textarea 
             value={data.now}
             onChange={(e) => onChange({ now: e.target.value })}
             className="w-full h-40 p-4 handwritten text-xl bg-black/5 border-none resize-none focus:ring-0 rounded-2xl print:hidden"
             placeholder="Where am I starting from? Honestly..."
           />
           <div className="hidden print:block p-4 handwritten text-xl min-h-[10rem] bg-black/5 rounded-2xl whitespace-pre-wrap">
              {data.now || " "}
           </div>
        </div>

        {/* Future */}
        <div className="space-y-4">
           <h4 className="hand-title text-3xl">Me, one year from now</h4>
           <div className="text-[10px] uppercase font-bold opacity-30 mb-2">How I want to feel • Who I want to be</div>
           <textarea 
             value={data.future}
             onChange={(e) => onChange({ future: e.target.value })}
             className="w-full h-40 p-4 handwritten text-xl bg-black/5 border-none resize-none focus:ring-0 rounded-2xl print:hidden"
             placeholder="A year of growth later..."
           />
           <div className="hidden print:block p-4 handwritten text-xl min-h-[10rem] bg-black/5 rounded-2xl whitespace-pre-wrap">
              {data.future || " "}
           </div>
        </div>
      </div>
      
      <div className="mt-8 text-center text-xs text-gray-400 italic font-medium no-print">
        “This space is just for you.”
      </div>
    </div>
  );
};
