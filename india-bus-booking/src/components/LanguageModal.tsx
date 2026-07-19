import React from 'react';
import { OTHER_INDIAN_LANGUAGES } from '../data/mockData';
import { X, Globe } from 'lucide-react';

interface LanguageModalProps {
  onClose: () => void;
  onSelectLanguage: (langName: string, langCode: string) => void;
}

export default function LanguageModal({ onClose, onSelectLanguage }: LanguageModalProps) {
  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in" id="language_modal_overlay">
      <div className="glass-panel border border-slate-200/60 shadow-2xl max-w-md w-full overflow-hidden rounded-3xl pill-shadow" id="language_modal_container">
        
        {/* Header */}
        <div className="bg-slate-950 px-5 py-4.5 flex justify-between items-center text-white" id="language_modal_header">
          <div className="flex items-center gap-2">
            <Globe className="w-4.5 h-4.5 text-indigo-400 animate-spin-slow" />
            <h3 className="font-black text-xs uppercase tracking-widest text-white">Regional Languages of India</h3>
          </div>
          <button
            id="btn_close_language_modal"
            onClick={onClose}
            className="text-slate-400 hover:text-white cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Info label */}
        <div className="p-5 border-b border-slate-200/50 bg-[#F8FAFC] text-xs text-slate-450 font-bold leading-relaxed" id="language_modal_info">
          OTRS National Router fully supports dynamic rendering for regional states. Choose your language below to trigger local state translations and native greetings:
        </div>

        {/* Languages Selection Grid */}
        <div className="p-5 grid grid-cols-2 gap-3 max-h-80 overflow-y-auto" id="languages_selection_grid">
          {OTHER_INDIAN_LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              id={`lang_button_${lang.code}`}
              type="button"
              onClick={() => onSelectLanguage(lang.name, lang.code)}
              className="px-4 py-3 rounded-xl border border-slate-200 hover:border-slate-950 hover:bg-[#F8FAFC] text-xs font-black text-slate-800 transition-all text-left flex items-center gap-2 cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
            >
              <span>🗣️</span>
              <span>{lang.name}</span>
            </button>
          ))}
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#F8FAFC] border-t border-slate-200/60 text-center text-[9px] text-slate-400 font-black uppercase tracking-widest" id="language_modal_footer">
          Powered by National Bhashini OTRS Translation API
        </div>

      </div>
    </div>
  );
}
