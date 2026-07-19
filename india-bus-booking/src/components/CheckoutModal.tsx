import React, { useState, useEffect } from 'react';
import { TRANSLATIONS } from '../data/mockData';
import { Language, Bus } from '../types';
import { CreditCard, QrCode, Building, Wallet, ShieldCheck, Lock, CheckCircle2, RefreshCw } from 'lucide-react';

interface CheckoutModalProps {
  currentLanguage: Language;
  bus: Bus;
  selectedSeats: string[];
  passengerName: string;
  passengerEmail: string;
  passengerPhone: string;
  isSingleLady: boolean;
  onCancel: () => void;
  onPaymentSuccess: (ticketId: string) => void;
}

export default function CheckoutModal({
  currentLanguage,
  bus,
  selectedSeats,
  passengerName,
  passengerEmail,
  passengerPhone,
  isSingleLady,
  onCancel,
  onPaymentSuccess
}: CheckoutModalProps) {
  const t = TRANSLATIONS[currentLanguage];
  const [payMethod, setPayMethod] = useState<'upi' | 'card' | 'netbank' | 'wallet'>('upi');
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState(passengerName);
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [selectedBank, setSelectedBank] = useState('SBI');
  const [upiId, setUpiId] = useState(`${passengerPhone}@okaxis`);

  // Loading/OTP states
  const [step, setStep] = useState<'checkout' | 'processing' | 'otp' | 'success'>('checkout');
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState('');
  const [ticketId, setTicketId] = useState('');

  const totalFare = selectedSeats.length * bus.fare;

  const handlePaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('processing');
    
    // Simulate PG server processing delay of 1.5 seconds
    setTimeout(() => {
      setStep('otp');
    }, 1500);
  };

  const handleOtpVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp !== '123456' && otp !== '') {
      setOtpError('Invalid OTP. Please enter 123456 or leave empty for auto-confirm.');
      return;
    }

    setStep('processing');
    
    setTimeout(() => {
      // Generate a dynamic OTRS Ticket ID
      const randomId = `OTRS-${bus.id.replace('B-', '')}-${Math.floor(10000 + Math.random() * 90000)}`;
      setTicketId(randomId);
      setStep('success');
    }, 1200);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto" id="checkout_overlay">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full overflow-hidden my-8" id="checkout_modal_container">
        
        {/* Step Header */}
        <div className="bg-slate-950 px-6 py-5 flex justify-between items-center text-white" id="modal_header">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-400" />
            <h3 className="font-black text-xs uppercase tracking-widest">{t.secureCheckout}</h3>
          </div>
          {step === 'checkout' && (
            <button
              id="btn_close_checkout"
              onClick={onCancel}
              className="text-slate-400 hover:text-white font-black text-xs uppercase tracking-wider"
            >
              Cancel
            </button>
          )}
        </div>

        {/* View Switching */}
        {step === 'checkout' && (
          <div className="grid grid-cols-1 md:grid-cols-12" id="checkout_grid">
            
            {/* Left Side: Order details summary */}
            <div className="md:col-span-5 bg-[#F8FAFC] p-6 border-b md:border-b-0 md:border-r border-slate-200/60" id="order_detail_sidebar">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Reservation</span>
              <h4 className="text-lg font-black text-slate-900 leading-tight mb-4">{bus.name}</h4>

              <div className="space-y-3.5 text-xs text-slate-600 font-bold" id="order_list">
                <div className="flex justify-between border-b border-dashed border-slate-200 pb-1.5">
                  <span className="text-slate-400 uppercase text-[9px] tracking-wider">Seats</span>
                  <span className="text-slate-800 font-black">{selectedSeats.join(', ')}</span>
                </div>
                <div className="flex justify-between border-b border-dashed border-slate-200 pb-1.5">
                  <span className="text-slate-400 uppercase text-[9px] tracking-wider">Passenger</span>
                  <span className="text-slate-800 font-black truncate max-w-[120px]">{passengerName}</span>
                </div>
                <div className="flex justify-between border-b border-dashed border-slate-200 pb-1.5">
                  <span className="text-slate-400 uppercase text-[9px] tracking-wider">Phone</span>
                  <span className="text-slate-800 font-mono font-black">+91 {passengerPhone}</span>
                </div>
                <div className="flex justify-between border-b border-dashed border-slate-200 pb-1.5">
                  <span className="text-slate-400 uppercase text-[9px] tracking-wider">Class</span>
                  <span className="text-slate-800 font-black">{bus.type}</span>
                </div>
                {isSingleLady && (
                  <div className="bg-pink-100 text-pink-700 px-2.5 py-1.5 rounded-lg border border-pink-200 text-[10px] font-black uppercase text-center tracking-wider">
                    Priority Lady Seating
                  </div>
                )}
              </div>

              <div className="mt-8 pt-4 border-t border-slate-200" id="summary_total_row">
                <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest block">Grand Total</span>
                <span className="text-3xl font-black text-slate-900 tracking-tighter">₹{totalFare}</span>
                <span className="block text-[8px] text-slate-400 font-black tracking-widest uppercase mt-1">Verified Net Amount</span>
              </div>
            </div>

            {/* Right Side: Secure payment fields */}
            <form onSubmit={handlePaySubmit} className="md:col-span-7 p-6 flex flex-col justify-between" id="pg_payment_form">
              <div>
                <h5 className="font-black text-slate-900 text-xs uppercase tracking-widest mb-4">Select Payment Channel</h5>

                {/* Vertical Payment Tabs selection */}
                <div className="grid grid-cols-4 gap-2 mb-6" id="pg_channel_tabs">
                  <button
                    type="button"
                    id="pg_tab_upi"
                    onClick={() => setPayMethod('upi')}
                    className={`p-2.5 rounded-xl border text-center flex flex-col items-center justify-center gap-1 transition-all ${
                      payMethod === 'upi'
                        ? 'bg-indigo-50 border-indigo-600 text-indigo-700 font-black'
                        : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    <QrCode className="w-5 h-5" />
                    <span className="text-[9px] font-black uppercase tracking-wider">UPI</span>
                  </button>

                  <button
                    type="button"
                    id="pg_tab_card"
                    onClick={() => setPayMethod('card')}
                    className={`p-2.5 rounded-xl border text-center flex flex-col items-center justify-center gap-1 transition-all ${
                      payMethod === 'card'
                        ? 'bg-indigo-50 border-indigo-600 text-indigo-700 font-black'
                        : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    <CreditCard className="w-5 h-5" />
                    <span className="text-[9px] font-black uppercase tracking-wider">Cards</span>
                  </button>

                  <button
                    type="button"
                    id="pg_tab_netbank"
                    onClick={() => setPayMethod('netbank')}
                    className={`p-2.5 rounded-xl border text-center flex flex-col items-center justify-center gap-1 transition-all ${
                      payMethod === 'netbank'
                        ? 'bg-indigo-50 border-indigo-600 text-indigo-700 font-black'
                        : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    <Building className="w-5 h-5" />
                    <span className="text-[9px] font-black uppercase tracking-wider">Net</span>
                  </button>

                  <button
                    type="button"
                    id="pg_tab_wallet"
                    onClick={() => setPayMethod('wallet')}
                    className={`p-2.5 rounded-xl border text-center flex flex-col items-center justify-center gap-1 transition-all ${
                      payMethod === 'wallet'
                        ? 'bg-indigo-50 border-indigo-600 text-indigo-700 font-black'
                        : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    <Wallet className="w-5 h-5" />
                    <span className="text-[9px] font-black uppercase tracking-wider">Wallet</span>
                  </button>
                </div>

                {/* Sub-form inputs based on selected channel */}
                {payMethod === 'upi' && (
                  <div className="space-y-4" id="upi_pg_inputs">
                    <div className="flex flex-col items-center justify-center bg-slate-50 p-4 rounded-2xl border border-dashed border-slate-200 text-center" id="qr_canvas">
                      {/* Generated Vector QR Code */}
                      <div className="w-24 h-24 bg-white p-2 border border-slate-200 shadow-xs flex items-center justify-center relative mb-2">
                        <div className="grid grid-cols-5 gap-1.5 w-full h-full">
                          <div className="bg-slate-900 rounded-xs"></div>
                          <div className="bg-slate-900 rounded-xs"></div>
                          <div className="bg-slate-300 rounded-xs"></div>
                          <div className="bg-slate-900 rounded-xs"></div>
                          <div className="bg-slate-900 rounded-xs"></div>

                          <div className="bg-slate-300 rounded-xs"></div>
                          <div className="bg-slate-900 rounded-xs"></div>
                          <div className="bg-slate-900 rounded-xs"></div>
                          <div className="bg-slate-300 rounded-xs"></div>
                          <div className="bg-slate-300 rounded-xs"></div>

                          <div className="bg-slate-900 rounded-xs"></div>
                          <div className="bg-slate-300 rounded-xs"></div>
                          <div className="bg-slate-900 rounded-xs"></div>
                          <div className="bg-slate-900 rounded-xs"></div>
                          <div className="bg-slate-300 rounded-xs"></div>

                          <div className="bg-slate-300 rounded-xs"></div>
                          <div className="bg-slate-900 rounded-xs"></div>
                          <div className="bg-slate-300 rounded-xs"></div>
                          <div className="bg-slate-900 rounded-xs"></div>
                          <div className="bg-slate-900 rounded-xs"></div>

                          <div className="bg-slate-900 rounded-xs"></div>
                          <div className="bg-slate-300 rounded-xs"></div>
                          <div className="bg-slate-900 rounded-xs"></div>
                          <div className="bg-slate-300 rounded-xs"></div>
                          <div className="bg-slate-900 rounded-xs"></div>
                        </div>
                        <div className="absolute inset-0 bg-transparent flex items-center justify-center">
                          <span className="text-[10px] font-black bg-white px-1 py-0.5 border border-slate-200 text-indigo-600">UPI</span>
                        </div>
                      </div>
                      <span className="text-[10px] text-slate-400 font-bold">Scan QR using BHIM UPI, GPay, or PhonePe App</span>
                    </div>

                    <div className="group">
                      <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block group-hover:text-indigo-600 transition-colors">Virtual Payment Address (VPA)</label>
                      <input
                        id="input_upi_vpa"
                        type="text"
                        placeholder="commuter@upi"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        className="w-full bg-transparent text-sm font-black text-slate-800 border-b-2 border-slate-200 focus:outline-none focus:border-indigo-600 py-1 transition-colors"
                      />
                    </div>
                  </div>
                )}

                {payMethod === 'card' && (
                  <div className="space-y-4" id="card_pg_inputs">
                    <div className="group">
                      <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block group-hover:text-indigo-600 transition-colors">Cardholder Name</label>
                      <input
                        id="input_card_name"
                        type="text"
                        required
                        placeholder="NAME ON CARD"
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value.toUpperCase())}
                        className="w-full bg-transparent text-sm font-black text-slate-800 border-b-2 border-slate-200 focus:outline-none focus:border-indigo-600 py-1 transition-colors uppercase"
                      />
                    </div>

                    <div className="group">
                      <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block group-hover:text-indigo-600 transition-colors">16-Digit Card Number</label>
                      <input
                        id="input_card_number"
                        type="text"
                        required
                        pattern="[0-9]{16}"
                        placeholder="4321876543210987"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value.replace(/\s+/g, ''))}
                        className="w-full bg-transparent text-sm font-black text-slate-800 border-b-2 border-slate-200 focus:outline-none focus:border-indigo-600 py-1 transition-colors"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="group">
                        <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block group-hover:text-indigo-600 transition-colors">Expiry MM/YY</label>
                        <input
                          id="input_card_expiry"
                          type="text"
                          required
                          placeholder="MM/YY"
                          pattern="(0[1-9]|1[0-2])\/[0-9]{2}"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          className="w-full bg-transparent text-sm font-black text-slate-800 border-b-2 border-slate-200 focus:outline-none focus:border-indigo-600 py-1 transition-colors"
                        />
                      </div>

                      <div className="group">
                        <label className="text-[10px] font-black text-slate-400 uppercase mb-1 block group-hover:text-indigo-600 transition-colors">CVV Code</label>
                        <input
                          id="input_card_cvv"
                          type="password"
                          required
                          pattern="[0-9]{3}"
                          placeholder="***"
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value)}
                          className="w-full bg-transparent text-sm font-black text-slate-800 border-b-2 border-slate-200 focus:outline-none focus:border-indigo-600 py-1 transition-colors"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {payMethod === 'netbank' && (
                  <div className="space-y-4" id="netbank_pg_inputs">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Choose Banking Portal</label>
                    <select
                      id="select_netbank_bank"
                      value={selectedBank}
                      onChange={(e) => setSelectedBank(e.target.value)}
                      className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-xs font-black bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    >
                      <option value="SBI">State Bank of India (SBI)</option>
                      <option value="HDFC">HDFC Bank</option>
                      <option value="ICICI">ICICI Bank</option>
                      <option value="AXIS">Axis Bank</option>
                      <option value="PNB">Punjab National Bank (PNB)</option>
                    </select>
                    <p className="text-[10px] text-slate-400 font-bold leading-relaxed">
                      You will be redirected securely to your selected bank's login portal to complete verification.
                    </p>
                  </div>
                )}

                {payMethod === 'wallet' && (
                  <div className="space-y-4" id="wallet_pg_inputs">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Choose Linked Mobile Wallet</label>
                    <div className="grid grid-cols-2 gap-3" id="wallet_choices">
                      {['Paytm Wallet', 'Amazon Pay', 'PhonePe Wallet', 'Mobikwik'].map(wal => (
                        <button
                          key={wal}
                          type="button"
                          className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-black hover:border-indigo-600 hover:text-indigo-600 transition-all text-left"
                        >
                          👛 {wal}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Secure submission action */}
              <div className="mt-8 pt-4 border-t border-slate-100" id="payment_submit_row">
                <button
                  type="submit"
                  id="btn_submit_pg_payment"
                  className="w-full py-4 bg-slate-950 text-white font-black rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg text-xs uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Lock className="w-4 h-4 text-emerald-400" />
                  <span>Verify & Pay ₹{totalFare}</span>
                </button>
                <div className="flex items-center justify-center gap-1.5 mt-2.5 text-[10px] text-slate-400 font-black uppercase tracking-wider">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  <span>256-Bit SSL Secured Encryption</span>
                </div>
              </div>
            </form>

          </div>
        )}

        {/* Processing State spinner */}
        {step === 'processing' && (
          <div className="p-16 text-center flex flex-col items-center justify-center" id="processing_pg_state">
            <RefreshCw className="w-12 h-12 text-indigo-600 animate-spin mb-4" />
            <h4 className="text-base font-black uppercase tracking-wider text-slate-900">Authorizing Secure Transaction...</h4>
            <p className="text-xs text-slate-400 mt-1 max-w-sm font-medium">Please do not refresh the page. We are communicating with Razorpay secure networks.</p>
          </div>
        )}

        {/* OTP Verification Prompt */}
        {step === 'otp' && (
          <form onSubmit={handleOtpVerify} className="p-8 max-w-md mx-auto text-center space-y-6" id="otp_pg_form">
            <div className="w-12 h-12 bg-amber-50 rounded-full flex items-center justify-center text-amber-500 mx-auto">
              <ShieldCheck className="w-6 h-6" />
            </div>

            <div>
              <h4 className="text-base font-black uppercase text-slate-900">Verify Gateway OTP</h4>
              <p className="text-xs text-slate-450 mt-1 font-bold">
                A 6-digit verification code has been sent to your device ending with <strong>{passengerPhone.slice(-4)}</strong>.
              </p>
            </div>

            <div className="space-y-2">
              <input
                id="input_otp_code"
                type="password"
                maxLength={6}
                placeholder="Enter 123456"
                value={otp}
                onChange={(e) => {
                  setOtp(e.target.value);
                  setOtpError('');
                }}
                className="w-full text-center tracking-widest px-4 py-3 border-2 border-slate-900 rounded-2xl text-lg font-black focus:outline-none focus:ring-2 focus:ring-indigo-600 bg-[#F8FAFC]"
              />
              {otpError && <p className="text-xs text-rose-600 font-black uppercase">{otpError}</p>}
              <p className="text-[10px] text-indigo-600 font-black uppercase">Passcode tip: Use <strong>123456</strong> to bypass checkout validation</p>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                id="btn_cancel_otp"
                onClick={onCancel}
                className="w-1/2 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black rounded-xl text-xs uppercase tracking-widest"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="btn_submit_otp"
                className="w-1/2 py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-black rounded-xl text-xs uppercase tracking-widest"
              >
                Approve
              </button>
            </div>
          </form>
        )}

        {/* Booking Successful Screen */}
        {step === 'success' && (
          <div className="p-8 text-center space-y-6" id="payment_success_box">
            <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-500 mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div>
              <h4 className="text-2xl font-black uppercase tracking-tight text-slate-900">Booking Confirmed!</h4>
              <p className="text-xs text-emerald-600 font-black uppercase mt-1 tracking-wider">Seat Reserved Successfully via OTRS Network</p>
            </div>

            {/* Generated ticket info board */}
            <div className="bg-[#F8FAFC] border border-slate-200/60 rounded-3xl p-6 text-left max-w-sm mx-auto space-y-3.5 text-xs text-slate-700 pill-shadow" id="receipt_board">
              <div className="flex justify-between items-center pb-2 border-b border-slate-250">
                <span className="font-black text-slate-400 uppercase tracking-widest text-[9px]">Ticket ID</span>
                <span className="font-mono font-black text-slate-900 text-sm">{ticketId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-bold uppercase text-[9px]">Commuter:</span>
                <strong className="text-slate-900 font-black">{passengerName}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-bold uppercase text-[9px]">Route:</span>
                <strong className="text-slate-900 font-black">{bus.route[0]} ➔ {bus.route[bus.route.length-1]}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-bold uppercase text-[9px]">Reserved Seats:</span>
                <strong className="text-slate-900 font-mono font-black bg-indigo-50 text-indigo-700 px-1.5 py-0.5 border border-indigo-100 rounded-lg">{selectedSeats.join(', ')}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-bold uppercase text-[9px]">Fare Paid:</span>
                <strong className="text-slate-900 font-black">₹{totalFare}</strong>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 font-bold max-w-xs mx-auto">
              An SMS with confirmation & GPS tracking details is dispatched. Boarding departure push alerts are active!
            </p>

            <button
              id="btn_payment_complete_exit"
              onClick={() => onPaymentSuccess(ticketId)}
              className="px-8 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-2xl text-xs uppercase tracking-widest shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
            >
              Ticket Dashboard
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
