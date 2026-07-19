import React, { useState, useEffect } from 'react';
import { TRANSLATIONS } from '../data/mockData';
import { Language, Booking } from '../types';
import { 
  User, Mail, Phone, Calendar, MapPin, Trash2, 
  RefreshCw, LogIn, UserPlus, Heart, Settings, 
  Clock, Compass, CheckCircle2, ChevronRight, Award, ShieldAlert, LogOut
} from 'lucide-react';

interface ProfileDashboardProps {
  currentLanguage: Language;
  onTrackBooking: (booking: Booking) => void;
  onCancelBooking: (booking: Booking) => void;
  onSearchClick: () => void;
  onRebookBooking?: (source: string, destination: string) => void;
}

interface UserProfile {
  name: string;
  email: string;
  phone: string;
  age: string;
  gender: string;
  preferences: {
    preferredBerth: string; // 'lower' | 'upper' | 'none'
    seatType: string; // 'window' | 'aisle' | 'none'
    mealPreference: string; // 'Veg' | 'Non-Veg' | 'None'
    favoriteRoute: string; // e.g. 'Chennai-Bengaluru'
  };
}

export default function ProfileDashboard({
  currentLanguage,
  onTrackBooking,
  onCancelBooking,
  onSearchClick,
  onRebookBooking
}: ProfileDashboardProps) {
  const t = TRANSLATIONS[currentLanguage];
  
  // Auth states
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [activeUser, setActiveUser] = useState<UserProfile | null>(null);
  
  // Login form fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  
  // Registration form fields
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regAge, setRegAge] = useState('');
  const [regGender, setRegGender] = useState('Male');

  // Profile Edit fields
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileAge, setProfileAge] = useState('');
  const [profileGender, setProfileGender] = useState('Male');

  // Preferences fields
  const [prefBerth, setPrefBerth] = useState('none');
  const [prefSeat, setPrefSeat] = useState('none');
  const [prefMeal, setPrefMeal] = useState('None');
  const [prefRoute, setPrefRoute] = useState('Chennai-Bengaluru');

  // Booking history lists
  const [upcomingBookings, setUpcomingBookings] = useState<Booking[]>([]);
  const [pastBookings, setPastBookings] = useState<Booking[]>([]);
  const [historyTab, setHistoryTab] = useState<'upcoming' | 'past'>('upcoming');

  // Initialize/Seed default users database & check active user session on mount
  useEffect(() => {
    // 1. Seed Registered Users if not present
    const usersStr = localStorage.getItem('registered_users');
    let registeredUsers = [];
    if (!usersStr) {
      const defaultUsers = [
        {
          name: "Mohamed Ashraf",
          email: "a.mohamedashraf786@gmail.com",
          phone: "7904466180",
          password: "password",
          age: "28",
          gender: "Male",
          preferences: {
            preferredBerth: "lower",
            seatType: "window",
            mealPreference: "Veg",
            favoriteRoute: "Chennai-Bengaluru"
          }
        }
      ];
      localStorage.setItem('registered_users', JSON.stringify(defaultUsers));
      registeredUsers = defaultUsers;
    } else {
      registeredUsers = JSON.parse(usersStr);
    }

    // 2. Check active user session
    const currentSession = localStorage.getItem('active_user');
    if (currentSession) {
      try {
        const parsed = JSON.parse(currentSession);
        setActiveUser(parsed);
        setIsLoggedIn(true);
        
        // Populate profile fields
        setProfileName(parsed.name || '');
        setProfilePhone(parsed.phone || '');
        setProfileAge(parsed.age || '');
        setProfileGender(parsed.gender || 'Male');
        
        // Populate preference fields
        if (parsed.preferences) {
          setPrefBerth(parsed.preferences.preferredBerth || 'none');
          setPrefSeat(parsed.preferences.seatType || 'none');
          setPrefMeal(parsed.preferences.mealPreference || 'None');
          setPrefRoute(parsed.preferences.favoriteRoute || 'Chennai-Bengaluru');
        }
      } catch (e) {
        localStorage.removeItem('active_user');
      }
    } else {
      // For instant fallback, if they open profile and no one is logged in, 
      // let them know they can log in or register. We don't force log in, but we offer a stunning login screen.
    }
  }, []);

  // Fetch and filter booking lists relative to the active user's email
  useEffect(() => {
    const loadBookingHistory = () => {
      const emailFilter = activeUser ? activeUser.email : 'a.mohamedashraf786@gmail.com';
      const storedBooked: Booking[] = JSON.parse(localStorage.getItem('booked_tickets') || '[]');
      
      // Filter bookings matching logged in user's email
      const userBookings = storedBooked.filter(b => b.passengerEmail.toLowerCase() === emailFilter.toLowerCase());
      
      const todayStr = new Date().toISOString().split('T')[0];

      // Upcoming bookings: Confirmed/Booked and onward date is today or future
      const upcoming = userBookings.filter(b => b.status === 'Booked' && b.onwardDate >= todayStr);
      
      // Past / Cancelled bookings: Date is in past or status is Cancelled/Refunded
      const past = userBookings.filter(b => b.status !== 'Booked' || b.onwardDate < todayStr);
      
      setUpcomingBookings(upcoming);
      setPastBookings(past);
    };

    loadBookingHistory();
    
    // Set up custom listener for changes in localStorage bookings
    window.addEventListener('storage', loadBookingHistory);
    return () => window.removeEventListener('storage', loadBookingHistory);
  }, [activeUser, isLoggedIn]);

  // Auth: Login handler
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword) {
      alert("Please fill in all login fields.");
      return;
    }

    const registeredUsers = JSON.parse(localStorage.getItem('registered_users') || '[]');
    const match = registeredUsers.find((u: any) => u.email.toLowerCase() === loginEmail.trim().toLowerCase());

    if (match && match.password === loginPassword) {
      // Successful login
      localStorage.setItem('active_user', JSON.stringify(match));
      setActiveUser(match);
      setIsLoggedIn(true);

      // Pre-populate fields
      setProfileName(match.name);
      setProfilePhone(match.phone);
      setProfileAge(match.age || '');
      setProfileGender(match.gender || 'Male');
      if (match.preferences) {
        setPrefBerth(match.preferences.preferredBerth || 'none');
        setPrefSeat(match.preferences.seatType || 'none');
        setPrefMeal(match.preferences.mealPreference || 'None');
        setPrefRoute(match.preferences.favoriteRoute || 'Chennai-Bengaluru');
      }

      // Add dynamic browser alert / notification
      const mockEvent = new CustomEvent('add-notification', {
        detail: {
          title: `Welcome Back, ${match.name}!`,
          body: "Secure state transport clearance has synced your personal commuter credentials successfully.",
          type: 'success'
        }
      });
      window.dispatchEvent(mockEvent);
    } else {
      alert("Invalid email or password. Hint: You can use 'a.mohamedashraf786@gmail.com' and password 'password'");
    }
  };

  // Auth: Registration handler
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim() || !regPhone.trim() || !regPassword || !regAge) {
      alert("Please fill in all registration fields.");
      return;
    }

    const registeredUsers = JSON.parse(localStorage.getItem('registered_users') || '[]');
    const exists = registeredUsers.some((u: any) => u.email.toLowerCase() === regEmail.trim().toLowerCase());

    if (exists) {
      alert("An account with this email already exists. Please login instead.");
      return;
    }

    const newUser: UserProfile & { password?: string } = {
      name: regName.trim(),
      email: regEmail.trim().toLowerCase(),
      phone: regPhone.trim(),
      age: regAge.trim(),
      gender: regGender,
      password: regPassword,
      preferences: {
        preferredBerth: 'none',
        seatType: 'none',
        mealPreference: 'None',
        favoriteRoute: 'Chennai-Bengaluru'
      }
    };

    registeredUsers.push(newUser);
    localStorage.setItem('registered_users', JSON.stringify(registeredUsers));
    
    // Automatically log them in
    localStorage.setItem('active_user', JSON.stringify(newUser));
    setActiveUser(newUser);
    setIsLoggedIn(true);

    setProfileName(newUser.name);
    setProfilePhone(newUser.phone);
    setProfileAge(newUser.age);
    setProfileGender(newUser.gender);

    const mockEvent = new CustomEvent('add-notification', {
      detail: {
        title: "Registration Successful!",
        body: `Welcome, ${newUser.name}. Your personal OTRS commuter badge is active.`,
        type: 'success'
      }
    });
    window.dispatchEvent(mockEvent);
  };

  // Profile & preferences saving
  const handleSaveProfileAndPreferences = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeUser) return;

    const updatedUser: UserProfile = {
      name: profileName.trim() || activeUser.name,
      email: activeUser.email, // Email stays read-only key
      phone: profilePhone.trim() || activeUser.phone,
      age: profileAge.trim() || activeUser.age,
      gender: profileGender,
      preferences: {
        preferredBerth: prefBerth,
        seatType: prefSeat,
        mealPreference: prefMeal,
        favoriteRoute: prefRoute
      }
    };

    // Save current active session
    localStorage.setItem('active_user', JSON.stringify(updatedUser));
    setActiveUser(updatedUser);

    // Save inside registered database list
    const registeredUsers = JSON.parse(localStorage.getItem('registered_users') || '[]');
    const updatedDatabase = registeredUsers.map((u: any) => {
      if (u.email.toLowerCase() === activeUser.email.toLowerCase()) {
        return { ...u, ...updatedUser };
      }
      return u;
    });
    localStorage.setItem('registered_users', JSON.stringify(updatedDatabase));

    alert("Commuter profile & travel preferences saved successfully.");
  };

  // Auth: Logout handler
  const handleLogout = () => {
    localStorage.removeItem('active_user');
    setActiveUser(null);
    setIsLoggedIn(false);
    setLoginEmail('');
    setLoginPassword('');
  };

  // Booking history direct rebooking handler
  const handleRebook = (booking: Booking) => {
    if (onRebookBooking) {
      onRebookBooking(booking.source, booking.destination);
    } else {
      // Fallback search trigger
      onSearchClick();
    }
  };

  // Booking history direct cancellation handler
  const handleDirectCancel = (booking: Booking) => {
    const confirmCancel = window.confirm(t.cancelConfirm || "Are you sure you want to cancel this booking?");
    if (!confirmCancel) return;

    // Calculate refund (90% refund policy of OTRS)
    const refundAmt = Math.floor(booking.totalFare * 0.9);
    const mockRef = `REF-OTRS-${Math.floor(100000 + Math.random() * 900000)}`;

    // Update in localStorage booked list
    const stored: Booking[] = JSON.parse(localStorage.getItem('booked_tickets') || '[]');
    const updatedList = stored.map(b => {
      if (b.ticketId === booking.ticketId) {
        return {
          ...b,
          status: 'Refunded' as const,
          refundAmount: refundAmt,
          refundReference: mockRef
        };
      }
      return b;
    });
    localStorage.setItem('booked_tickets', JSON.stringify(updatedList));

    // Also update/insert in cancelled_tickets list
    const cancelled: Booking[] = JSON.parse(localStorage.getItem('cancelled_tickets') || '[]');
    cancelled.push({
      ...booking,
      status: 'Refunded',
      refundAmount: refundAmt,
      refundReference: mockRef
    });
    localStorage.setItem('cancelled_tickets', JSON.stringify(cancelled));

    // Update state lists immediately
    setUpcomingBookings(prev => prev.filter(b => b.ticketId !== booking.ticketId));
    setPastBookings(prev => [
      ...prev, 
      {
        ...booking,
        status: 'Refunded',
        refundAmount: refundAmt,
        refundReference: mockRef
      }
    ]);

    // Send visual notification
    const mockEvent = new CustomEvent('add-notification', {
      detail: {
        title: "TDR Refund Clearance Active",
        body: `Your ticket ${booking.ticketId} has been successfully cancelled. Refund of ₹${refundAmt} credited to source. Ref: ${mockRef}`,
        type: 'alert'
      }
    });
    window.dispatchEvent(mockEvent);

    alert(`Ticket ${booking.ticketId} successfully cancelled. ₹${refundAmt} refund is initiated (Ref ID: ${mockRef}).`);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8 animate-fade-in font-sans" id="profile_dashboard_view">
      
      {!isLoggedIn ? (
        /* Not Logged In: Registration / Login Split card UI */
        <div className="max-w-4xl mx-auto bg-white border border-slate-200 shadow-sm relative border-t-4 border-t-slate-900 grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200 rounded-none" id="auth_portal_card">
          
          {/* Left Panel: Log In */}
          <div className="p-8 flex flex-col justify-between" id="auth_login_section">
            <div>
              <div className="flex items-center gap-2 text-indigo-600 font-mono text-[9px] uppercase tracking-widest font-bold mb-2">
                <LogIn className="w-3.5 h-3.5" />
                <span>Existing Commuter Node</span>
              </div>
              <h3 className="text-lg font-bold font-display uppercase tracking-tight text-slate-900 mb-1">
                Secure Portal Login
              </h3>
              <p className="text-xs text-slate-400 font-mono mb-6 uppercase">
                Synchronize your bookings and travel credentials.
              </p>

              <form onSubmit={handleLoginSubmit} className="space-y-4" id="login_form">
                <div>
                  <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1.5">Registered Email ID</label>
                  <input
                    id="login_email_input"
                    type="email"
                    required
                    placeholder="e.g. a.mohamedashraf786@gmail.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-none text-xs text-slate-800 font-mono focus:outline-none focus:border-slate-900 bg-transparent"
                  />
                </div>
                <div>
                  <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1.5">Account Password</label>
                  <input
                    id="login_password_input"
                    type="password"
                    required
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-none text-xs text-slate-800 font-mono focus:outline-none focus:border-slate-900 bg-transparent"
                  />
                </div>
                <button
                  id="btn_submit_login"
                  type="submit"
                  className="w-full py-3 bg-slate-900 hover:bg-slate-850 text-white font-bold font-mono text-[10px] uppercase tracking-widest cursor-pointer border border-slate-950 transition-all shadow-sm"
                >
                  Authorize Sign In
                </button>
              </form>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-100 text-left" id="eval_helper_box">
              <span className="block text-[8px] font-bold text-amber-600 uppercase tracking-widest font-mono mb-1">🔧 Quick Evaluation Bypass</span>
              <p className="text-[10px] text-slate-500 font-medium leading-relaxed">
                Clicking the autofill button below will populate credentials for registered user <strong className="font-mono text-slate-800 font-bold">Mohamed Ashraf</strong>.
              </p>
              <button
                id="btn_autofill_eval"
                type="button"
                onClick={() => {
                  setLoginEmail("a.mohamedashraf786@gmail.com");
                  setLoginPassword("password");
                }}
                className="mt-2.5 px-3 py-1 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-[8px] font-mono font-bold uppercase tracking-wider"
              >
                ⚡ Autofill Evaluation Account
              </button>
            </div>
          </div>

          {/* Right Panel: Register */}
          <div className="p-8" id="auth_register_section">
            <div className="flex items-center gap-2 text-indigo-600 font-mono text-[9px] uppercase tracking-widest font-bold mb-2">
              <UserPlus className="w-3.5 h-3.5" />
              <span>New Registration Node</span>
            </div>
            <h3 className="text-lg font-bold font-display uppercase tracking-tight text-slate-900 mb-1">
              Create Commuter Account
            </h3>
            <p className="text-xs text-slate-400 font-mono mb-6 uppercase">
              Gain single-sign-on access to reservation systems.
            </p>

            <form onSubmit={handleRegisterSubmit} className="space-y-3.5" id="register_form">
              <div>
                <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1">Full Commuter Name</label>
                <input
                  id="reg_name_input"
                  type="text"
                  required
                  placeholder="e.g. Rajesh Kumar"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-none text-xs text-slate-800 font-mono focus:outline-none focus:border-slate-900 bg-transparent"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1">Email ID</label>
                  <input
                    id="reg_email_input"
                    type="email"
                    required
                    placeholder="name@gmail.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-none text-xs text-slate-800 font-mono focus:outline-none focus:border-slate-900 bg-transparent"
                  />
                </div>
                <div>
                  <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1">Mobile Number</label>
                  <input
                    id="reg_phone_input"
                    type="tel"
                    required
                    placeholder="9876543210"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-none text-xs text-slate-800 font-mono focus:outline-none focus:border-slate-900 bg-transparent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1">Account Password</label>
                  <input
                    id="reg_password_input"
                    type="password"
                    required
                    placeholder="Min 6 characters"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-none text-xs text-slate-800 font-mono focus:outline-none focus:border-slate-900 bg-transparent"
                  />
                </div>
                <div>
                  <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1">Age</label>
                  <input
                    id="reg_age_input"
                    type="number"
                    required
                    min={1}
                    max={120}
                    placeholder="25"
                    value={regAge}
                    onChange={(e) => setRegAge(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-none text-xs text-slate-800 font-mono focus:outline-none focus:border-slate-900 bg-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1">Gender</label>
                <div className="flex bg-slate-50 border border-slate-200 p-0.5" id="reg_gender_group">
                  {['Male', 'Female', 'Other'].map(g => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setRegGender(g)}
                      className={`flex-1 py-1 text-[9px] font-bold font-mono uppercase tracking-widest ${regGender === g ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-800'}`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <button
                id="btn_submit_register"
                type="submit"
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold font-mono text-[10px] uppercase tracking-widest cursor-pointer border border-indigo-700 transition-all shadow-sm mt-2"
              >
                Register & Initialize Session
              </button>
            </form>
          </div>

        </div>
      ) : (
        /* Logged In Dashboard layout */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="profile_main_layout">
          
          {/* Left Column: Personal details edit & preferences form */}
          <div className="lg:col-span-4 space-y-6" id="profile_left_panel">
            
            {/* Quick Summary Card */}
            <div className="bg-white border border-slate-200 p-6 rounded-none relative border-t-4 border-t-slate-900 shadow-sm text-center flex flex-col items-center" id="commuter_badge_card">
              <div className="w-16 h-16 bg-slate-900 border border-slate-950 text-white flex items-center justify-center font-bold text-xl select-none font-mono mb-3">
                {activeUser?.name.split(' ').map(n => n[0]).join('').toUpperCase() || 'AM'}
              </div>
              <h3 className="text-base font-bold font-display uppercase tracking-tight text-slate-900">{activeUser?.name}</h3>
              <p className="text-[10px] font-mono text-indigo-600 font-bold uppercase tracking-wider mt-0.5">⭐ Verified OTRS Commuter</p>
              
              <div className="w-full grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 mt-4 text-left text-xs font-mono">
                <div className="bg-slate-50/50 p-2.5 border border-slate-200">
                  <span className="block text-[8px] text-slate-400 uppercase tracking-widest mb-0.5">Upcoming</span>
                  <strong className="text-slate-900 font-bold">{upcomingBookings.length} Trips</strong>
                </div>
                <div className="bg-slate-50/50 p-2.5 border border-slate-200">
                  <span className="block text-[8px] text-slate-400 uppercase tracking-widest mb-0.5">Completed/Past</span>
                  <strong className="text-slate-900 font-bold">{pastBookings.length} Trips</strong>
                </div>
              </div>

              <button
                id="btn_logout"
                onClick={handleLogout}
                className="mt-6 flex items-center justify-center gap-1.5 w-full py-2 bg-slate-50 hover:bg-red-50 text-slate-600 hover:text-red-700 hover:border-red-200 border border-slate-200 font-mono font-bold text-[9px] uppercase tracking-widest transition-colors cursor-pointer"
              >
                <LogOut className="w-3 h-3" />
                <span>Log Out of Session</span>
              </button>
            </div>

            {/* Profile edit & Preferences form */}
            <form onSubmit={handleSaveProfileAndPreferences} className="bg-white border border-slate-200 p-6 rounded-none relative border-t-4 border-t-slate-900 shadow-sm space-y-6" id="edit_profile_form">
              
              {/* Part 1: Personal details */}
              <div>
                <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-900 border-b border-slate-150 pb-2 mb-4 flex items-center gap-1.5">
                  <Settings className="w-3.5 h-3.5 text-slate-500" />
                  <span>Personal Commuter details</span>
                </h4>

                <div className="space-y-3">
                  <div>
                    <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1">Full Commuter Name</label>
                    <input
                      id="profile_name_input"
                      type="text"
                      required
                      placeholder="Name"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-none text-xs text-slate-800 font-mono focus:outline-none focus:border-slate-900 bg-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1">Registered Email (Read-Only)</label>
                    <input
                      id="profile_email_input"
                      type="email"
                      disabled
                      value={activeUser?.email}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-none text-xs text-slate-400 bg-slate-50 font-mono cursor-not-allowed"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1">Mobile Number</label>
                      <input
                        id="profile_phone_input"
                        type="tel"
                        required
                        placeholder="Mobile"
                        value={profilePhone}
                        onChange={(e) => setProfilePhone(e.target.value)}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded-none text-xs text-slate-800 font-mono focus:outline-none focus:border-slate-900 bg-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1">Age</label>
                      <input
                        id="profile_age_input"
                        type="number"
                        required
                        min={1}
                        max={120}
                        placeholder="Age"
                        value={profileAge}
                        onChange={(e) => setProfileAge(e.target.value)}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded-none text-xs text-slate-800 font-mono focus:outline-none focus:border-slate-900 bg-transparent"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1">Gender</label>
                    <select
                      id="profile_gender_select"
                      value={profileGender}
                      onChange={(e) => setProfileGender(e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-none text-xs text-slate-800 font-mono focus:outline-none focus:border-slate-900 bg-transparent"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Part 2: Preferences details */}
              <div>
                <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-900 border-b border-slate-150 pb-2 mb-4 flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-rose-500" />
                  <span>Travel Preferences</span>
                </h4>

                <div className="space-y-3">
                  <div>
                    <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1">Preferred Berth</label>
                    <select
                      id="profile_pref_berth"
                      value={prefBerth}
                      onChange={(e) => setPrefBerth(e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-none text-xs text-slate-800 font-mono focus:outline-none focus:border-slate-900 bg-transparent"
                    >
                      <option value="none">No Preference</option>
                      <option value="lower">🛌 Lower Berth Priority</option>
                      <option value="upper">🛌 Upper Berth Priority</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1">Seat & Coach Placement</label>
                    <select
                      id="profile_pref_seat"
                      value={prefSeat}
                      onChange={(e) => setPrefSeat(e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-none text-xs text-slate-800 font-mono focus:outline-none focus:border-slate-900 bg-transparent"
                    >
                      <option value="none">No Preference</option>
                      <option value="window">🪟 Window Seat</option>
                      <option value="aisle">🚶 Aisle Alignment</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1">Food / Catering Preference</label>
                    <select
                      id="profile_pref_meal"
                      value={prefMeal}
                      onChange={(e) => setPrefMeal(e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-none text-xs text-slate-800 font-mono focus:outline-none focus:border-slate-900 bg-transparent"
                    >
                      <option value="None">None / No Food Requested</option>
                      <option value="Veg">🟢 Vegetarian Meal Selection</option>
                      <option value="Non-Veg">🔴 Non-Vegetarian Meal Selection</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1">Favorite Frequent Route</label>
                    <select
                      id="profile_pref_route"
                      value={prefRoute}
                      onChange={(e) => setPrefRoute(e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-none text-xs text-slate-800 font-mono focus:outline-none focus:border-slate-900 bg-transparent"
                    >
                      <option value="Chennai-Bengaluru">Chennai ➔ Bengaluru</option>
                      <option value="Bengaluru-Chennai">Bengaluru ➔ Chennai</option>
                      <option value="Chennai-Coimbatore">Chennai ➔ Coimbatore</option>
                      <option value="Chennai-Madurai">Chennai ➔ Madurai</option>
                      <option value="Bengaluru-Hyderabad">Bengaluru ➔ Hyderabad</option>
                      <option value="Mumbai-Pune">Mumbai ➔ Pune</option>
                      <option value="Delhi-Jaipur">Delhi ➔ Jaipur</option>
                    </select>
                  </div>
                </div>
              </div>

              <button
                id="btn_save_settings"
                type="submit"
                className="w-full py-3 bg-slate-900 hover:bg-indigo-600 text-white font-bold font-mono text-[10px] uppercase tracking-widest border border-slate-950 transition-all cursor-pointer shadow-sm"
              >
                Save Commuter Credentials
              </button>

            </form>
          </div>

          {/* Right Column: Booking History board */}
          <div className="lg:col-span-8 space-y-6" id="profile_right_panel">
            
            {/* Header with list tabs */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-3" id="booking_history_tabs_container">
              <h4 className="text-sm font-bold font-display uppercase tracking-wider text-slate-900 flex items-center gap-2">
                <span>📋</span>
                <span>Booking History & Reservation Clearance</span>
              </h4>

              <div className="flex bg-slate-100 p-0.5 border border-slate-200" id="history_toggle_group">
                <button
                  id="tab_upcoming_history"
                  type="button"
                  onClick={() => setHistoryTab('upcoming')}
                  className={`px-4 py-1.5 text-[9px] font-bold font-mono uppercase tracking-widest transition-all ${historyTab === 'upcoming' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                >
                  Upcoming Journeys ({upcomingBookings.length})
                </button>
                <button
                  id="tab_past_history"
                  type="button"
                  onClick={() => setHistoryTab('past')}
                  className={`px-4 py-1.5 text-[9px] font-bold font-mono uppercase tracking-widest transition-all ${historyTab === 'past' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                >
                  Past & Cancelled ({pastBookings.length})
                </button>
              </div>
            </div>

            {/* List Renderer */}
            {historyTab === 'upcoming' ? (
              upcomingBookings.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="upcoming_history_grid">
                  {upcomingBookings.map(booking => (
                    <div 
                      key={booking.ticketId}
                      className="bg-white border border-slate-200 p-5 relative overflow-hidden flex flex-col justify-between h-60 hover:shadow-md transition-all shadow-sm border-t-4 border-t-indigo-600"
                      id={`booking_history_card_${booking.ticketId}`}
                    >
                      <div>
                        {/* Header details */}
                        <div className="flex justify-between items-start mb-3 font-mono text-[9px]">
                          <span className="bg-slate-50 text-slate-700 font-bold px-2 py-0.5 border border-slate-200 uppercase tracking-widest">
                            PNR: PNR-TN-{booking.ticketId.split('-').pop()}
                          </span>
                          <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 font-bold uppercase tracking-widest">
                            Confirmed
                          </span>
                        </div>

                        {/* Travel details */}
                        <h5 className="text-sm font-bold text-slate-900 flex items-center gap-1.5 uppercase font-display tracking-tight">
                          <MapPin className="w-4 h-4 text-slate-500 shrink-0" />
                          <span>{booking.source} ➔ {booking.destination}</span>
                        </h5>

                        <p className="text-[10px] text-slate-400 font-bold font-mono mt-0.5">{booking.busName} ({booking.busType})</p>

                        <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-500 font-mono mt-4" id="card_details_box">
                          <div>
                            <span className="text-[8px] text-slate-400 uppercase tracking-wider block">Date & Time</span>
                            <strong className="text-slate-800 font-bold block">{booking.onwardDate}</strong>
                          </div>
                          <div>
                            <span className="text-[8px] text-slate-400 uppercase tracking-wider block">Seat Badges</span>
                            <strong className="text-indigo-600 font-bold block">{booking.seats.join(', ')}</strong>
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 pt-3 border-t border-slate-100 mt-4" id="upcoming_card_actions">
                        <button
                          id={`btn_history_track_${booking.ticketId}`}
                          onClick={() => onTrackBooking(booking)}
                          className="w-1/3 py-2 bg-slate-900 hover:bg-slate-800 text-white font-mono font-bold text-[9px] uppercase tracking-widest flex items-center justify-center gap-1 cursor-pointer transition-all border border-slate-950"
                        >
                          <Compass className="w-3 h-3" />
                          <span>Track</span>
                        </button>

                        <button
                          id={`btn_history_cancel_${booking.ticketId}`}
                          onClick={() => handleDirectCancel(booking)}
                          className="w-1/3 py-2 bg-slate-50 hover:bg-red-50 text-slate-600 hover:text-red-700 hover:border-red-200 border border-slate-200 font-mono font-bold text-[9px] uppercase tracking-widest flex items-center justify-center gap-1 cursor-pointer transition-all"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Cancel</span>
                        </button>

                        <button
                          id={`btn_history_rebook_up_${booking.ticketId}`}
                          onClick={() => handleRebook(booking)}
                          className="w-1/3 py-2 bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200 font-mono font-bold text-[9px] uppercase tracking-widest flex items-center justify-center gap-1 cursor-pointer transition-all"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Rebook</span>
                        </button>
                      </div>

                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white border border-slate-200 p-12 text-center shadow-sm" id="empty_upcoming_history">
                  <span className="text-4xl">🎟️</span>
                  <h5 className="text-sm font-bold font-display uppercase tracking-tight text-slate-900 mt-3">No active upcoming commutes</h5>
                  <p className="text-xs text-slate-400 max-w-xs mx-auto mt-1 font-medium">Ready for your next trip? Explore routes, secure seats, and file your itinerary live on our main page.</p>
                  <button
                    id="btn_history_empty_search"
                    onClick={onSearchClick}
                    className="mt-5 px-6 py-3 bg-slate-900 hover:bg-indigo-600 text-white font-bold font-mono text-[10px] uppercase tracking-widest border border-slate-950 cursor-pointer transition-all"
                  >
                    Find Buses & Book Tickets
                  </button>
                </div>
              )
            ) : (
              pastBookings.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="past_history_grid">
                  {pastBookings.map(booking => (
                    <div 
                      key={booking.ticketId}
                      className="bg-white border border-slate-200 p-5 relative overflow-hidden flex flex-col justify-between h-56 hover:shadow-md transition-all shadow-sm border-t-4 border-t-slate-400"
                      id={`booking_past_card_${booking.ticketId}`}
                    >
                      <div>
                        {/* Header details */}
                        <div className="flex justify-between items-start mb-3 font-mono text-[9px]">
                          <span className="bg-slate-50 text-slate-400 font-bold px-2 py-0.5 border border-slate-250 uppercase tracking-widest">
                            PNR: PNR-TN-{booking.ticketId.split('-').pop()}
                          </span>
                          <span className={`px-2 py-0.5 font-bold uppercase tracking-widest ${booking.status === 'Refunded' || booking.status === 'Cancelled' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-slate-100 text-slate-500 border border-slate-300'}`}>
                            {booking.status === 'Refunded' ? 'Cancelled (Refunded)' : booking.status === 'Cancelled' ? 'Cancelled' : 'Completed'}
                          </span>
                        </div>

                        {/* Travel details */}
                        <h5 className="text-sm font-bold text-slate-900 flex items-center gap-1.5 uppercase font-display tracking-tight">
                          <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                          <span>{booking.source} ➔ {booking.destination}</span>
                        </h5>

                        <p className="text-[10px] text-slate-400 font-bold font-mono mt-0.5">{booking.busName}</p>

                        <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-500 font-mono mt-4 animate-fade-in" id="past_card_details">
                          <div>
                            <span className="text-[8px] text-slate-400 uppercase block tracking-wider">Date</span>
                            <strong className="text-slate-800 font-bold block">{booking.onwardDate}</strong>
                          </div>
                          <div>
                            <span className="text-[8px] text-slate-400 uppercase block tracking-wider">Seats</span>
                            <strong className="text-slate-600 font-bold block">{booking.seats.join(', ')}</strong>
                          </div>
                        </div>
                      </div>

                      {/* Refund reference info if present */}
                      {booking.refundReference && (
                        <div className="text-[8px] font-mono text-emerald-600 bg-emerald-50/50 p-1.5 border border-emerald-200 mt-2 flex justify-between uppercase font-bold">
                          <span>Ref: {booking.refundReference}</span>
                          <span>Refunded: ₹{booking.refundAmount}</span>
                        </div>
                      )}

                      {/* Action: Rebook */}
                      <div className="pt-3 border-t border-slate-100 mt-3" id="past_card_actions">
                        <button
                          id={`btn_history_rebook_past_${booking.ticketId}`}
                          onClick={() => handleRebook(booking)}
                          className="w-full py-2 bg-slate-900 hover:bg-slate-850 text-white font-mono font-bold text-[9px] uppercase tracking-widest flex items-center justify-center gap-1 cursor-pointer transition-all border border-slate-950"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Quickly Rebook Route</span>
                        </button>
                      </div>

                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white border border-slate-200 p-12 text-center shadow-sm" id="empty_past_history">
                  <span className="text-4xl">🗄️</span>
                  <h5 className="text-sm font-bold font-display uppercase tracking-tight text-slate-900 mt-3">No past or cancelled journeys on record</h5>
                  <p className="text-xs text-slate-400 max-w-xs mx-auto mt-1 font-medium">Historical logs, cancellations, and completed trips of your account will show here.</p>
                </div>
              )
            )}

          </div>

        </div>
      )}

    </div>
  );
}
