// data.js: one job — the household's seed figures for November 2026, in cents.
// The Alvarez household in Austin, Texas: two incomes, one shared pot, twelve envelopes.

var SEED_DATA = {
  household: 'The Alvarez household',
  city: 'Austin, Texas',
  month: 'November 2026',
  monthKey: '2026-11',
  income: {
    takeHome: 685000,
    sources: [
      { name: 'Maya — school nurse, take-home', amount: 385000 },
      { name: 'Daniel — warehouse supervisor, take-home', amount: 300000 }
    ]
  },
  envelopes: [
    { id: 'rent', name: 'Rent & Utilities', planned: 195000, color: '#14524f', note: 'Rent lands on the 1st, lights and water follow.' },
    { id: 'groceries', name: 'Groceries', planned: 72000, color: '#2e7d4f', note: 'One big shop on Sunday, one top-up midweek.' },
    { id: 'transport', name: 'Transport', planned: 42000, color: '#e8a13a', note: 'Gas for two cars, the $386 car payment on the 18th, and the bus when it rains.' },
    { id: 'dining', name: 'Dining Out', planned: 26000, color: '#c4553b', note: 'Friday pizza night and one date lunch a month.' },
    { id: 'kids', name: 'Kids & School', planned: 31000, color: '#7a5ea8', note: 'Lunches, field trips and Sofia\u2019s violin rental.' },
    { id: 'fun', name: 'Fun & Streaming', planned: 18000, color: '#3a7ca8', note: 'Two streaming services and the family game night fund.' },
    { id: 'health', name: 'Health & Pharmacy', planned: 24000, color: '#1f7a6d', note: 'Prescriptions, the dentist and the first-aid drawer.' },
    { id: 'house', name: 'Household & Pets', planned: 20000, color: '#8a6d3b', note: 'Cleaning supplies, light bulbs and Milo the dog.' },
    { id: 'gifts', name: 'Gifts & Giving', planned: 15000, color: '#a8567a', note: 'Birthdays, the school fundraiser and a little giving.' },
    { id: 'debt', name: 'Extra Debt Payment', planned: 100000, color: '#c4553b', note: 'Every spare dollar aimed at the card, on purpose.' },
    { id: 'buffer', name: 'Buffer', planned: 32000, color: '#5f6f6c', note: 'For the surprise nobody plans: the flat tyre fund.' },
    { id: 'savings', name: 'Savings', planned: 110000, color: '#14524f', note: 'Moved out of reach on payday, before anything else.' }
  ],
  transactions: [
    { date: '2026-11-01', note: 'November rent — Maple Court Apts', envelope: 'rent', amount: 165000 },
    { date: '2026-11-01', note: 'Payday sweep into savings', envelope: 'savings', amount: 110000 },
    { date: '2026-11-02', note: 'Weekly shop at H-E-B', envelope: 'groceries', amount: 12840 },
    { date: '2026-11-03', note: 'Gas — Shell on Burnet Rd', envelope: 'transport', amount: 4820 },
    { date: '2026-11-04', note: 'Electric bill — Austin Energy', envelope: 'rent', amount: 13200 },
    { date: '2026-11-05', note: 'Sofia\u2019s violin rental', envelope: 'kids', amount: 3500 },
    { date: '2026-11-06', note: 'Gas — H-E-B on S Congress', envelope: 'transport', amount: 4680 },
    { date: '2026-11-06', note: 'Downtown parking — Daniel', envelope: 'transport', amount: 1200 },
    { date: '2026-11-06', note: 'Friday pizza night', envelope: 'dining', amount: 3475 },
    { date: '2026-11-07', note: 'Pharmacy — allergy medicine', envelope: 'health', amount: 2890 },
    { date: '2026-11-08', note: 'Weekly shop at H-E-B', envelope: 'groceries', amount: 14125 },
    { date: '2026-11-09', note: 'Dog food and treats for Milo', envelope: 'house', amount: 5230 },
    { date: '2026-11-10', note: 'Water bill — City of Austin', envelope: 'rent', amount: 6400 },
    { date: '2026-11-11', note: 'Extra card payment', envelope: 'debt', amount: 100000 },
    { date: '2026-11-12', note: 'Streaming — movies and music', envelope: 'fun', amount: 4590 },
    { date: '2026-11-13', note: 'School lunch money — Leo', envelope: 'kids', amount: 4000 },
    { date: '2026-11-14', note: 'Tacos with the neighbours', envelope: 'dining', amount: 5230 },
    { date: '2026-11-15', note: 'Weekly shop at H-E-B', envelope: 'groceries', amount: 11875 },
    { date: '2026-11-16', note: 'Gas — Buc-ee\u2019s', envelope: 'transport', amount: 5120 },
    { date: '2026-11-17', note: 'Birthday gift for Grandma Rosa', envelope: 'gifts', amount: 6000 },
    { date: '2026-11-18', note: 'Dentist copay — Daniel', envelope: 'health', amount: 6700 },
    { date: '2026-11-19', note: 'Board game for family night', envelope: 'fun', amount: 3495 },
    { date: '2026-11-20', note: 'Midweek top-up shop', envelope: 'groceries', amount: 9830 },
    { date: '2026-11-21', note: 'Car wash and vacuum', envelope: 'transport', amount: 1850 },
    { date: '2026-11-24', note: 'Gas — Shell on Burnet Rd', envelope: 'transport', amount: 5140 },
    { date: '2026-11-22', note: 'Field trip fee — Leo', envelope: 'kids', amount: 7000 },
    { date: '2026-11-23', note: 'Takeout Thai — busy Tuesday', envelope: 'dining', amount: 4125 },
    { date: '2026-11-24', note: 'Cleaning supplies restock', envelope: 'house', amount: 3490 },
    { date: '2026-11-25', note: 'Weekly shop at H-E-B', envelope: 'groceries', amount: 12610 }
  ],
  bills: [
    { id: 'b-rent', name: 'Rent — Maple Court Apts', day: 1, amount: 165000, paid: true, envelope: 'rent' },
    { id: 'b-electric', name: 'Electric — Austin Energy', day: 5, amount: 13200, paid: true, envelope: 'rent' },
    { id: 'b-internet', name: 'Internet — Spectrum', day: 8, amount: 7900, paid: true, envelope: 'rent' },
    { id: 'b-water', name: 'Water — City of Austin', day: 10, amount: 6400, paid: true, envelope: 'rent' },
    { id: 'b-insurance', name: 'Car insurance — State Farm', day: 12, amount: 14800, paid: true, envelope: 'transport' },
    { id: 'b-phone', name: 'Phones — T-Mobile', day: 15, amount: 11200, paid: true, envelope: 'rent' },
    { id: 'b-car', name: 'Car payment — Toyota Financial', day: 18, amount: 38600, paid: false, envelope: 'transport' },
    { id: 'b-stream', name: 'Streaming bundle', day: 20, amount: 4590, paid: false, envelope: 'fun' },
    { id: 'b-gym', name: 'Gym — YMCA family plan', day: 22, amount: 5800, paid: false, envelope: 'health' },
    { id: 'b-card', name: 'Credit card minimum — Chase', day: 25, amount: 24000, paid: false, envelope: 'debt' }
  ],
  goals: [
    { id: 'g-emergency', name: 'Emergency fund', target: 1000000, saved: 640000, monthly: 40000, note: 'Six months of essentials, for the month nobody sees coming.' },
    { id: 'g-car', name: 'Next car down payment', target: 500000, saved: 215000, monthly: 30000, note: 'The old Civic has 148,000 miles. The next one gets a real down payment.' },
    { id: 'g-trip', name: 'Summer trip to the coast', target: 240000, saved: 78000, monthly: 20000, note: 'A week at Port Aransas with Grandma Rosa and the kids.' },
    { id: 'g-office', name: 'Home office refresh', target: 90000, saved: 90000, monthly: 0, note: 'Funded! A proper desk and chair for Maya\u2019s night shifts paperwork.' }
  ]
};
