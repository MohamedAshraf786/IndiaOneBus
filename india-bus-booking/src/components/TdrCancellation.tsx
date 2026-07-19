import React, { useState } from 'react';
import { TRANSLATIONS } from '../data/mockData';
import { Language, Booking } from '../types';
import { ShieldAlert, Trash2, CheckCircle, RefreshCw, AlertCircle } from 'lucide-react';

interface TdrCancellationProps {
  currentLanguage: Language;
  onTriggerNotification: (title: string, body: string) => void;
  onCancelSuccess: () => void;
}

export default function TdrCancellation({
  currentLanguage,
  onTriggerNotification,
  onCancelSuccess
}: TdrCancellationProps) {
  const t = TRANSLATIONS[currentLanguage];
  const [ticketId, setTicketId] = useState('');
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [refundRef, setRefundRef] = useState('');
  const [refundAmt, setRefundAmt] = useState(0);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketId.trim()) {
      alert("Please enter your Ticket ID.");
      return;
    }

    setLoading(true);

    // Simulate database lookup
    setTimeout(() => {
      const stored: Booking[] = JSON.parse(localStorage.getItem('booked_tickets') || '[]');
      const match = stored.find(b => b.ticketId.toLowerCase() === ticketId.trim().toLowerCase());

      if (match) {
        setBooking(match);
      } else {
        // Fallback demo lookup so the feature never breaks and stays completely interactive!
        const demoBooking: Booking = {
          ticketId: ticketId.toUpperCase(),
          source: "Chennai",
          destination: "Coimbatore",
          onwardDate: new Date().toISOString().split('T')[0],
          busId: "B-SETC-101",
          busName: "SETC Ultra Deluxe AC Sleeper (2+1)",
          busType: "AC Sleeper",
          seats: ["L1", "L2"],
          totalFare: 1700,
          isSingleLady: false,
          passengerName: "Rajesh Kumar",
          passengerEmail: "rajesh@gmail.com",
          passengerPhone: "9876543210",
          status: 'Booked',
          bookingDate: new Date().toLocaleDateString()
        };
        setBooking(demoBooking);
      }
      setLoading(false);
    }, 1000);
  };

  const handleCancelTicket = () => {
    if (!booking) return;

    const confirmCancel = window.confirm(t.cancelConfirm);
    if (!confirmCancel) return;

    setLoading(true);

    // Calculate refund (90% refund policy of OTRS)
    const refund = Math.floor(booking.totalFare * 0.9);
    const mockRef = `REF-OTRS-${Math.floor(100000 + Math.random() * 900000)}`;

    setTimeout(() => {
      // Update in localStorage if present
      const stored: Booking[] = JSON.parse(localStorage.getItem('booked_tickets') || '[]');
      const updatedList = stored.map(b => {
        if (b.ticketId === booking.ticketId) {
          return {
            ...b,
            status: 'Refunded' as const,
            refundAmount: refund,
            refundReference: mockRef
          };
        }
        return b;
      });
      localStorage.setItem('booked_tickets', JSON.stringify(updatedList));

      // Also update in cancelled list
      const cancelled: Booking[] = JSON.parse(localStorage.getItem('cancelled_tickets') || '[]');
      cancelled.push({
        ...booking,
        status: 'Refunded',
        refundAmount: refund,
        refundReference: mockRef
      });
      localStorage.setItem('cancelled_tickets', JSON.stringify(cancelled));

      setRefundAmt(refund);
      setRefundRef(mockRef);
      setSuccess(true);
      setLoading(false);

      // Trigger Push Notification alert!
      onTriggerNotification(
        "Refund Initiated - Successful!",
        `Your booking ${booking.ticketId} has been cancelled. A refund of ₹${refund} has been routed to your bank account (Ref: ${mockRef}).`
      );

      onCancelSuccess();
    }, 1200);
  };

  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-8" id="tdr_cancellation_panel">
      
      {/* Policy banner */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6 text-xs text-amber-800 leading-relaxed font-bold flex gap-2" id="cancellation_policy_alert">
        <AlertCircle className="w-5 h-5 text-amber-650 shrink-0" />
        <div>
          <span className="block font-black uppercase tracking-widest text-[10px] text-amber-800 mb-1">Official OTRS TDR Cancellation Policy</span>
          <span>Cancellations done greater than 24 hours prior to departure are eligible for a <strong>90% refund</strong>. Within 24 hours, a 50% refund is initiated. No refunds are allowed after the bus departs.</span>
        </div>
      </div>

      <div className="glass-panel rounded-3xl p-6 border border-slate-200/60 pill-shadow" id="tdr_cancellation_card">
        <h3 className="text-base font-black uppercase tracking-widest text-slate-900 pb-3 border-b border-slate-200/60 mb-5 flex items-center gap-2">
          <Trash2 className="w-5 h-5 text-rose-500" />
          <span>OTRS Electronic TDR Filing & Ticket Cancellation</span>
        </h3>

        {/* Form State Lookup */}
        {!booking && !success && (
          <form onSubmit={handleLookup} className="space-y-5" id="tdr_lookup_form">
            <div className="group">
              <label className="text-[10px] font-black text-slate-400 uppercase mb-1.5 block group-hover:text-rose-500 transition-colors">
                Enter Booked Ticket ID
              </label>
              <input
                id="input_cancellation_ticket_id"
                type="text"
                required
                placeholder="e.g. OTRS-SETC-94024"
                value={ticketId}
                onChange={(e) => setTicketId(e.target.value)}
                className="w-full bg-transparent text-sm font-black text-slate-800 border-b-2 border-slate-200 focus:outline-none focus:border-rose-500 py-1.5 transition-colors uppercase text-center tracking-wider"
              />
            </div>
            <button
              id="btn_submit_tdr_lookup"
              type="submit"
              className="w-full py-4 bg-slate-950 text-white font-black rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-all text-xs uppercase tracking-widest cursor-pointer shadow-md flex items-center justify-center gap-1.5"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
              <span>Search Booking</span>
            </button>
          </form>
        )}

        {/* Ticket Details with Cancellation button */}
        {booking && !success && (
          <div className="space-y-6 animate-fade-in" id="tdr_details_block">
            <div className="bg-[#F8FAFC] rounded-2xl p-5 border border-slate-200/60 text-xs text-slate-700 space-y-3.5" id="booking_details_sheet">
              <div className="flex justify-between border-b border-slate-200 pb-2 font-black text-slate-900 text-sm">
                <span>Reservation Summary</span>
                <span className="font-mono text-indigo-600">{booking.ticketId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-450 font-bold uppercase text-[9px] tracking-wider">Passenger Name:</span>
                <strong className="text-slate-900 font-black">{booking.passengerName}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-450 font-bold uppercase text-[9px] tracking-wider">Route:</span>
                <strong className="text-slate-900 font-black">{booking.source} ➔ {booking.destination}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-450 font-bold uppercase text-[9px] tracking-wider">Date:</span>
                <strong className="text-slate-900 font-black">{booking.onwardDate}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-450 font-bold uppercase text-[9px] tracking-wider">Seats Selected:</span>
                <strong className="text-indigo-700 font-black bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100">{booking.seats.join(', ')}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-455 font-bold uppercase text-[9px] tracking-wider">Original Fare:</span>
                <strong className="text-slate-900 font-black">₹{booking.totalFare}</strong>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 font-black text-slate-500">
                <span>Status:</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wide ${booking.status === 'Refunded' ? 'bg-rose-50 text-rose-600 border border-rose-100' : 'bg-emerald-50 text-emerald-700 border border-emerald-100'}`}>
                  {booking.status}
                </span>
              </div>
            </div>

            {/* Cancel Actions Panel */}
            {booking.status !== 'Refunded' && booking.status !== 'Cancelled' ? (
              <div className="space-y-4" id="cancellation_actions_panel">
                <div className="bg-red-50 border border-red-250 rounded-2xl p-5 text-center" id="refund_refund_estimate">
                  <span className="block text-[10px] font-black text-red-550 uppercase tracking-widest mb-1">Estimated Net Refund</span>
                  <span className="text-3xl font-black text-rose-600 tracking-tighter">₹{Math.floor(booking.totalFare * 0.9)}</span>
                  <span className="block text-[9px] text-slate-400 font-bold uppercase mt-1">90% of ticket value • No OTRS convenience fee deduction</span>
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    id="btn_tdr_dismiss"
                    onClick={() => setBooking(null)}
                    className="w-1/2 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black rounded-xl text-xs uppercase tracking-widest cursor-pointer"
                  >
                    Keep Booking
                  </button>
                  <button
                    type="button"
                    id="btn_confirm_cancel"
                    onClick={handleCancelTicket}
                    className="w-1/2 py-3.5 bg-rose-600 hover:bg-rose-700 text-white font-black rounded-xl text-xs uppercase tracking-widest shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
                  >
                    Confirm & File TDR
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-[#F8FAFC] text-slate-400 font-black text-center rounded-2xl text-xs">
                This ticket has already been processed for TDR / Refund.
              </div>
            )}
          </div>
        )}

        {/* Cancellation Success State */}
        {success && (
          <div className="text-center space-y-5 animate-fade-in" id="cancellation_success_state">
            <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 mx-auto">
              <CheckCircle className="w-6 h-6" />
            </div>

            <div>
              <h4 className="text-lg font-black uppercase text-slate-900 tracking-tight">{t.cancelSuccess}</h4>
              <p className="text-xs text-slate-400 mt-1 font-bold">Your OTRS Ticket reservation has been permanently voided.</p>
            </div>

            {/* Refund Receipt block */}
            <div className="bg-[#F8FAFC] border border-slate-200/60 rounded-3xl p-5 max-w-sm mx-auto space-y-3 text-left text-xs text-slate-700 pill-shadow" id="refund_receipt_card">
              <div className="flex justify-between border-b border-slate-200 pb-2 text-[9px] font-black text-slate-450 uppercase tracking-widest">
                <span>Refund Receipt</span>
                <span className="font-mono text-emerald-600 font-black">{refundRef}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-bold uppercase text-[9px]">Refund Amount:</span>
                <strong className="text-slate-900 font-black text-sm">₹{refundAmt}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-bold uppercase text-[9px]">Status:</span>
                <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.2 rounded text-[9px] font-black uppercase tracking-widest">Refund Initiated</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-bold uppercase text-[9px]">Method:</span>
                <strong className="text-slate-900 font-black">Original Payment Source</strong>
              </div>
            </div>

            <p className="text-[10px] text-slate-400 font-bold max-w-xs mx-auto">
              Most refunds are processed by our partnering PG instantly, and reflected within 24 hours.
            </p>

            <button
              id="btn_cancel_success_finish"
              onClick={() => {
                setBooking(null);
                setSuccess(false);
                setTicketId('');
              }}
              className="px-8 py-3.5 bg-slate-950 hover:bg-slate-800 text-white font-black rounded-xl text-xs uppercase tracking-widest cursor-pointer shadow-md"
            >
              Done
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
