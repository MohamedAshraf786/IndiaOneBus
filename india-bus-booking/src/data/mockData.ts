import { TranslationDict, Bus, Language } from '../types';
import { INDIAN_STATES_DISTRICTS, DISTRICT_LOCAL_PLACES, getLocalPlacesForDistrict } from './districtsData';

export const TRANSLATIONS: Record<Language, TranslationDict> = {
  en: {
    topContact: "For Reservation Complaints/Feedback/Refund: Indiaonebus@gmail.com, tnmlcsupport@billdesk.com",
    bookTtdc: "Book TTDC Tour Packages/Hotel Accomodation Click Here",
    onlineOtrs: "Online Ticket Reservation System (OTRS)",
    whatsappBooking: "Send \"Hi\" or \"வணக்கம்\" on WhatsApp to 7904466180 for ticket booking.",
    networkConnectivityWarning: "Please ensure stable network connectivity before proceeding with transaction.",
    busBookingTab: "Bus Booking",
    packageTourTab: "Package Tour",
    bookBusTicketsTitle: "Book Bus Tickets",
    sourceLabel: "Source",
    destinationLabel: "Destination",
    onwardLabel: "Onward",
    returnLabel: "Return",
    singleLadyLabel: "Single Lady",
    searchBusBtn: "Search Bus",
    operatorLogin: "Operator Login",
    hireABus: "Hire a Bus",
    tdrFiling: "TDR Filing",
    trackTicket: "Track Ticket",
    pgRefundStatus: "PG Refund Status",
    loginSignUp: "Login / Sign up",
    selectSourcePlaceholder: "From Place",
    selectDestinationPlaceholder: "To Place",
    searchResultTitle: "Buses Found",
    departureTime: "Departure",
    arrivalTime: "Arrival",
    duration: "Duration",
    seatsAvailable: "Seats Left",
    fare: "Fare",
    selectSeats: "Select Seats",
    upperBerth: "Upper Berth",
    lowerBerth: "Lower Berth",
    selectedSeats: "Selected Seats",
    totalAmount: "Total Amount",
    proceedToPay: "Proceed to Pay",
    secureCheckout: "Secure Payment Gateways",
    trackLiveBus: "Track Live Bus Location",
    supportChatTitle: "24/7 National Bus Support Assistant",
    allIndianLanguages: "Full language support is available. Feel free to speak in Hindi, Tamil, Bengali, Telugu, Marathi, or Gujarati!",
    cancelSuccess: "Ticket Cancelled Successfully",
    cancelConfirm: "Are you sure you want to cancel this ticket?"
  },
  ta: {
    topContact: "பதிவு புகார்கள்/கருத்துக்கள்/பணம் திரும்பப் பெறுதல்: Indiaonebus@gmail.com, tnmlcsupport@billdesk.com",
    bookTtdc: "TTDC சுற்றுலா தொகுப்புகள் / ஹோட்டல் முன்பதிவு செய்ய இங்கே கிளிக் செய்யவும்",
    onlineOtrs: "ஆன்லைன் டிக்கெட் முன்பதிவு முறை (OTRS)",
    whatsappBooking: "முன்பதிவுக்கு வாட்ஸ்அப்பில் \"Hi\" அல்லது \"வணக்கம்\" என 7904466180 என்ற எண்ணிற்கு அனுப்பவும்.",
    networkConnectivityWarning: "பரிவர்த்தனையைத் தொடர்வதற்கு முன் நிலையான இணைய இணைப்பு இருப்பதை உறுதிசெய்யவும்.",
    busBookingTab: "பேருந்து முன்பதிவு",
    packageTourTab: "சுற்றுலா தொகுப்பு",
    bookBusTicketsTitle: "பேருந்து டிக்கெட் முன்பதிவு",
    sourceLabel: "புறப்படுமிடம்",
    destinationLabel: "சேருமிடம்",
    onwardLabel: "செல்லும் தேதி",
    returnLabel: "திரும்பும் தேதி",
    singleLadyLabel: "தனிப் பெண்",
    searchBusBtn: "பேருந்து தேடல்",
    operatorLogin: "ஆபரேட்டர் உள்நுழைவு",
    hireABus: "பேருந்து வாடகைக்கு",
    tdrFiling: "TDR தாக்கல்",
    trackTicket: "டிக்கெட் கண்காணிப்பு",
    pgRefundStatus: "பணம் திரும்பப் பெறும் நிலை",
    loginSignUp: "உள்நுழை / பதிவு செய்",
    selectSourcePlaceholder: "புறப்படும் இடம்",
    selectDestinationPlaceholder: "சேருமிடம்",
    searchResultTitle: "கண்டறியப்பட்ட பேருந்துகள்",
    departureTime: "புறப்பாடு",
    arrivalTime: "வருகை",
    duration: "பயண நேரம்",
    seatsAvailable: "மீதமுள்ள இடங்கள்",
    fare: "கட்டணம்",
    selectSeats: "இருக்கையைத் தேர்ந்தெடு",
    upperBerth: "மேல் படுக்கை",
    lowerBerth: "கீழ் படுக்கை",
    selectedSeats: "தேர்ந்தெடுக்கப்பட்ட இருக்கைகள்",
    totalAmount: "மொத்த தொகை",
    proceedToPay: "பணம் செலுத்த தொடரவும்",
    secureCheckout: "பாதுகாப்பான கட்டண நுழைவாயில்கள்",
    trackLiveBus: "நேரடி பேருந்து கண்காணிப்பு",
    supportChatTitle: "24/7 தேசிய பேருந்து உதவி மையம்",
    allIndianLanguages: "அனைத்து இந்திய மொழிகளின் ஆதரவும் உள்ளது. இந்தி, தமிழ், தெலுங்கு போன்றவற்றில் தாராளமாக பேசலாம்!",
    cancelSuccess: "டிக்கெட் வெற்றிகரமாக ரத்து செய்யப்பட்டது",
    cancelConfirm: "இந்த டிக்கெட்டை ரத்து செய்ய விரும்புகிறீர்களா?"
  },
  hi: {
    topContact: "आरक्षण शिकायत/फीडबैक/रिफंड के लिए: Indiaonebus@gmail.com, tnmlcsupport@billdesk.com",
    bookTtdc: "टीटीडीसी टूर पैकेज/होटल बुकिंग के लिए यहाँ क्लिक करें",
    onlineOtrs: "ऑनलाइन टिकट आरक्षण प्रणाली (OTRS)",
    whatsappBooking: "टिकट बुकिंग के लिए व्हाट्सएप पर 7904466180 पर \"Hi\" या \"வணக்கம்\" भेजें।",
    networkConnectivityWarning: "कृपया लेनदेन जारी रखने से पहले स्थिर नेटवर्क कनेक्टिविटी सुनिश्चित करें।",
    busBookingTab: "बस बुकिंग",
    packageTourTab: "पैकेज टूर",
    bookBusTicketsTitle: "बस टिकट बुक करें",
    sourceLabel: "स्थान से",
    destinationLabel: "स्थान तक",
    onwardLabel: "जाने की तिथि",
    returnLabel: "वापसी की तिथि",
    singleLadyLabel: "एकल महिला",
    searchBusBtn: "बस खोजें",
    operatorLogin: "ऑपरेटर लॉगिन",
    hireABus: "बस किराए पर लें",
    tdrFiling: "टीडीआर फाइलिंग",
    trackTicket: "टिकट ट्रैक करें",
    pgRefundStatus: "रिफंड स्थिति",
    loginSignUp: "लॉगिन / साइन अप",
    selectSourcePlaceholder: "प्रस्थान का स्थान",
    selectDestinationPlaceholder: "गंतव्य स्थान",
    searchResultTitle: "बसें मिलीं",
    departureTime: "प्रस्थान",
    arrivalTime: "आगमन",
    duration: "अवधि",
    seatsAvailable: "सीटें उपलब्ध",
    fare: "किराया",
    selectSeats: "सीट चुनें",
    upperBerth: "ऊपरी बर्थ",
    lowerBerth: "निचली बर्थ",
    selectedSeats: "चुनी गई सीटें",
    totalAmount: "कुल राशि",
    proceedToPay: "भुगतान करें",
    secureCheckout: "सुरक्षित भुगतान माध्यम",
    trackLiveBus: "लाइव बस ट्रैकिंग",
    supportChatTitle: "24/7 राष्ट्रीय बस सहायता",
    allIndianLanguages: "पूर्ण भारतीय भाषा समर्थन उपलब्ध है। आप हिंदी, तमिल, बंगाली, तेलुगु या मराठी में बात कर सकते हैं!",
    cancelSuccess: "टिकट सफलतापूर्वक रद्द कर दिया गया",
    cancelConfirm: "क्या आप वाकई इस टिकट को रद्द करना चाहते हैं?"
  }
};

