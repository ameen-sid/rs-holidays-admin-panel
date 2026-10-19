import { initialBookings } from "./bookingsData";

// Generates and manages the customer/passenger roster for any given departure
const defaultMockCustomers = [
  {
    name: "Rahul Sharma",
    phone: "+91 98765 43210",
    email: "rahul.sharma@gmail.com",
    city: "New Delhi",
    age: 28,
    gender: "Male",
    travellersCount: 2,
    coTravellers: [{ name: "Priya Sharma", age: 26, gender: "Female" }],
    boardingPoint: "Majnu Ka Tilla, Delhi",
    specialRequests: "Vegetarian meals only",
    paymentStatus: "Paid",
    amountPaid: 39998,
    amountBalance: 0,
    checkInStatus: "Boarded",
  },
  {
    name: "Aman Gupta",
    phone: "+91 98112 55667",
    email: "aman.gupta@zomato.com",
    city: "Gurugram",
    age: 29,
    gender: "Male",
    travellersCount: 1,
    coTravellers: [],
    boardingPoint: "IFFCO Chowk, Gurgaon",
    specialRequests: "Front row seat preferred",
    paymentStatus: "Paid",
    amountPaid: 19999,
    amountBalance: 0,
    checkInStatus: "Boarded",
  },
  {
    name: "Simran Kaur",
    phone: "+91 98720 99881",
    email: "simran.kaur@yahoo.co.in",
    city: "Chandigarh",
    age: 25,
    gender: "Female",
    travellersCount: 3,
    coTravellers: [
      { name: "Gurpreet Singh", age: 28, gender: "Male" },
      { name: "Jasleen Kaur", age: 24, gender: "Female" },
    ],
    boardingPoint: "Zirakpur Flyover, Chandigarh",
    specialRequests: "Window seats together",
    paymentStatus: "Partial",
    amountPaid: 35000,
    amountBalance: 15000,
    checkInStatus: "Pending",
  },
  {
    name: "Dr. Arvind Swaminathan",
    phone: "+91 94440 88123",
    email: "dr.arvind@apollo.org",
    city: "Chennai",
    age: 46,
    gender: "Male",
    travellersCount: 2,
    coTravellers: [{ name: "Lakshmi Swaminathan", age: 43, gender: "Female" }],
    boardingPoint: "Delhi Airport Terminal 3",
    specialRequests: "Senior assistance, lower berth",
    paymentStatus: "Paid",
    amountPaid: 45000,
    amountBalance: 0,
    checkInStatus: "Boarded",
  },
  {
    name: "Vikram Rathore",
    phone: "+91 98290 12345",
    email: "vikram.rathore@jaipur.in",
    city: "Jaipur",
    age: 32,
    gender: "Male",
    travellersCount: 4,
    coTravellers: [
      { name: "Sunil Bhati", age: 31, gender: "Male" },
      { name: "Rohit Shekhawat", age: 33, gender: "Male" },
      { name: "Manish Solanki", age: 30, gender: "Male" },
    ],
    boardingPoint: "Dhaula Kuan Metro, Delhi",
    specialRequests: "Carrying 2 camera drones & tripods",
    paymentStatus: "Paid",
    amountPaid: 72000,
    amountBalance: 0,
    checkInStatus: "Pending",
  },
  {
    name: "Natasha Roy",
    phone: "+91 98311 44550",
    email: "natasha.roy@gmail.com",
    city: "Kolkata",
    age: 27,
    gender: "Female",
    travellersCount: 2,
    coTravellers: [{ name: "Siddharth Roy", age: 29, gender: "Male" }],
    boardingPoint: "Kashmere Gate ISBT, Delhi",
    specialRequests: "Jain food preparation",
    paymentStatus: "Paid",
    amountPaid: 38000,
    amountBalance: 0,
    checkInStatus: "Pending",
  },
  {
    name: "Harshit Verma",
    phone: "+91 98910 88776",
    email: "harshit.v@gmail.com",
    city: "Noida",
    age: 26,
    gender: "Male",
    travellersCount: 2,
    coTravellers: [{ name: "Tanmay Bansal", age: 26, gender: "Male" }],
    boardingPoint: "Akshardham Metro, Delhi",
    specialRequests: "Adjoining seats",
    paymentStatus: "Partial",
    amountPaid: 20000,
    amountBalance: 12000,
    checkInStatus: "Pending",
  },
  {
    name: "Anjali Saxena",
    phone: "+91 98104 22339",
    email: "anjali.saxena@tcs.com",
    city: "Lucknow",
    age: 24,
    gender: "Female",
    travellersCount: 2,
    coTravellers: [{ name: "Kritika Mishra", age: 25, gender: "Female" }],
    boardingPoint: "Majnu Ka Tilla, Delhi",
    specialRequests: "Female seat companion",
    paymentStatus: "Paid",
    amountPaid: 36000,
    amountBalance: 0,
    checkInStatus: "Boarded",
  },
];

