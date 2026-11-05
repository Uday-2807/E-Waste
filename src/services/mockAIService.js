/**
 * Mock AI Categorization Service for EcoLoop
 * 
 * NOTE FOR COLLEGE PROJECT DEMO:
 * This service simulates an edge or cloud AI computer-vision model (such as a fine-tuned
 * MobileNet, YOLOv8, or Google Cloud Vision API). In this frontend prototype, it analyzes
 * filename heuristics, file properties, and metadata to return realistic classifications
 * with confidence scores and environmental handling recommendations.
 * 
 * In a production architecture, this function will make a POST request with FormData
 * to `/api/v1/ai/classify-device` backed by a real PyTorch / TensorFlow Vision pipeline.
 */

const CATEGORY_RULES = [
  {
    category: "Laptop",
    keywords: ["laptop", "macbook", "thinkpad", "dell", "hp", "notebook", "lenovo", "asus", "acer"],
    defaultName: "Notebook Computer / Laptop",
    confidenceRange: [88, 96],
    suggestedHandling: "Follow the Data-Wipe Guide to back up personal files and remove accounts. Remove the battery if detachable and swollen.",
    disclaimer: "Visual scanning cannot verify SSD health or whether data has been permanently sanitized."
  },
  {
    category: "Mobile Phone",
    keywords: ["phone", "mobile", "iphone", "android", "samsung", "pixel", "redmi", "oneplus", "smartphone"],
    defaultName: "Smartphone / Mobile Handset",
    confidenceRange: [91, 98],
    suggestedHandling: "Remove SIM & SD memory cards, decouple Google/Apple iCloud account to avoid FRP lock, then factory reset.",
    disclaimer: "Visual appearance does not guarantee battery stability or account decoupling status."
  },
  {
    category: "Monitor",
    keywords: ["monitor", "display", "screen", "lcd", "led", "panel", "tv", "crt"],
    defaultName: "Desktop Display Monitor",
    confidenceRange: [85, 94],
    suggestedHandling: "Handle with edge support. Wrap front panel in cardboard or bubble sheet to prevent glass fracture during transit.",
    disclaimer: "Panel backlight condition and internal electrolytic capacitor health require bench testing."
  },
  {
    category: "Keyboard",
    keywords: ["keyboard", "keychron", "mechanical", "qwerty", "keys"],
    defaultName: "Computer Keyboard",
    confidenceRange: [87, 95],
    suggestedHandling: "Separate removable keycaps and clean debris. If wireless, remove AA/AAA alkaline batteries before packaging.",
    disclaimer: "Key matrix continuity requires hardware audit."
  },
  {
    category: "Mouse",
    keywords: ["mouse", "trackpad", "trackball", "pointer", "logitech"],
    defaultName: "Optical / Laser Computer Mouse",
    confidenceRange: [86, 93],
    suggestedHandling: "Bundle USB cord with a twist tie. Remove dry cell batteries from battery compartment.",
    disclaimer: "Optical sensor and microswitch click longevity cannot be determined from photographs."
  },
  {
    category: "Circuit Board",
    keywords: ["pcb", "circuit", "board", "motherboard", "ram", "gpu", "chip", "arduino", "raspberry"],
    defaultName: "Printed Circuit Board (PCB Assembly)",
    confidenceRange: [89, 97],
    suggestedHandling: "Store in anti-static ESD shielding bag. Keep away from moisture and prevent shearing of surface-mount components.",
    disclaimer: "Micro-traces and multi-layer vias require multimeter probe diagnostics."
  },
  {
    category: "Charger or Cable",
    keywords: ["cable", "charger", "adapter", "wire", "usb", "hdmi", "power cord", "brick"],
    defaultName: "AC Adapter / Power Cable Assembly",
    confidenceRange: [84, 92],
    suggestedHandling: "Coil neatly into loose figure-eights without sharp kinks. Check outer insulation jacket for exposed copper strands.",
    disclaimer: "Dielectric breakdown and internal wire fraying cannot be ruled out purely from photos."
  },
  {
    category: "Battery",
    keywords: ["battery", "18650", "lipo", "lithium", "cell", "powerbank", "ups"],
    defaultName: "Rechargeable Lithium-Ion / Battery Pack",
    confidenceRange: [82, 91],
    suggestedHandling: "CRITICAL: Insulate exposed electrical terminals with non-conductive vinyl electrical tape. Never puncture or crush.",
    disclaimer: "IMPORTANT: An image scan CANNOT verify chemical safety, internal dendrites, or cell degradation. Handle with extreme caution."
  }
];

const FALLBACK_CATEGORY = {
  category: "Other Electronics",
  defaultName: "Uncategorized Consumer Electronic Device",
  confidenceRange: [65, 78],
  suggestedHandling: "Keep dry and intact. Our recycler intake team will manually inspect and categorize this item upon arrival.",
  disclaimer: "Demo AI classifier had low confidence on this image. You can manually adjust the category dropdown below."
};

/**
 * Predicts category from image file or metadata
 * @param {File|object} file 
 * @returns {Promise<{ itemName: string, category: string, confidence: number, suggestedHandling: string, message: string, isDemo: boolean }>}
 */
export async function analyzeDeviceImage(file) {
  // Simulate network latency / deep learning inference time
  const simulatedDelay = 1200 + Math.floor(Math.random() * 600);
  await new Promise((resolve) => setTimeout(resolve, simulatedDelay));

  const filename = (file?.name || "").toLowerCase();

  // Find best matching category based on filename keywords
  let matchedRule = CATEGORY_RULES.find((rule) =>
    rule.keywords.some((kw) => filename.includes(kw))
  );

  // If no match by keyword, pick a realistic sample category deterministically
  if (!matchedRule) {
    if (filename.length > 0) {
      const hash = filename.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
      matchedRule = CATEGORY_RULES[hash % CATEGORY_RULES.length];
    } else {
      matchedRule = FALLBACK_CATEGORY;
    }
  }

  // Calculate random confidence score within the category's realistic bounds
  const [minConf, maxConf] = matchedRule.confidenceRange;
  const confidence = Math.round(minConf + Math.random() * (maxConf - minConf));

  return {
    itemName: matchedRule.defaultName,
    category: matchedRule.category,
    confidence: confidence,
    suggestedHandling: matchedRule.suggestedHandling,
    safetyDisclaimer: matchedRule.disclaimer,
    message: `Identified as "${matchedRule.category}" with ${confidence}% simulated confidence.`,
    isDemo: true,
    timestamp: new Date().toISOString()
  };
}