// Gather all districts of Tamil Nadu
const tamilNaduDistricts = INDIAN_STATES_DISTRICTS.find(s => s.stateName === "Tamil Nadu")?.districts || [];

// Gather all districts of other States and Union Territories of India
const allOtherDistricts = INDIAN_STATES_DISTRICTS.flatMap(s => s.districts);

// Gather all explicitly defined local places across various districts
const explicitLocalPlaces = Object.values(DISTRICT_LOCAL_PLACES).flat();

// For any district in India, gather programmatically generated local places to guarantee full coverage
const programmaticLocalPlaces = allOtherDistricts.flatMap(dist => getLocalPlacesForDistrict(dist));

// List of state/union territory names themselves so users can search by state as well
const stateNames = INDIAN_STATES_DISTRICTS.map(s => s.stateName);

export const POPULAR_INDIAN_CITIES = Array.from(new Set([
  "Chennai", "Bengaluru", "Hyderabad", "Mumbai", "Delhi", "Coimbatore", "Madurai", 
  "Trichy", "Salem", "Nagercoil", "Kochi", "Pune", "Jaipur", "Ahmedabad", "Kolkata", "Tirupati",
  ...stateNames,
  ...tamilNaduDistricts,
  ...allOtherDistricts,
  ...explicitLocalPlaces,
  ...programmaticLocalPlaces
]));