export function getDeparturePassengers(trip) {
  if (!trip) return [];

  // 1. Check if any real bookings match this trip
  const realBookings = initialBookings.filter((b) => {
    if (b.package?.batchCode && b.package.batchCode === trip.batchCode) return true;
    if (b.package?.name && trip.packageName && b.package.name.toLowerCase().includes(trip.packageName.toLowerCase().split(" ")[0])) {
      return true;
    }
    return false;
  });

  const roster = [];
  let seatCounter = 1;

  // Add real bookings first
  realBookings.forEach((b, index) => {
    const seatLetter = index % 2 === 0 ? "A" : "B";
    const seatNum = `${seatCounter}${seatLetter}`;
    if (index % 2 === 1) seatCounter++;

    roster.push({
      id: `roster-${b.id}`,
      bookingId: b.bookingId,
      customerName: b.customer.fullName || b.customer.name,
      avatar: b.customer.avatar,
      phone: b.customer.phone,
      email: b.customer.email,
      city: b.customer.city,
      age: 28,
      gender: "Male",
      travellersCount: b.travellers,
      coTravellers: (b.travellerDetails || []).filter((t) => !t.isLead).map((t) => ({
        name: t.name,
        age: t.age,
        gender: t.gender,
      })),
      seatNo: seatNum,
      boardingPoint: b.package.pickupLocation || trip.pickupLocation,
      paymentStatus: b.paymentStatus,
      amountTotal: b.amount,
      amountPaid: b.amountPaid,
      amountBalance: b.amountBalance,
      specialRequests: b.specialRequests || "None",
      checkInStatus: "Boarded",
      checkInTime: "2026-09-29 14:10:00",
    });
  });

  // Seed remaining booked customers up to trip.bookedSeats
  let mockIdx = 0;

  while (roster.length < (trip.bookedSeats || 18) && mockIdx < defaultMockCustomers.length) {
    const mock = defaultMockCustomers[mockIdx];
    const seatLetter = roster.length % 2 === 0 ? "A" : "B";
    const seatNum = `${Math.floor(roster.length / 2) + 1}${seatLetter}`;

    roster.push({
      id: `roster-mock-${trip.id}-${mockIdx}`,
      bookingId: `RSH${1030 + mockIdx}`,
      customerName: mock.name,
      avatar: null,
      phone: mock.phone,
      email: mock.email,
      city: mock.city,
      age: mock.age,
      gender: mock.gender,
      travellersCount: mock.travellersCount,
      coTravellers: mock.coTravellers,
      seatNo: seatNum,
      boardingPoint: mock.boardingPoint || trip.pickupLocation,
      paymentStatus: mock.paymentStatus,
      amountTotal: mock.amountPaid + mock.amountBalance,
      amountPaid: mock.amountPaid,
      amountBalance: mock.amountBalance,
      specialRequests: mock.specialRequests,
      checkInStatus: mock.checkInStatus,
      checkInTime: mock.checkInStatus === "Boarded" ? "2026-09-29 14:35:00" : null,
    });
    mockIdx++;
  }

  return roster;
}
