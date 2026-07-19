import React, { useState, useEffect } from 'react';
import { TRANSLATIONS } from '../data/mockData';
import { Language, NotificationMsg } from '../types';
import { Bell, BellRing, X, Calendar, Clock, AlertTriangle } from 'lucide-react';

interface NotificationCenterProps {
  currentLanguage: Language;
  notifications: NotificationMsg[];
  onClearAll: () => void;
  onRemoveNotification: (id: string) => void;
}

export default function NotificationCenter({
  currentLanguage,
  notifications,
  onClearAll,
  onRemoveNotification
}: NotificationCenterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeToast, setActiveToast] = useState<NotificationMsg | null>(null);

  // Monitor notifications array to show automatic overlay toasts when a new one is added!
  useEffect(() => {
    if (notifications.length > 0) {
      const latest = notifications[notifications.length - 1];
      setActiveToast(latest);

      // Auto dismiss active toast after 6 seconds
      const timer = setTimeout(() => {
        setActiveToast(null);
      }, 6000);

      return () => clearTimeout(timer);
    }
  }, [notifications]);

  const unreadCount = notifications.length;

  return (
    <div className="relative select-none" id="notification_center_block">
      
      {/* Bell Button (Trigger) */}
      <button
        id="btn_bell_toggle"
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-full hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
        title="OTRS Notification Feed"
      >
        {unreadCount > 0 ? (
          <BellRing className="w-5 h-5 text-amber-500 animate-wiggle" />
        ) : (
          <Bell className="w-5 h-5" />
        )}
        
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 h-4.5 min-w-[18px] bg-red-600 text-white rounded-full text-[9px] font-black flex items-center justify-center border-2 border-white px-0.5 shadow-xs">
            {unreadCount}
          </span>
        )}
      </button>

      {/* History Log Dropdown Panel */}
      {isOpen && (
        <div 
          id="notifications_panel"
          className="absolute right-0 mt-3 w-80 glass-panel border border-slate-200/60 rounded-3xl shadow-2xl overflow-hidden z-50 animate-fade-in"
        >
          {/* Header */}
          <div className="bg-slate-950 px-4 py-3.5 flex justify-between items-center text-white" id="panel_header">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-white">Alerts Feed</span>
              <span className="text-[9px] bg-indigo-600 text-white font-black px-1.5 py-0.5 rounded-full font-mono">{unreadCount}</span>
            </div>
            {unreadCount > 0 && (
              <button
                id="btn_clear_notifications"
                onClick={() => { onClearAll(); setIsOpen(false); }}
                className="text-[9px] text-slate-400 hover:text-white font-black uppercase tracking-widest cursor-pointer transition-colors"
              >
                Clear All
              </button>
            )}
          </div>

          {/* List content */}
          <div className="max-h-64 overflow-y-auto divide-y divide-slate-100/80" id="panel_items">
            {notifications.length > 0 ? (
              notifications.map((msg) => (
                <div 
                  key={msg.id}
                  className="p-4 hover:bg-[#F8FAFC]/50 flex items-start gap-3 relative group"
                  id={`notif_item_${msg.id}`}
                >
                  <div className="mt-0.5 text-xs text-indigo-600 shrink-0">
                    {msg.type === 'alert' ? '🚨' : '🟢'}
                  </div>
                  <div className="flex-1 min-w-0 pr-4">
                    <span className="text-xs font-black text-slate-900 block truncate leading-tight uppercase tracking-tight">{msg.title}</span>
                    <p className="text-[10px] text-slate-450 font-bold leading-relaxed mt-1">{msg.body}</p>
                    <span className="text-[8px] text-slate-400 font-black block mt-2 uppercase tracking-wider">{msg.timestamp}</span>
                  </div>
                  {/* Remove cross */}
                  <button
                    id={`btn_dismiss_notif_${msg.id}`}
                    onClick={() => onRemoveNotification(msg.id)}
                    className="absolute right-3 top-3 opacity-0 group-hover:opacity-100 text-slate-400 hover:text-slate-600 cursor-pointer transition-opacity"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            ) : (
              <div className="py-12 text-center text-[10px] text-slate-400 font-black uppercase tracking-widest" id="panel_empty_state">
                <span>No Departure Alerts</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Slide-In Toast Alert Overlay on screen center-bottom */}
      {activeToast && (
        <div 
          id="toast_alert_box"
          className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-slate-950 text-white border border-slate-800 p-4 rounded-2xl shadow-2xl flex items-start gap-3.5 max-w-sm w-[90%] z-50 animate-slide-up"
        >
          <div className="text-xl shrink-0 mt-0.5">🚨</div>
          <div className="flex-1 min-w-0">
            <span className="text-xs font-black block tracking-widest uppercase text-white leading-tight">{activeToast.title}</span>
            <p className="text-[10px] text-slate-300 font-bold leading-relaxed mt-1.5">{activeToast.body}</p>
            <span className="text-[8px] text-indigo-400 font-black block mt-2.5 uppercase tracking-widest">Real-time Departure Notification</span>
          </div>
          <button
            id="btn_toast_dismiss"
            onClick={() => setActiveToast(null)}
            className="text-slate-400 hover:text-white shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

    </div>
  );
}