export const OTHER_INDIAN_LANGUAGES = [
  { code: 'bn', name: 'বাংলা (Bengali)' },
  { code: 'te', name: 'తెలుగు (Telugu)' },
  { code: 'mr', name: 'मराठी (Marathi)' },
  { code: 'gu', name: 'ગુજરાતી (Gujarati)' },
  { code: 'kn', name: 'ಕನ್ನಡ (Kannada)' },
  { code: 'ml', name: 'മലയാളം (Malayalam)' },
  { code: 'or', name: 'ଓଡ଼ିଆ (Odia)' },
  { code: 'pa', name: 'ਪੰਜਾਬੀ (Punjabi)' },
  { code: 'as', name: 'অসমীয়া (Assamese)' }
];

export const MOCK_BUS_ROUTES: Record<string, string[]> = {
  "Chennai-Bengaluru": ["Koyambedu (Chennai)", "Sriperumbudur", "Vellore", "Krishnagiri", "Hosur", "Electronic City", "Majestic (Bengaluru)"],
  "Bengaluru-Chennai": ["Majestic (Bengaluru)", "Hosur", "Krishnagiri", "Vellore", "Sriperumbudur", "Koyambedu (Chennai)"],
  "Chennai-Coimbatore": ["Koyambedu (Chennai)", "Tambaram", "Tindivanam", "Viluppuram", "Salem", "Erode", "Coimbatore Gandhipuram"],
  "Coimbatore-Chennai": ["Coimbatore Gandhipuram", "Erode", "Salem", "Viluppuram", "Tindivanam", "Tambaram", "Koyambedu (Chennai)"],
  "Chennai-Madurai": ["Koyambedu (Chennai)", "Perungalathur", "Tindivanam", "Trichy Bypass", "Melur", "Madurai Mattuthavani"],
  "Madurai-Chennai": ["Madurai Mattuthavani", "Melur", "Trichy Bypass", "Tindivanam", "Perungalathur", "Koyambedu (Chennai)"],
  "Bengaluru-Hyderabad": ["Majestic (Bengaluru)", "Hebbal", "Anantapur", "Kurnool", "Shamshabad", "Gachibowli", "MGBS (Hyderabad)"],
  "Hyderabad-Bengaluru": ["MGBS (Hyderabad)", "Gachibowli", "Shamshabad", "Kurnool", "Anantapur", "Hebbal", "Majestic (Bengaluru)"],
  "Mumbai-Pune": ["Borivali (Mumbai)", "Dadar", "Vashi", "Lonavala", "Wakad", "Pune Station"],
  "Pune-Mumbai": ["Pune Station", "Wakad", "Lonavala", "Vashi", "Dadar", "Borivali (Mumbai)"],
  "Delhi-Jaipur": ["Kashmere Gate (Delhi)", "Gurugram", "Dharuhera", "Kotputli", "Shahpura", "Sindhi Camp (Jaipur)"],
  "Jaipur-Delhi": ["Sindhi Camp (Jaipur)", "Shahpura", "Kotputli", "Dharuhera", "Gurugram", "Kashmere Gate (Delhi)"]
};

