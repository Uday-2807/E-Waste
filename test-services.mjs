
import assert from "node:assert/strict";

// ==========================================
// 1. MOCK LOCAL STORAGE
// ==========================================

const mockStorage = {};

global.localStorage = {
  getItem(key) {
    return Object.prototype.hasOwnProperty.call(mockStorage, key)
      ? mockStorage[key]
      : null;
  },

  setItem(key, value) {
    mockStorage[key] = String(value);
  },

  removeItem(key) {
    delete mockStorage[key];
  },

  clear() {
    Object.keys(mockStorage).forEach(key => delete mockStorage[key]);
  }
};

let passed = 0;
let failed = 0;

function test(name, callback) {
  try {
    assert.equal(callback(), true);
    console.log(`  [PASS] ${name}`);
    passed++;
  } catch (error) {
    console.error(`  [FAIL] ${name}: ${error.message}`);
    failed++;
  }
}

// ==========================================
// 2. TEST EXECUTION
// ==========================================

async function runTests() {
  console.log("==========================================");
  console.log("       EcoLoop Automated Test Suite");
  console.log("==========================================");

  const currency = await import("./src/utils/formatCurrency.js");
  const dates = await import("./src/utils/formatDate.js");
  const validation = await import("./src/utils/validation.js");
  const ai = await import("./src/services/mockAIService.js");

  // ========================================
  // 3. CURRENCY UTILITIES
  // ========================================

  console.log("\n1. Currency Utilities:");

  test("formatINR formats Indian currency", () =>
    currency.formatINR(1250).includes("1,250")
  );

  test("toPaise converts rupees to paise", () =>
    currency.toPaise(12.5) === 1250
  );

  test("fromPaise converts paise to rupees", () =>
    currency.fromPaise(1250) === 12.5
  );

  // ========================================
  // 4. DATE UTILITIES
  // ========================================

  console.log("\n2. Date Utilities:");

  test("formatDate handles ISO dates", () =>
    dates.formatDate("2026-10-24").includes("2026")
  );

  test("getMinDateString is available", () =>
    typeof dates.getMinDateString === "function"
  );

  test("Today is not a past date", () =>
    validation.isNotPastDate(dates.getMinDateString(0)) === true
  );

  test("Future date is valid", () =>
    validation.isNotPastDate("2099-12-31") === true
  );

  test("Past date is invalid", () =>
    validation.isNotPastDate("2020-01-01") === false
  );

  // ========================================
  // 5. FORM VALIDATION
  // ========================================

  console.log("\n3. Form Validation:");

  test("Accepts valid Indian phone", () =>
    validation.isValidIndianPhone("9876543210") === true
  );

  test("Rejects invalid Indian phone", () =>
    validation.isValidIndianPhone("1234567890") === false
  );

  test("Rejects incomplete phone", () =>
    validation.isValidIndianPhone("98765") === false
  );

  test("Accepts valid PIN code", () =>
    validation.isValidPincode("560038") === true
  );

  test("Rejects invalid PIN code", () =>
    validation.isValidPincode("56003") === false
  );

  test("Accepts valid email", () =>
    validation.isValidEmail("test@ecoloop.in") === true
  );

  test("Rejects invalid email", () =>
    validation.isValidEmail("invalid-email") === false
  );

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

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
    preferredDate: tomorrow.toISOString().split("T")[0],
    timeSlot: "10:00 AM - 01:00 PM"
  };

  test("Accepts valid pickup form", () =>
    validation.validatePickupForm(validForm).isValid === true
  );

  test("Rejects invalid pickup form", () => {
    const invalidForm = {
      ...validForm,
      phone: "123",
      pincode: "abc"
    };

    return validation.validatePickupForm(invalidForm).isValid === false;
  });

  // ========================================
  // 6. MOCK AI SERVICE
  // ========================================

  console.log("\n4. Mock AI Categorization:");

  const laptopResult = await ai.analyzeDeviceImage({
    name: "dell_laptop_broken.jpg"
  });

  test("Identifies laptop", () =>
    laptopResult.category === "Laptop"
  );

  test("Returns valid confidence score", () =>
    typeof laptopResult.confidence === "number" &&
    laptopResult.confidence >= 0 &&
    laptopResult.confidence <= 100
  );

  test("Marks prediction as demo", () =>
    laptopResult.isDemo === true
  );

  const phoneResult = await ai.analyzeDeviceImage({
    name: "samsung_phone_crack.png"
  });

  test("Identifies mobile phone", () =>
    phoneResult.category === "Mobile Phone"
  );

  // ========================================
  // 7. PICKUP SERVICE
  // ========================================

  console.log("\n5. Pickup Service:");

  localStorage.clear();

  const pickup = await import("./src/services/pickupService.js");

  test("Exports fetchPickupsAsync", () =>
    typeof pickup.fetchPickupsAsync === "function"
  );

  test("Exports getAllPickups", () =>
    typeof pickup.getAllPickups === "function"
  );

  test("Exports getPickupById", () =>
    typeof pickup.getPickupById === "function"
  );

  test("Exports createPickup", () =>
    typeof pickup.createPickup === "function"
  );

  test("Exports cancelPickup", () =>
    typeof pickup.cancelPickup === "function"
  );

  test("Exports updatePickupStatus", () =>
    typeof pickup.updatePickupStatus === "function"
  );

  test("Empty pickup cache returns an array", () =>
    Array.isArray(pickup.getAllPickups())
  );

  test("Unknown pickup ID returns null", () =>
    pickup.getPickupById("NON-EXISTENT-ID") === null
  );

  // ========================================
  // 8. MARKETPLACE SERVICE
  // ========================================

  console.log("\n6. Marketplace Service:");

  const marketplace = await import("./src/services/marketplaceService.js");

  test("Exports getAllComponents", () =>
    typeof marketplace.getAllComponents === "function"
  );

  test("Exports addToCart", () =>
    typeof marketplace.addToCart === "function"
  );

  test("Exports getCart", () =>
    typeof marketplace.getCart === "function"
  );

  test("Exports clearCart", () =>
    typeof marketplace.clearCart === "function"
  );

  test("Exports checkoutDemoOrder", () =>
    typeof marketplace.checkoutDemoOrder === "function"
  );

  // ========================================
  // 9. CERTIFICATE SERVICE
  // ========================================

  console.log("\n7. Certificate Service:");

  const certificate = await import("./src/services/certificateService.js");

  test("Exports getAllCertificates", () =>
    typeof certificate.getAllCertificates === "function"
  );

  test("Exports issueCertificate", () =>
    typeof certificate.issueCertificate === "function"
  );

  test("Exports downloadCertificatePDF", () =>
    typeof certificate.downloadCertificatePDF === "function"
  );

  // ========================================
  // 10. FINAL RESULTS
  // ========================================

  console.log("\n==========================================");
  console.log(`RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log("==========================================");

  if (failed === 0) {
    console.log("ALL EXECUTED UNIT TESTS PASSED!");
  } else {
    console.log("SOME TESTS FAILED. Review the errors above.");
    process.exitCode = 1;
  }
}

runTests().catch(error => {
  console.error("\nTEST SUITE ERROR:", error);
  process.exitCode = 1;
});
