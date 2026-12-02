const CARS_KEY = 'drivefleet_cars';
const BOOKINGS_KEY = 'drivefleet_bookings';
const SOS_KEY = 'drivefleet_sos';

export function cleanEmail(email) {
  return (email || '').trim().toLowerCase();
}

export function getCars() {
  const saved = localStorage.getItem(CARS_KEY);
  return saved ? JSON.parse(saved) : [];
}

export function saveCars(cars) {
  localStorage.setItem(CARS_KEY, JSON.stringify(cars));
}

export function getBookings() {
  const saved = localStorage.getItem(BOOKINGS_KEY);
  return saved ? JSON.parse(saved) : [];
}

export function saveBookings(bookings) {
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
}

export function getSosTickets() {
  const saved = localStorage.getItem(SOS_KEY);
  return saved ? JSON.parse(saved) : [];
}

export function saveSosTickets(tickets) {
  localStorage.setItem(SOS_KEY, JSON.stringify(tickets));
}

export function getProfile(email, fallbackName, role) {
  const key = 'drivefleet_profile_' + (cleanEmail(email) || 'guest');
  const saved = localStorage.getItem(key);
  if (saved) return JSON.parse(saved);
  return {
    name: fallbackName || (role === 'retailer' ? 'Fleet Partner' : 'Customer'),
    email: cleanEmail(email),
    phone: '+91 98765 43210',
    city: 'Agra',
    licenseOrBusiness: role === 'retailer' ? 'Partner Mobility Hub' : 'DL-042022001234'
  };
}

export function saveProfile(email, data) {
  const key = 'drivefleet_profile_' + (cleanEmail(email) || 'guest');
  localStorage.setItem(key, JSON.stringify(data));
}

export function getLoyalty(email, name) {
  const clean = cleanEmail(email) || 'guest';
  const key = 'drivefleet_loyalty_' + clean;
  const saved = localStorage.getItem(key);
  if (saved) return JSON.parse(saved);
  const firstWord = (name || 'SAATHI').split(' ')[0].toUpperCase().replace(/[^A-Z]/g, '');
  const initData = {
    credits: 200,
    referrals: 0,
    referralCode: 'SAATHI-' + (firstWord || 'CAR') + '10',
    claimedReferral: false
  };
  localStorage.setItem(key, JSON.stringify(initData));
  return initData;
}

export function saveLoyalty(email, data) {
  const key = 'drivefleet_loyalty_' + (cleanEmail(email) || 'guest');
  localStorage.setItem(key, JSON.stringify(data));
}

export function calculateDays(startDate, endDate) {
  if (!startDate || !endDate) return 1;
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 1;
}

export function calculatePriceBreakdown(car, options) {
  const dailyPrice = Number(car.price || 0);
  const hourlyRate = Math.max(150, Math.round(dailyPrice / 8));
  const plan = options.plan || 'daily';
  const hours = Number(options.hours || 4);
  const days = Number(options.days || 1);

  let baseRental = dailyPrice * days;
  let planDiscount = 0;

  if (plan === 'hourly') {
    baseRental = hourlyRate * hours;
  } else if (plan === 'weekly') {
    const billDays = Math.max(7, days);
    baseRental = dailyPrice * billDays;
    planDiscount = Math.round(baseRental * 0.1);
  } else if (plan === 'monthly') {
    const billDays = Math.max(30, days);
    baseRental = dailyPrice * billDays;
    planDiscount = Math.round(baseRental * 0.2);
  }

  const netRental = baseRental - planDiscount;
  const activeDays = plan === 'hourly' ? 1 : plan === 'weekly' ? Math.max(7, days) : plan === 'monthly' ? Math.max(30, days) : days;
  const chauffeurFee = options.driveMode === 'chauffeur' ? 600 * activeDays : 0;
  const insuranceFee = options.includeInsurance ? Number(car.insurancePerDay || 350) * activeDays : 0;
  const deliveryFee = options.deliveryMode === 'doorstep' ? Number(car.deliveryFee || 299) : 0;
  const subtotal = netRental + chauffeurFee + insuranceFee + deliveryFee;
  const tax = Math.round(subtotal * 0.18);
  const loyaltyDiscount = Math.min(Number(options.loyaltyCreditUsed || 0), Math.round(subtotal * 0.5));
  const deposit = Number(car.depositAmount || 3000);
  const rentalTotal = subtotal + tax - loyaltyDiscount;
  const payableNow = rentalTotal + deposit;

  return {
    baseRental,
    planDiscount,
    netRental,
    chauffeurFee,
    insuranceFee,
    deliveryFee,
    tax,
    loyaltyDiscount,
    deposit,
    rentalTotal,
    payableNow,
    includedKm: Number(car.includedKmPerDay || 250) * activeDays,
    extraKmRate: Number(car.extraKmRate || 12)
  };
}

export function isCarAvailableForDates(car, startDate, endDate, allBookings) {
  if (car.availability !== 'Available') {
    return { available: false, reason: 'Currently Unavailable' };
  }

  if (car.scheduleType === 'custom' && startDate && endDate) {
    if (car.availableFrom && startDate < car.availableFrom) {
      return {
        available: false,
        reason: 'Available from ' + formatShortDate(car.availableFrom)
      };
    }
    if (car.availableTo && endDate > car.availableTo) {
      return {
        available: false,
        reason: 'Available till ' + formatShortDate(car.availableTo)
      };
    }
  }

  if (startDate && endDate && allBookings && allBookings.length > 0) {
    const busyStages = ['Approved', 'Preparing', 'Ready', 'Active'];
    const conflict = allBookings.some((b) => {
      if (b.carId !== car.id) return false;
      if (!busyStages.includes(b.status)) return false;
      return startDate <= b.endDate && endDate >= b.startDate;
    });
    if (conflict) {
      return { available: false, reason: 'Booked on these dates' };
    }
  }

  return { available: true, reason: 'Available' };
}

export function resizeImageFile(file, onDone) {
  const reader = new FileReader();
  reader.onload = function (event) {
    const img = new Image();
    img.onload = function () {
      const maxWidth = 680;
      let width = img.width;
      let height = img.height;

      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      onDone(canvas.toDataURL('image/jpeg', 0.78));
    };
    img.src = event.target.result;
  };
  reader.readAsDataURL(file);
}

export function generateId(prefix) {
  return prefix + '-' + Math.floor(1000 + Math.random() * 9000);
}

export function formatRupees(amount) {
  return '₹' + Number(amount || 0).toLocaleString('en-IN');
}

export function getDefaultDate(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + (offsetDays || 0));
  return d.toISOString().split('T')[0];
}

export function addDaysToDate(dateStr, days) {
  const base = dateStr ? new Date(dateStr + 'T00:00:00') : new Date();
  base.setDate(base.getDate() + days);
  return base.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

export function formatShortDate(dateStr) {
  if (!dateStr) return 'Anytime';
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}
