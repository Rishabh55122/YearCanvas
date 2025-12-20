
import React, { useState } from 'react';
import { MemoryAnchor, AnchorType } from '../types';
import { ANCHOR_ICONS } from '../constants';

interface AnchorSelectorProps {
  onSave: (anchor: MemoryAnchor) => void;
  onClose: () => void;
  initialAnchor?: MemoryAnchor;
}

const AnchorSelector: React.FC<AnchorSelectorProps> = ({ onSave, onClose, initialAnchor }) => {
  const [type, setType] = useState<AnchorType>(initialAnchor?.type || 'text');
  const [value, setValue] = useState(initialAnchor?.value || '');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setValue(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 z-[250] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn no-print">
      <div className="bg-white p-8 rough-border max-w-md w-full shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>

        <h3 className="hand-title text-3xl font-bold mb-2">Memory Anchor</h3>
        <p className="text-sm text-gray-500 mb-6 italic">Attach a feeling, a person, or a moment to ground this intention.</p>

        <div className="flex gap-2 mb-8">
          {(['text', 'icon', 'image'] as AnchorType[]).map(t => (
            <button 
              key={t}
              onClick={() => { setType(t); if(t !== type) setValue(''); }}
              className={`flex-1 py-2 rounded-lg border-2 text-xs font-bold capitalize transition-all ${type === t ? 'border-gray-800 bg-gray-50' : 'border-gray-100 text-gray-400'}`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="min-h-[160px]">
          {type === 'text' && (
            <textarea 
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="w-full h-32 p-3 bg-gray-50 border-2 border-dashed border-gray-200 handwritten text-xl resize-none rounded-xl"
              placeholder="A word or short phrase that grounds you..."
              maxLength={60}
            />
          )}

          {type === 'icon' && (
            <div className="grid grid-cols-5 gap-3">
              {ANCHOR_ICONS.map(icon => (
                <button 
                  key={icon}
                  onClick={() => setValue(icon)}
                  className={`text-3xl p-2 rounded-lg border-2 transition-all ${value === icon ? 'border-gray-800 bg-gray-100' : 'border-gray-50 hover:border-gray-200'}`}
                >
                  {icon}
                </button>
              ))}
            </div>
          )}

          {type === 'image' && (
            <div className="flex flex-col items-center">
              {value ? (
                <div className="relative w-32 h-32 mb-4 group">
                  <img src={value} className="w-full h-full object-cover rounded-xl border-2 border-gray-200" alt="Preview" />
                  <button 
                    onClick={() => setValue('')} 
                    className="absolute -top-2 -right-2 bg-red-500 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100"
                  >
                    ×
                  </button>
                </div>
              ) : (
                <label className="w-32 h-32 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                  <span className="text-[10px] font-bold mt-2 text-gray-400">Upload Photo</span>
                  <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                </label>
              )}
              <p className="text-[10px] text-gray-400 mt-2">Saved only on this device.</p>
            </div>
          )}
        </div>

        <button 
          onClick={() => { if(value) onSave({ type, value }); }}
          disabled={!value}
          className={`w-full py-4 rounded-full hand-title text-2xl transition-all shadow-lg mt-8 ${!value ? 'bg-gray-100 text-gray-300 cursor-not-allowed' : 'bg-gray-800 text-white hover:bg-black'}`}
        >
          Save Anchor
        </button>
      </div>
    </div>
  );
};

export default AnchorSelector;