export const MOCK_BUSES: Bus[] = [
  {
    id: "B-INDIAONE-101",
    name: "IndiaOneBus Ultra Deluxe AC Sleeper (2+1)",
    type: "AC Sleeper",
    departureTime: "08:30 PM",
    arrivalTime: "05:15 AM",
    duration: "8h 45m",
    fare: 850,
    seatsAvailable: 18,
    rating: 4.5,
    route: ["Chennai", "Vellore", "Krishnagiri", "Hosur", "Bengaluru"]
  },
  {
    id: "B-INDIAONE-204",
    name: "IndiaOneBus Classic Express Non-AC",
    type: "Express Service",
    departureTime: "09:00 PM",
    arrivalTime: "06:15 AM",
    duration: "9h 15m",
    fare: 480,
    seatsAvailable: 31,
    rating: 4.2,
    route: ["Chennai", "Vellore", "Krishnagiri", "Hosur", "Bengaluru"]
  },
  {
    id: "B-INDIAONE-410",
    name: "IndiaOneBus Airavat Club Class Volvo Multi-Axle",
    type: "Volvo Club Class AC",
    departureTime: "10:00 PM",
    arrivalTime: "06:30 AM",
    duration: "8h 30m",
    fare: 1150,
    seatsAvailable: 12,
    rating: 4.8,
    route: ["Chennai", "Vellore", "Krishnagiri", "Hosur", "Bengaluru"]
  },
  {
    id: "B-INDIAONE-302",
    name: "IndiaOneBus Scania Club Class Elite (2+1)",
    type: "Scania Multi-Axle",
    departureTime: "07:45 PM",
    arrivalTime: "04:30 AM",
    duration: "8h 45m",
    fare: 1250,
    seatsAvailable: 15,
    rating: 4.7,
    route: ["Chennai", "Vellore", "Krishnagiri", "Hosur", "Bengaluru"]
  },
  {
    id: "B-INDIAONE-111",
    name: "IndiaOneBus Executive Sleeper AC (2+1)",
    type: "AC Sleeper",
    departureTime: "09:30 PM",
    arrivalTime: "06:00 AM",
    duration: "8h 30m",
    fare: 920,
    seatsAvailable: 22,
    rating: 4.4,
    route: ["Chennai", "Perungalathur", "Tindivanam", "Trichy Bypass", "Madurai"]
  },
  {
    id: "B-INDIAONE-555",
    name: "IndiaOneBus Multi-Axle Volvo Sleeper Luxury",
    type: "Volvo Club Class AC",
    departureTime: "10:30 PM",
    arrivalTime: "02:45 AM",
    duration: "4h 15m",
    fare: 750,
    seatsAvailable: 14,
    rating: 4.6,
    route: ["Mumbai", "Dadar", "Vashi", "Lonavala", "Pune"]
  }
];

export const CHAT_BOT_ANSWERS = [
  {
    keywords: ["hi", "hello", "hey", "வணக்கம்", "नमस्ते"],
    answer: "Hello! Welcome to the India State Transport Support. How can I assist you with your bus bookings, real-time tracking, or cancellations today? You can ask me questions in English, Hindi, or Tamil!"
  },
  {
    keywords: ["cancel", "cancellation", "refund", "tdr", "radd"],
    answer: "You can easily cancel your tickets via our 'TDR Filing' tab in the top header. Simply enter your Ticket ID and click 'Search Booking', then confirm cancellation. For cancellations done > 24 hrs prior to departure, a 90% refund is issued. Within 24 hrs, a 50% refund is issued. The refund status can then be checked instantly under 'PG Refund Status'!"
  },
  {
    keywords: ["track", "live", "gps", "location", "tracking"],
    answer: "You can track any active bus live! Go to the 'Track Ticket' tab in the header. Enter your booked Ticket ID or click 'Simulate Current Trip' to view an interactive roadmap with real-time GPS updates, speed alerts, and ETA to your destination."
  },
  {
    keywords: ["payment", "secure", "upi", "card", "paytm", "gpay"],
    answer: "We offer highly secure payment channels including UPI QR Codes (Google Pay, PhonePe, Paytm), Visa/Mastercard/Rupay Credit and Debit Cards, Net Banking, and Mobile Wallets. All transactions are fully encrypted."
  },
  {
    keywords: ["lady", "single lady", "female"],
    answer: "For our female passengers, we have a 'Single Lady' priority feature on our booking form. Selecting this highlights specific priority pink seats for single ladies, ensuring complete comfort and safety during overnight travel."
  },
  {
    keywords: ["language", "tamil", "hindi", "bengali", "telugu"],
    answer: "Our portal fully supports English, Hindi, and Tamil! You can easily switch between them in the top-right corner. We also support greetings and support guidance for all other languages present in India, fulfilling our regional accessibility goals."
  }
];
