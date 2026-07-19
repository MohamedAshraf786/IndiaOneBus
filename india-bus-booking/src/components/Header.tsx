import React, { useState, useEffect } from 'react';
import { TRANSLATIONS } from '../data/mockData';
import { Language } from '../types';
import { PhoneCall, Mail, ExternalLink, Globe, User, ShieldAlert } from 'lucide-react';
import { Logo } from './Logo';

interface HeaderProps {
  currentLanguage: Language;
  onLanguageChange: (lang: Language) => void;
  activeView: string;
  onViewChange: (view: string) => void;
  onOpenOtherLanguages: () => void;
}

export default function Header({
  currentLanguage,
  onLanguageChange,
  activeView,
  onViewChange,
  onOpenOtherLanguages
}: HeaderProps) {
  const [time, setTime] = useState<string>('');
  const t = TRANSLATIONS[currentLanguage];

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      // Format: DD-MM-YYYY HH:MM:SS
      const dd = String(now.getDate()).padStart(2, '0');
      const mm = String(now.getMonth() + 1).padStart(2, '0');
      const yyyy = now.getFullYear();
      const hh = String(now.getHours()).padStart(2, '0');
      const min = String(now.getMinutes()).padStart(2, '0');
      const ss = String(now.getSeconds()).padStart(2, '0');
      setTime(`${dd}-${mm}-${yyyy} ${hh}:${min}:${ss}`);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="w-full bg-white select-none shadow-sm" id="main_header">
      {/* Top Banner (Info, Contacts & Languages) */}
      <div className="w-full bg-slate-950 text-slate-300 text-[11px] px-4 py-2.5 border-b border-slate-800" id="top_banner_bar">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-2">
          {/* Support Email Links */}
          <div className="flex flex-wrap items-center gap-3 text-slate-300 font-bold" id="feedback_links">
            <span className="flex items-center gap-1">
              <Mail className="w-3.5 h-3.5 text-indigo-400" />
              <span>Complaints/Refund:</span>
            </span>
            <a href="mailto:Indiaonebus@gmail.com" className="text-indigo-400 hover:text-indigo-300 hover:underline">Indiaonebus@gmail.com</a>
            <span className="opacity-50">|</span>
            <span className="text-indigo-300 hover:text-white cursor-pointer flex items-center gap-0.5" onClick={() => onViewChange('support')}>
              Other STUs <ExternalLink className="w-2.5 h-2.5 inline" />
            </span>
          </div>

          {/* Dynamic Date/Time, Links, and Core Language Switchers */}
          <div className="flex flex-wrap items-center gap-4 text-xs" id="quick_links_language">
            <span 
              onClick={() => onViewChange('packages')}
              className="text-slate-300 hidden lg:inline hover:text-indigo-400 cursor-pointer flex items-center gap-1 font-bold"
            >
              <Globe className="w-3.5 h-3.5 text-indigo-400" /> {t.bookTtdc}
            </span>
            <span className="text-indigo-400 font-mono tracking-wider font-black bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
              ⏱ {time || '17-07-2026 09:59:31'}
            </span>
            
            {/* Core Languages Switcher */}
            <div className="flex items-center bg-slate-900 rounded-full p-0.5 border border-slate-800" id="core_languages">
              <button
                id="lang_en"
                onClick={() => onLanguageChange('en')}
                className={`px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider transition-all ${
                  currentLanguage === 'en' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                English
              </button>
              <button
                id="lang_hi"
                onClick={() => onLanguageChange('hi')}
                className={`px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider transition-all ${
                  currentLanguage === 'hi' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                हिंदी
              </button>
              <button
                id="lang_ta"
                onClick={() => onLanguageChange('ta')}
                className={`px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider transition-all ${
                  currentLanguage === 'ta' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                தமிழ்
              </button>
            </div>

            {/* Other Indian Languages Button */}
            <button
              id="other_indian_langs_btn"
              onClick={onOpenOtherLanguages}
              className="text-indigo-400 hover:text-indigo-300 text-xs font-bold uppercase tracking-wider flex items-center gap-1 border-l border-slate-800 pl-3 cursor-pointer"
            >
              More Languages
            </button>
          </div>
        </div>
      </div>

      {/* Corporate Brand Header Section */}
      <div className="w-full bg-white py-4 px-4 border-b border-slate-200/80" id="corporate_brand_section">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row justify-between items-center gap-4">
          {/* Logo Crest & Corporation Title */}
          <div 
            onClick={() => onViewChange('booking')}
            className="flex items-center cursor-pointer group"
            id="brand_logo_title"
          >
            <Logo variant="header" />
          </div>

          {/* Navigation Links (fully active!) */}
          <nav className="flex flex-wrap items-center justify-center gap-1 md:gap-1.5 text-sm" id="main_navigation">
            <button
              id="nav_package_tours"
              onClick={() => onViewChange('packages')}
              className={`px-3 py-1.5 font-bold uppercase tracking-wider text-[10px] font-mono transition-all border flex items-center gap-1 ${
                activeView === 'packages' 
                  ? 'bg-indigo-600 text-white border-indigo-600' 
                  : 'text-slate-600 border-transparent hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span>🏝️</span>
              <span>{t.packageTourTab}</span>
            </button>
            <button
              id="nav_operator_login"
              onClick={() => onViewChange('operator')}
              className={`px-3 py-1.5 font-bold uppercase tracking-wider text-[10px] font-mono transition-all border ${
                activeView === 'operator' 
                  ? 'bg-slate-900 text-white border-slate-900' 
                  : 'text-slate-600 border-transparent hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {t.operatorLogin}
            </button>
            <button
              id="nav_hire_bus"
              onClick={() => onViewChange('hire')}
              className={`px-3 py-1.5 font-bold uppercase tracking-wider text-[10px] font-mono transition-all border ${
                activeView === 'hire' 
                  ? 'bg-slate-900 text-white border-slate-900' 
                  : 'text-slate-600 border-transparent hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {t.hireABus}
            </button>
            <button
              id="nav_tdr_filing"
              onClick={() => onViewChange('tdr')}
              className={`px-3 py-1.5 font-bold uppercase tracking-wider text-[10px] font-mono transition-all border ${
                activeView === 'tdr' 
                  ? 'bg-slate-900 text-white border-slate-900' 
                  : 'text-slate-600 border-transparent hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {t.tdrFiling}
            </button>
            <button
              id="nav_track_ticket"
              onClick={() => onViewChange('track')}
              className={`px-3 py-1.5 font-bold uppercase tracking-wider text-[10px] font-mono transition-all border ${
                activeView === 'track' 
                  ? 'bg-slate-900 text-white border-slate-900' 
                  : 'text-slate-600 border-transparent hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {t.trackTicket}
            </button>
            <button
              id="nav_district_explorer"
              onClick={() => onViewChange('districts')}
              className={`px-3 py-1.5 font-bold uppercase tracking-wider text-[10px] font-mono transition-all border flex items-center gap-1 ${
                activeView === 'districts' 
                  ? 'bg-indigo-600 text-white border-indigo-600' 
                  : 'text-slate-600 border-transparent hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span>🗺️</span>
              <span>{currentLanguage === 'ta' ? 'மாவட்டங்கள்' : currentLanguage === 'hi' ? 'भारतीय जिले' : 'India Districts'}</span>
            </button>
            <button
              id="nav_refund_status"
              onClick={() => onViewChange('refund')}
              className={`px-3 py-1.5 font-bold uppercase tracking-wider text-[10px] font-mono transition-all border ${
                activeView === 'refund' 
                  ? 'bg-slate-900 text-white border-slate-900' 
                  : 'text-slate-600 border-transparent hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {t.pgRefundStatus}
            </button>

            {/* Profile Avatar Trigger */}
            <button
              id="nav_profile_login"
              onClick={() => onViewChange('profile')}
              className={`ml-1.5 flex items-center gap-1.5 px-3.5 py-1.5 border transition-all text-[10px] font-bold font-mono uppercase tracking-wider ${
                activeView === 'profile' 
                  ? 'bg-indigo-600 border-indigo-600 text-white' 
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>{t.loginSignUp}</span>
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
}
