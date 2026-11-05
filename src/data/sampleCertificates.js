/**
 * Sample Certified E-Waste Disposal Certificates
 * Note: These certificates are simulated proofs of responsible recycling and data sanitization for the EcoLoop prototype.
 */
export const SAMPLE_CERTIFICATES = [
  {
    id: "CERT-2026-089",
    pickupId: "ECL-PK-2026-101",
    customerName: "Arun Sharma",
    itemName: "Dell Inspiron 15 (2018 Edition)",
    category: "Laptop",
    serialNumber: "SN-DELL-88219-X",
    sanitizationMethod: "NIST SP 800-88 Rev 1 Cryptographic Erase + Physical Degaussing",
    recyclerName: "Karnataka State E-Waste Authorized Processor #04",
    recyclerLicense: "KSPCB/E-WASTE/2024/0991",
    disposalOutcome: "Component Salvage & Hydrometallurgical Metals Recovery (Zero Landfill)",
    issueDate: "2026-10-06",
    status: "Verified & Issued",
    materialsRecovered: [
      { material: "Copper (Heatpipes & traces)", weight: "140g", destination: "Smelting & Wire Extrusion" },
      { material: "Aluminum (Chassis shell)", weight: "380g", destination: "Secondary Ingot Foundry" },
      { material: "DDR4 RAM (Salvaged)", weight: "35g", destination: "EcoLoop Reuse Marketplace" },
      { material: "Precious Metals (Gold/Silver/Palladium)", weight: "0.28g", destination: "Certified Refining Lab" },
      { material: "Polymers & Plastic Housing", weight: "420g", destination: "Pelletized Industrial Extrusion" }
    ],
    carbonOffsetEstimate: "14.2 kg CO₂e avoided",
    energySavedEstimate: "38.5 kWh saved",
    signatory: {
      name: "Dr. K. S. Ramanathan",
      title: "Chief Technical Auditor, Certified Environmental Assessor",
      organization: "Karnataka State Pollution Control Board Recognized Auditor"
    },
    verificationHash: "SHA256: 4e9f78a2e1d09bc872e4159f81d1130d24c8b6a37e1a92e104f7b2319c8d5042",
    disclaimer: "ACADEMIC DEMO ONLY: This certificate is generated for the EcoLoop second-year college capstone project. In a production deployment, this document is digitally counter-signed with an asymmetric private key by certified e-waste facilities adhering to E-Waste (Management) Rules."
  },
  {
    id: "CERT-2026-092",
    pickupId: "ECL-PK-2026-104",
    customerName: "Vikas Verma",
    itemName: "Assorted Telecom Circuit Boards & Server RAM",
    category: "Circuit Board",
    serialNumber: "BATCH-CISCO-8821-B",
    sanitizationMethod: "Physical Shredding (< 10mm particle size) + Magnetic Separation",
    recyclerName: "RecycleMatrix Industrial E-Waste Facility",
    recyclerLicense: "CPCB/IND/E-WASTE/REG-441",
    disposalOutcome: "Hydrometallurgical Precious Metal Extraction",
    issueDate: "2026-10-12",
    status: "Verified & Issued",
    materialsRecovered: [
      { material: "Gold Contact Plating", weight: "1.45g", destination: "Certified Bullion Refinery" },
      { material: "Copper Traces & Busbars", weight: "820g", destination: "Secondary Smelter" },
      { material: "Epoxy Resin & Fiber Substrate", weight: "1900g", destination: "Construction Composite Fillers" }
    ],
    carbonOffsetEstimate: "29.4 kg CO₂e avoided",
    energySavedEstimate: "74.0 kWh saved",
    signatory: {
      name: "Ms. Shalini Murthy",
      title: "Lead Industrial Compliance Officer",
      organization: "RecycleMatrix Compliance Bureau"
    },
    verificationHash: "SHA256: 8a1b2c3d4e5f67890abcdef1234567890abcdef1234567890abcdef123456789",
    disclaimer: "ACADEMIC DEMO ONLY: This certificate is generated for the EcoLoop second-year college capstone project."
  },
  {
    id: "CERT-2026-PENDING",
    pickupId: "ECL-PK-2026-102",
    customerName: "Priya Nair",
    itemName: "Redmi Note 9 Pro",
    category: "Mobile Phone",
    serialNumber: "IMEI-864509048-PENDING",
    sanitizationMethod: "Factory Reset + Android File-Based Encryption Key Invalidation (User Completed)",
    recyclerName: "EcoLoop Urban Logistics Team",
    recyclerLicense: "Pending Final Inspection",
    disposalOutcome: "Awaiting Batch Testing & Motherboard Audit",
    issueDate: "Estimated Oct 28, 2026",
    status: "Verification Pending",
    materialsRecovered: [],
    carbonOffsetEstimate: "Pending laboratory weighing",
    energySavedEstimate: "Pending calculation",
    signatory: {
      name: "Pending Auditor Verification",
      title: "Recycler In-Processing Lead",
      organization: "EcoLoop Operations"
    },
    verificationHash: "STATUS_PENDING_INSPECTION",
    disclaimer: "Device collected and held in secure quarantine pending recycler audit. Certificate will finalize once materials are audited."
  }
];

