import React, { useState, useEffect } from 'react';
import { TRANSLATIONS } from '../data/mockData';
import { Language, Booking } from '../types';
import { RefreshCw, Search, HeartCrack, CheckCircle2, AlertCircle } from 'lucide-react';

interface RefundStatusProps {
  currentLanguage: Language;
}

export default function RefundStatus({ currentLanguage }: RefundStatusProps) {
  const t = TRANSLATIONS[currentLanguage];
  const [refunds, setRefunds] = useState<Booking[]>([]);
  const [searchId, setSearchId] = useState('');
  const [searchedList, setSearchedList] = useState<Booking[]>([]);

  // Load cancelled tickets from localstorage
  useEffect(() => {
    const storedCancelled = JSON.parse(localStorage.getItem('cancelled_tickets') || '[]');
    setRefunds(storedCancelled);
    setSearchedList(storedCancelled);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchId.trim()) {
      setSearchedList(refunds);
      return;
    }

    const filtered = refunds.filter(r => 
      r.ticketId.toLowerCase().includes(searchId.trim().toLowerCase()) ||
      r.refundReference?.toLowerCase().includes(searchId.trim().toLowerCase())
    );
    setSearchedList(filtered);
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-8" id="refund_status_view">
      
      {/* Search Refund */}
      <div className="glass-panel rounded-3xl p-6 mb-6 border border-slate-200/60 pill-shadow" id="refund_monitor_head">
        <h3 className="text-base font-black uppercase tracking-widest text-slate-900 mb-2">💰 PG Refund Monitor</h3>
        <p className="text-xs text-slate-400 font-bold mb-4">Track credit statuses of TDRs, bank clearances, and transaction reference numbers.</p>

        <form onSubmit={handleSearch} className="flex gap-3" id="refund_search_form">
          <input
            id="input_refund_search_id"
            type="text"
            placeholder="Search by Ticket ID or Ref Number..."
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
            className="flex-1 bg-transparent text-sm font-black text-slate-800 border-b-2 border-slate-200 focus:outline-none focus:border-indigo-600 py-1.5 transition-colors"
          />
          <button
            id="btn_submit_refund_search"
            type="submit"
            className="px-6 py-2 bg-slate-950 hover:bg-slate-900 text-white font-black rounded-xl text-xs uppercase tracking-widest flex items-center gap-1.5 cursor-pointer hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            <Search className="w-4 h-4" />
            <span>Search</span>
          </button>
        </form>
      </div>

      {/* Refunds List/Dashboard */}
      <div className="glass-panel rounded-3xl p-6 border border-slate-200/60 pill-shadow" id="refunds_dashboard_card">
        <div className="flex justify-between items-center pb-3 border-b border-slate-200/50 mb-6">
          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Logged Refund Credits</h4>
          <span className="text-[9px] bg-emerald-50 text-emerald-700 font-black px-2.5 py-1 rounded-lg border border-emerald-100 uppercase tracking-widest">Instant Settlement</span>
        </div>

        {searchedList.length > 0 ? (
          <div className="space-y-4" id="refunds_results_stack">
            {searchedList.map((ref) => (
              <div 
                key={ref.ticketId}
                className="p-5 rounded-2xl border border-slate-200 bg-[#F8FAFC] space-y-3.5"
                id={`refund_item_${ref.ticketId}`}
              >
                {/* Header row */}
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs font-black text-slate-900 block">Ticket: {ref.ticketId}</span>
                    <span className="text-[10px] text-slate-400 font-bold">Route: {ref.source} ➔ {ref.destination}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-black text-slate-900 block">₹{ref.refundAmount || Math.floor(ref.totalFare * 0.9)}</span>
                    <span className="text-[9px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 rounded-md font-black uppercase tracking-widest inline-block mt-0.5">
                      Completed
                    </span>
                  </div>
                </div>

                {/* Sub row timeline */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px] text-slate-500 font-bold border-t border-slate-200/60 pt-3.5" id="refund_metadata">
                  <div>
                    <span className="text-slate-400 uppercase text-[9px] tracking-wider">Refund Reference:</span>
                    <strong className="text-slate-900 font-mono block mt-0.5">{ref.refundReference || 'REF-OTRS-90142'}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 uppercase text-[9px] tracking-wider">Cleared Date:</span>
                    <strong className="text-slate-900 block mt-0.5">Cleared on {new Date().toLocaleDateString()}</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12" id="no_refunds_box">
            <div className="w-12 h-12 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-3">
              <HeartCrack className="w-6 h-6" />
            </div>
            <h5 className="text-xs font-bold text-slate-600">No refunds found</h5>
            <p className="text-[10px] text-slate-400 max-w-xs mx-auto mt-0.5">When you cancel a booked ticket in the TDR Filing tab, the transaction logs will show up here.</p>
          </div>
        )}
      </div>

    </div>
  );
}
