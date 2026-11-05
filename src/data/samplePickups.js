/**
 * Initial Sample Pickup Requests for EcoLoop Demonstration
 * Note: These are simulated records for the academic prototype.
 */
export const SAMPLE_PICKUPS = [
  {
    id: "ECL-PK-2026-101",
    itemName: "Dell Inspiron 15 (2018 Edition)",
    category: "Laptop",
    brandModel: "Dell Inspiron 5570 i5 8th Gen",
    condition: "Non-functional display / intact motherboard",
    quantity: 1,
    estimatedWeight: "2.3 kg",
    fullName: "Arun Sharma",
    phone: "9876543210",
    email: "arun.sharma@example.com",
    address: "Flat 402, Green Meadows, 5th Main, Indiranagar",
    city: "Bengaluru",
    pincode: "560038",
    preferredDate: "2026-10-22",
    timeSlot: "10:00 AM - 01:00 PM",
    instructions: "Call on arrival at the security gate. Device battery was disconnected.",
    status: "Verified",
    createdAt: "2026-10-02T09:30:00.000Z",
    recyclerName: "Karnataka State E-Waste Authorized Processor #04",
    recyclerId: "REC-KA-04",
    canCancel: false,
    certificateId: "CERT-2026-089",
    notes: "Salvaged 8GB RAM and SATA SSD. PCB routed to hydrometallurgical copper extraction."
  },
  {
    id: "ECL-PK-2026-102",
    itemName: "Redmi Note 9 Pro",
    category: "Mobile Phone",
    brandModel: "Xiaomi Redmi Note 9 Pro 64GB",
    condition: "Functional with cracked rear glass",
    quantity: 2,
    estimatedWeight: "0.4 kg",
    fullName: "Priya Nair",
    phone: "9845012345",
    email: "priya.nair@example.com",
    address: "#24, 7th Cross, Koramangala 4th Block",
    city: "Bengaluru",
    pincode: "560034",
    preferredDate: "2026-10-24",
    timeSlot: "02:00 PM - 05:00 PM",
    instructions: "Please ring apartment doorbell 12B. Google and Mi accounts signed out.",
    status: "Scheduled",
    createdAt: "2026-10-10T14:15:00.000Z",
    recyclerName: "EcoLoop Urban Logistics Team",
    recyclerId: "REC-LOG-01",
    canCancel: true,
    certificateId: null,
    notes: "Logistics vehicle assigned. Verification technician will carry tamper-evident security pouch."
  },
  {
    id: "ECL-PK-2026-103",
    itemName: "LG Flatron 22-inch LED Monitor & Cables",
    category: "Monitor",
    brandModel: "LG 22MP68VQ",
    condition: "Power supply faulty, panel intact",
    quantity: 1,
    estimatedWeight: "3.5 kg",
    fullName: "Rohan Deshmukh",
    phone: "9123456780",
    email: "rohan.d@example.com",
    address: "B-108, Lakeview Residency, Outer Ring Road",
    city: "Bengaluru",
    pincode: "560103",
    preferredDate: "2026-10-26",
    timeSlot: "10:00 AM - 01:00 PM",
    instructions: "Packaged in original bubble wrap.",
    status: "Requested",
    createdAt: "2026-10-14T08:00:00.000Z",
    recyclerName: "Unassigned (Awaiting nearest authorized recycler)",
    recyclerId: null,
    canCancel: true,
    certificateId: null,
    notes: "Pickup request logged in demo database. Ready for dispatch coordination."
  },
  {
    id: "ECL-PK-2026-104",
    itemName: "Assorted Telecom Circuit Boards & Server RAM",
    category: "Circuit Board",
    brandModel: "Cisco Catalyst 2960 Series",
    condition: "Decommissioned enterprise hardware",
    quantity: 4,
    estimatedWeight: "5.2 kg",
    fullName: "Vikas Verma",
    phone: "9988776655",
    email: "vikas.verma@example.com",
    address: "Office 301, TechHub Park, Whitefield",
    city: "Bengaluru",
    pincode: "560066",
    preferredDate: "2026-10-18",
    timeSlot: "02:00 PM - 05:00 PM",
    instructions: "Deliver to dock bay 3 at the service entrance.",
    status: "Collected",
    createdAt: "2026-10-08T11:20:00.000Z",
    recyclerName: "RecycleMatrix Industrial E-Waste Facility",
    recyclerId: "REC-IND-09",
    canCancel: false,
    certificateId: "CERT-2026-092",
    notes: "Hardware weighed on certified scales. Awaiting shredder certification."
  }
];

export const PICKUP_STATUSES = [
  "Requested",
  "Scheduled",
  "Collected",
  "Verified",
  "Cancelled"
];

export const TIME_SLOTS = [
  "09:00 AM - 12:00 PM",
  "12:00 PM - 03:00 PM",
  "03:00 PM - 06:00 PM",
  "06:00 PM - 08:00 PM"
];

export const ITEM_CATEGORIES = [
  "Laptop",
  "Mobile Phone",
  "Monitor",
  "Keyboard",
  "Mouse",
  "Circuit Board",
  "Charger or Cable",
  "Battery",
  "Other Electronics"
];

