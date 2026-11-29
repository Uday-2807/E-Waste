// Automated Unit Verification Script for EcoLoop Services & Utilities
import { formatINR, toPaise, fromPaise } from "./src/utils/formatCurrency.js";
import { formatDate, getMinDateString } from "./src/utils/formatDate.js";
import { isValidIndianPhone, isValidPincode, isValidEmail, isNotPastDate, validatePickupForm } from "./src/utils/validation.js";
import { analyzeDeviceImage } from "./src/services/mockAIService.js";

// Mock localStorage for Node test environment
const mockStorage = {};
global.localStorage = {
  getItem: (key) => mockStorage[key] || null,
  setItem: (key, val) => { mockStorage[key] = String(val); },
  removeItem: (key) => { delete mockStorage[key]; },
  clear: () => { Object.keys(mockStorage).forEach(k => delete mockStorage[k]); }
};

import { getAllPickups, createPickup, cancelPickup, updatePickupStatus } from "./src/services/pickupService.js";
import { getAllComponents, addToCart, getCart, updateCartQuantity, clearCart, checkoutDemoOrder } from "./src/services/marketplaceService.js";
import { getAllCertificates, issueCertificate } from "./src/services/certificateService.js";

async function runAllTests() {
  console.log("==========================================");
  console.log("   EcoLoop Platform Automated Test Suite   ");
  console.log("==========================================");
  let passed = 0;
  let failed = 0;

  function assert(condition, testName) {
    if (condition) {
      console.log(`  [PASS] ${testName}`);
      passed++;
    } else {
      console.error(`  [FAIL] ${testName}`);
      failed++;
    }
  }

  // 1. Currency & Date Utils
  console.log("\n1. Testing Currency & Date Utilities:");
  assert(formatINR(1250).includes("1,250"), "formatINR(1250) formats correctly");
  assert(toPaise(12.5) === 1250, "toPaise(12.5) converts to 1250 integer paise");
  assert(fromPaise(1250) === 12.5, "fromPaise(1250) converts back to 12.5 rupees");
  assert(formatDate("2026-10-24").includes("2026"), "formatDate handles ISO date strings");
  assert(isNotPastDate(getMinDateString(0)) === true, "isNotPastDate validates today's local date");
  assert(isNotPastDate("2099-12-31") === true, "isNotPastDate validates future date");
  assert(isNotPastDate("2020-01-01") === false, "isNotPastDate flags past date as invalid");

  // 2. Form Validations
  console.log("\n2. Testing Validation Logic:");
  assert(isValidIndianPhone("9876543210") === true, "Valid 10-digit Indian phone (starting with 9)");
  assert(isValidIndianPhone("1234567890") === false, "Invalid Indian phone (starts with 1)");
  assert(isValidIndianPhone("98765") === false, "Incomplete phone (less than 10 digits)");
  assert(isValidPincode("560038") === true, "Valid 6-digit PIN code (560038)");
  assert(isValidPincode("56003") === false, "Invalid PIN code (only 5 digits)");
  assert(isValidEmail("test@ecoloop.in") === true, "Valid email format");
  assert(isValidEmail("invalid-email") === false, "Invalid email format");

  // Use tomorrow's date to guarantee future date
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const futureDateStr = tomorrow.toISOString().split("T")[0];

  const validForm = {
    itemName: "Old Dell Laptop",
    category: "Laptop",
    condition: "Scrap",
    quantity: 1,
    fullName: "Rohan Deshmukh",
    phone: "9876543210",
    email: "rohan@example.com",
    address: "123 Green Way, Koramangala",
    city: "Bengaluru",
    pincode: "560034",
    preferredDate: futureDateStr,
    timeSlot: "10:00 AM - 01:00 PM"
  };
  assert(validatePickupForm(validForm).isValid === true, "validatePickupForm passes valid form");

  const invalidForm = { ...validForm, phone: "123", pincode: "abc" };
  assert(validatePickupForm(invalidForm).isValid === false, "validatePickupForm catches phone and pincode errors");

  // 3. Mock AI Categorization Service
  console.log("\n3. Testing Mock AI Categorization Service:");
  const aiResult1 = await analyzeDeviceImage({ name: "dell_laptop_broken.jpg" });
  assert(aiResult1.category === "Laptop", "Identifies laptop keyword");
  assert(aiResult1.confidence >= 80, "Calculates realistic confidence score");
  assert(aiResult1.isDemo === true, "Labels result as demo prediction");

  const aiResult2 = await analyzeDeviceImage({ name: "samsung_phone_crack.png" });
  assert(aiResult2.category === "Mobile Phone", "Identifies phone keyword");

  // 4. Pickup Service & Lifecycle
  console.log("\n4. Testing Pickup Request Lifecycle:");
  const initialPickups = getAllPickups();
  assert(initialPickups.length >= 4, "Initial sample pickups seeded");

  const newPickup = createPickup(validForm);
  assert(newPickup.id.startsWith("ECL-PK-2026-"), "Generates valid pickup ID pattern");
  assert(newPickup.status === "Requested", "Initial status is Requested");

  const cancelSuccess = cancelPickup(newPickup.id);
  assert(cancelSuccess === true, "Eligible pickup can be cancelled");

  const updatedPickup = updatePickupStatus(initialPickups[0].id, "Verified", { notes: "Audited" });
  assert(updatedPickup.status === "Verified", "Recycler can advance status to Verified");

  // 5. Marketplace & Cart Operations
  console.log("\n5. Testing Marketplace & Cart Operations:");
  const components = getAllComponents();
  assert(components.length >= 8, "Sample components catalog loaded");

  clearCart();
  const testComp = components[0];
  const addRes1 = addToCart(testComp, 2);
  assert(addRes1.success === true, "Adds 2 units to cart");
  assert(getCart().length === 1, "Cart contains 1 line item");

  // Attempt to add more than available stock
  const excessQty = testComp.quantity + 5;
  const addRes2 = addToCart(testComp, excessQty);
  assert(addRes2.success === false, "Enforces inventory limits (rejects stock overflow)");

  // Checkout demo order
  const checkoutRes = checkoutDemoOrder({
    fullName: "Aarav Sharma",
    phone: "9876543210",
    email: "aarav@ecoloop.in",
    address: "Campus Lab 4",
    city: "Bengaluru",
    pincode: "560001"
  });
  assert(checkoutRes.success === true, "Simulated checkout completes successfully");
  assert(checkoutRes.orderId.startsWith("ECL-ORD-2026-"), "Generates order tracking ID");
  assert(getCart().length === 0, "Cart is cleared after checkout");

  // 6. Certificate Service
  console.log("\n6. Testing Certificate Service:");
  const certs = getAllCertificates();
  assert(certs.length >= 3, "Initial disposal certificates seeded");

  const issuedCert = issueCertificate("ECL-PK-TEST", {
    customerName: "Priya Nair",
    itemName: "Smartphone",
    category: "Mobile Phone"
  });
  assert(issuedCert.id.startsWith("CERT-2026-"), "Issues formal certificate with tracking ID");
  assert(issuedCert.materialsRecovered.length > 0, "Includes material recovery manifest");

  console.log("\n==========================================");
  console.log(`   TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log("==========================================");

  if (failed === 0) {
    console.log("🎉 ALL PLATFORM SYSTEMS VERIFIED & OPERATIONAL!");
  } else {
    process.exit(1);
  }
}

runAllTests().catch(err => {
  console.error("Test execution error:", err);
  process.exit(1);
});
