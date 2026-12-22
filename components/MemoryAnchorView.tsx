import React from 'react';
import { MemoryAnchor } from '../types';

interface MemoryAnchorViewProps {
  anchor: MemoryAnchor;
  /** Omit in read-only contexts (export pages, print, wallpaper). */
  onEdit?: () => void;
  onRemove?: () => void;
  compact?: boolean;
}

export const MemoryAnchorView: React.FC<MemoryAnchorViewProps> = ({
  anchor,
  onEdit,
  onRemove,
  compact,
}) => {
  const content = (
    <>
      <span
        className={`overflow-hidden rounded-sm flex items-center justify-center bg-cardMuted mb-1 ${
          compact ? 'aspect-square' : ''
        }`}
      >
        {anchor.type === 'image' && (
          <img src={anchor.value} alt="Memory anchor" className="w-full h-full object-cover" />
        )}
        {anchor.type === 'icon' && (
          <span className={compact ? 'text-3xl' : 'text-5xl'} aria-hidden="true">
            {anchor.value}
          </span>
        )}
        {anchor.type === 'text' && (
          <span className="p-2 handwritten text-center break-words w-full text-base italic text-ink">
            “{anchor.value}”
          </span>
        )}
      </span>
      {!compact && anchor.type !== 'text' && (
        <span className="handwritten text-sm text-center text-inkMuted mt-1 line-clamp-1 block">
          {anchor.type === 'icon' ? 'Symbol' : 'Memory'}
        </span>
      )}
    </>
  );

  return (
    <div
      className={`relative inline-flex flex-col bg-card text-ink p-2 border border-line shadow-sm ${
        compact ? 'max-w-[120px]' : 'max-w-[200px]'
      }`}
    >
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label="Remove anchor"
          className="absolute -top-2 -right-2 z-10 w-6 h-6 bg-danger text-onDanger rounded-full flex items-center justify-center text-sm leading-none shadow-sm no-print"
        >
          ×
        </button>
      )}
      {onEdit ? (
        <button
          type="button"
          onClick={onEdit}
          aria-label="Edit anchor"
          className="flex flex-col text-left cursor-pointer"
        >
          {content}
        </button>
      ) : (
        <div className="flex flex-col">{content}</div>
      )}
    </div>
  );
};
