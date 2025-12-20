
import React from 'react';
import { MemoryAnchor } from '../types';

interface MemoryAnchorViewProps {
  anchor: MemoryAnchor;
  onEdit: () => void;
  onRemove: () => void;
  compact?: boolean;
}

export const MemoryAnchorView: React.FC<MemoryAnchorViewProps> = ({ anchor, onEdit, onRemove, compact }) => {
  return (
    <div 
      className={`group relative inline-flex flex-col bg-white p-2 border border-gray-100 shadow-sm transform hover:rotate-2 transition-transform duration-300 cursor-pointer ${compact ? 'max-w-[120px]' : 'max-w-[200px]'}`}
      onClick={onEdit}
    >
      <div className="absolute -top-2 -right-2 hidden group-hover:flex gap-1 no-print">
         <button 
           onClick={(e) => { e.stopPropagation(); onRemove(); }}
           className="w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-[10px] hover:bg-red-600 shadow-sm"
         >
           ×
         </button>
      </div>

      <div className={`overflow-hidden rounded-sm flex items-center justify-center bg-gray-50 mb-1 ${compact ? 'aspect-square' : ''}`}>
        {anchor.type === 'image' && (
          <img src={anchor.value} alt="Anchor" className="w-full h-full object-cover" />
        )}
        {anchor.type === 'icon' && (
          <span className={`${compact ? 'text-3xl' : 'text-5xl'}`}>{anchor.value}</span>
        )}
        {anchor.type === 'text' && (
          <div className="p-2 handwritten text-center break-words w-full text-sm italic opacity-70">
            "{anchor.value}"
          </div>
        )}
      </div>
      
      {!compact && anchor.type !== 'text' && (
        <div className="handwritten text-[10px] text-center opacity-40 mt-1 line-clamp-1">
           {anchor.type === 'icon' ? 'Symbol' : 'Memory'}
        </div>
      )}
    </div>
  );
};
