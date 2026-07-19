export type Language = 'en' | 'hi' | 'ta';

export interface TranslationDict {
  topContact: string;
  bookTtdc: string;
  onlineOtrs: string;
  whatsappBooking: string;
  networkConnectivityWarning: string;
  busBookingTab: string;
  packageTourTab: string;
  bookBusTicketsTitle: string;
  sourceLabel: string;
  destinationLabel: string;
  onwardLabel: string;
  returnLabel: string;
  singleLadyLabel: string;
  searchBusBtn: string;
  operatorLogin: string;
  hireABus: string;
  tdrFiling: string;
  trackTicket: string;
  pgRefundStatus: string;
  loginSignUp: string;
  selectSourcePlaceholder: string;
  selectDestinationPlaceholder: string;
  searchResultTitle: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  seatsAvailable: string;
  fare: string;
  selectSeats: string;
  upperBerth: string;
  lowerBerth: string;
  selectedSeats: string;
  totalAmount: string;
  proceedToPay: string;
  secureCheckout: string;
  trackLiveBus: string;
  supportChatTitle: string;
  allIndianLanguages: string;
  cancelSuccess: string;
  cancelConfirm: string;
}

export interface Bus {
  id: string;
  name: string;
  type: 'AC Sleeper' | 'Non-AC Sleeper' | 'Volvo Club Class AC' | 'Scania Multi-Axle' | 'Express Service';
  departureTime: string; // e.g. "08:30 PM"
  arrivalTime: string; // e.g. "05:45 AM"
  duration: string; // e.g. "9h 15m"
  fare: number; // in INR
  seatsAvailable: number;
  rating: number;
  route: string[];
}

export interface Seat {
  id: string;
  number: string;
  type: 'sleeper' | 'seater';
  isBooked: boolean;
  isSingleLady: boolean;
  row: number;
  column: number;
  berth: 'lower' | 'upper';
}

export interface Booking {
  ticketId: string;
  source: string;
  destination: string;
  onwardDate: string;
  returnDate?: string;
  busId: string;
  busName: string;
  busType: string;
  seats: string[];
  totalFare: number;
  isSingleLady: boolean;
  passengerName: string;
  passengerEmail: string;
  passengerPhone: string;
  status: 'Booked' | 'Cancelled' | 'Refund Initiated' | 'Refunded';
  bookingDate: string;
  refundAmount?: number;
  refundReference?: string;
}

export interface NotificationMsg {
  id: string;
  title: string;
  body: string;
  timestamp: string;
  type: 'info' | 'success' | 'alert';
}

export interface ChatMessage {
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
}
