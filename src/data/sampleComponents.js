/**
 * Sample Salvaged Electronics Components for EcoLoop Marketplace
 * All components are simulated salvaged items tested for reuse in the circular economy.
 */
export const SAMPLE_COMPONENTS = [
  {
    id: "COMP-101",
    name: "Crucial 8GB DDR4 2666MHz SODIMM RAM",
    category: "Memory & RAM",
    description: "Fully tested and cleaned DDR4 SODIMM laptop RAM module salvaged from an upgraded enterprise ThinkPad. Clean gold pins, zero memory errors on MemTest86.",
    price: 1250, // in INR
    priceInPaise: 125000,
    condition: "Refurbished - Grade A",
    quantity: 4,
    image: "https://images.unsplash.com/photo-1544652478-6653e09f18a2?auto=format&fit=crop&w=600&q=80",
    fallbackImage: "/images/ram.svg",
    sellerName: "GreenTech Salvage Hub (Bengaluru)",
    testStatus: "Passed 100% MemTest86 diagnostics (Zero errors)",
    safetyNotes: "Always wear an anti-static ESD wristband or touch grounded metal prior to handling sensitive semiconductors."
  },
  {
    id: "COMP-102",
    name: "Delta 12V High-CFM Brushless Cooling Fan",
    category: "Cooling & Fans",
    description: "4-pin PWM brushless DC cooling fan with copper ball bearings. Salvaged from decommissioned telecom chassis. Silent running, clean rotor blades.",
    price: 320,
    priceInPaise: 32000,
    condition: "Tested - Good",
    quantity: 9,
    image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=600&q=80",
    fallbackImage: "/images/fan.svg",
    sellerName: "CircuitReclaim Co.",
    testStatus: "Tachometer verified at 2400 RPM with steady airflow and low noise",
    safetyNotes: "Keep fingers and loose wires away from spinning fan blades during 12V test bench trials."
  },
  {
    id: "COMP-103",
    name: "Pure Copper Laptop Heat Pipe & Fin Assembly",
    category: "Thermal Management",
    description: "Dual sintering copper heat pipe cooler salvaged from a gaming laptop base. Sintered powder wick is intact with no vacuum leaks or oxidation.",
    price: 450,
    priceInPaise: 45000,
    condition: "Cleaned & Polished",
    quantity: 6,
    image: "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&w=600&q=80",
    fallbackImage: "/images/heatsink.svg",
    sellerName: "EcoLoop Salvage Depot",
    testStatus: "Thermal conductivity verified via thermal imaging chamber",
    safetyNotes: "Inspect fins before assembly to prevent bent copper edges from pinching wiring."
  },
  {
    id: "COMP-104",
    name: "15.6-inch FHD (1920x1080) 30-Pin eDP Display Panel",
    category: "Displays & Screens",
    description: "Matte anti-glare IPS display panel with vibrant color gamut and 30-pin bottom-right eDP interface. Zero dead pixels or backlight bleed.",
    price: 2400,
    priceInPaise: 240000,
    condition: "Grade A - Pristine",
    quantity: 2,
    image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=600&q=80",
    fallbackImage: "/images/display.svg",
    sellerName: "DisplayMatrix Recyclers",
    testStatus: "Checked on HDMI/eDP controller board with zero dead sub-pixels",
    safetyNotes: "Fragile ultra-thin glass layer. Never apply torsional or bending force to panel edges."
  },
  {
    id: "COMP-105",
    name: "Heavy-Duty Braided USB-C to USB-C 100W Cable (1.5m)",
    category: "Cables & Connectors",
    description: "E-marker chip verified USB 3.2 Gen 2 cable with braided nylon outer sheath and gold-plated contacts. Recovered from unused corporate inventory.",
    price: 180,
    priceInPaise: 18000,
    condition: "Open Box - Like New",
    quantity: 15,
    image: "https://images.unsplash.com/photo-1588508065123-287b28e013da?auto=format&fit=crop&w=600&q=80",
    fallbackImage: "/images/cable.svg",
    sellerName: "GreenTech Salvage Hub (Bengaluru)",
    testStatus: "Power Delivery load tested to 20V @ 5A (100W stable)",
    safetyNotes: "Always disconnect cables by grasping the connector shell rather than tugging the wire."
  },
  {
    id: "COMP-106",
    name: "Cherry MX Red Mechanical Switch PCB & Plate",
    category: "Input Devices",
    description: "Tenkeyless (87-key) mechanical keyboard PCB with soldered Cherry MX Red switches and sound-dampening plate. Tested key matrix with zero chatter.",
    price: 890,
    priceInPaise: 89000,
    condition: "Tested - Good",
    quantity: 3,
    image: "https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=600&q=80",
    fallbackImage: "/images/keyboard.svg",
    sellerName: "CircuitReclaim Co.",
    testStatus: "Switch matrix audited on keyboard diagnostic software with 100% key registration",
    safetyNotes: "ESD sensitive circuitry. Ensure correct USB 5V polarity during DIY custom builds."
  },
  {
    id: "COMP-107",
    name: "Raspberry Pi 3 Model B+ Motherboard (Tested)",
    category: "Circuit Boards & SBCs",
    description: "Original Broadcom BCM2837B0 quad-core 64-bit SBC with 1GB LPDDR2 SDRAM, Gigabit Ethernet, and dual-band WiFi. Salvaged from a weather telemetry station.",
    price: 1650,
    priceInPaise: 165000,
    condition: "Refurbished - Grade A",
    quantity: 5,
    image: "https://images.unsplash.com/photo-1608178398319-48f814d0750c?auto=format&fit=crop&w=600&q=80",
    fallbackImage: "/images/pcb.svg",
    sellerName: "MakerLoop Systems",
    testStatus: "Boots Raspberry Pi OS 64-bit, stress-tested CPU/GPU at 1.4GHz",
    safetyNotes: "Ensure official 5.1V 2.5A power supply is used to avoid undervoltage throttles."
  },
  {
    id: "COMP-108",
    name: "Reclaimed 18650 Li-Ion Cell Pack (Grade A Tested)",
    category: "Power & Batteries",
    description: "Tested Samsung 25R 2500mAh 18650 cell harvested from an unused power backup unit. Internal resistance measured below 22mΩ with 96% original capacity.",
    price: 220,
    priceInPaise: 22000,
    condition: "Capacity Tested - 96% SOH",
    quantity: 8,
    image: "https://images.unsplash.com/photo-1619725002198-6a689b72f41d?auto=format&fit=crop&w=600&q=80",
    fallbackImage: "/images/battery.svg",
    sellerName: "BatterySafe Reclaim Lab",
    testStatus: "Capacity measured at 2410mAh on SkyRC cycle analyzer with cold IR check",
    safetyNotes: "CRITICAL SAFETY: Lithium-ion cells carry thermal runaway risk if punctured or short-circuited. Use ONLY with certified BMS protection circuits. Never solder directly on terminals."
  }
];

export const CATEGORIES = [
  "All Categories",
  "Memory & RAM",
  "Cooling & Fans",
  "Thermal Management",
  "Displays & Screens",
  "Cables & Connectors",
  "Input Devices",
  "Circuit Boards & SBCs",
  "Power & Batteries"
];
