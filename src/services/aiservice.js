/**
 * AI Scan Service for EcoLoop
 * Sends the photo to the AI service (FastAPI + e_waste_classifier.onnx)
 * and turns its answer into what the AIScan page needs.
 */

const AI_URL = import.meta.env.VITE_AI_API_URL || "http://localhost:8000";
const TIMEOUT_MS = 30000; // free hosting can be slow on the first request

// Advice for every class the model can recognise.
// The keys must match the model labels (the "rawClass" the API sends back).
const HANDLING_GUIDES = {
  Battery: {
    name: "Rechargeable Lithium-Ion / Battery Pack",
    handling: "CRITICAL: Insulate exposed electrical terminals with non-conductive vinyl electrical tape. Never puncture or crush.",
    disclaimer: "IMPORTANT: An image scan CANNOT verify chemical safety, internal dendrites, or cell degradation. Handle with extreme caution."
  },
  Keyboard: {
    name: "Computer Keyboard",
    handling: "Separate removable keycaps and clean debris. If wireless, remove AA/AAA alkaline batteries before packaging.",
    disclaimer: "Key matrix continuity requires hardware audit."
  },
  Microwave: {
    name: "Microwave Oven",
    handling: "Unplug it and remove the glass turntable. Do NOT open the casing: the internal capacitor can hold a dangerous charge even when unplugged.",
    disclaimer: "Magnetron and capacitor condition cannot be judged from a photograph."
  },
  Mobile: {
    name: "Smartphone / Mobile Handset",
    handling: "Remove SIM & SD memory cards, decouple Google/Apple iCloud account to avoid FRP lock, then factory reset.",
    disclaimer: "Visual appearance does not guarantee battery stability or account decoupling status."
  },
  Mouse: {
    name: "Optical / Laser Computer Mouse",
    handling: "Bundle USB cord with a twist tie. Remove dry cell batteries from battery compartment.",
    disclaimer: "Optical sensor and microswitch click longevity cannot be determined from photographs."
  },
  PCB: {
    name: "Printed Circuit Board (PCB Assembly)",
    handling: "Store in anti-static ESD shielding bag. Keep away from moisture and prevent shearing of surface-mount components.",
    disclaimer: "Micro-traces and multi-layer vias require multimeter probe diagnostics."
  },
  Player: {
    // TODO: change this name if "Player" in your dataset means something else
    name: "Media Player (DVD / Music Player)",
    handling: "Remove any disc, tape or memory card and unplug all cables. If it is a smart or streaming device, sign out of your accounts and reset it.",
    disclaimer: "Laser, motor and internal storage condition cannot be verified from a photograph."
  },
  Printer: {
    name: "Printer",
    handling: "Remove ink or toner cartridges and keep them in a sealed bag (they are recycled separately). Remove paper and unplug cables. If it has memory, reset it to factory settings.",
    disclaimer: "Residual toner powder and print-head condition cannot be assessed from a photograph."
  },
  Television: {
    name: "Television",
    handling: "Unplug it and cover the screen with cardboard or a blanket. Carry it upright with two people and never press on the panel. Never break or open the screen: older sets contain hazardous materials. Smart TVs: sign out of your accounts and reset.",
    disclaimer: "Panel, backlight and power-board condition require bench testing."
  },
  "Washing Machine": {
    name: "Washing Machine",
    handling: "Disconnect power and water, drain any leftover water, and tape the door shut. It is heavy: use two people or a trolley and keep it upright.",
    disclaimer: "Motor, drum bearing and control board condition cannot be verified from a photograph."
  }
};

// Used when the AI is not sure, or sends a label we don't know
const GENERIC_GUIDE = {
  name: "Uncategorized Electronic Device",
  handling: "Keep dry and intact. Our recycler intake team will manually inspect and categorize this item upon arrival.",
  disclaimer: "The AI was not confident about this image. Please check the category below."
};

/**
 * Shrinks big photos (phone cameras take 4000px images) so the upload is fast
 * and stays under the API's 5 MB limit. If anything goes wrong we just send the original.
 */
function resizeImage(file, maxSize = 1024) {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);

      canvas.toBlob(
        (blob) => resolve(blob ? new File([blob], "scan.jpg", { type: "image/jpeg" }) : file),
        "image/jpeg",
        0.9
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };

    img.src = url;
  });
}

/**
 * Sends the image to the AI API and returns the result for the AIScan page.
 * @param {File} file
 */
export async function analyzeDeviceImage(file) {
  const smallFile = await resizeImage(file);

  const formData = new FormData();
  formData.append("file", smallFile);

  // If the server takes longer than TIMEOUT_MS, we give up
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let data;
  try {
    // GOTCHA: do NOT set a Content-Type header yourself when sending FormData.
    // The browser adds it with the right boundary. Setting it manually breaks the upload.
    const res = await fetch(`${AI_URL}/classify`, {
      method: "POST",
      body: formData,
      signal: controller.signal
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(typeof err.detail === "string" ? err.detail : "AI scan failed. Please try again.");
    }

    data = await res.json();
  } catch (err) {
    if (err.name === "AbortError") {
      throw new Error("The AI service took too long to answer. Please try again.");
    }
    if (err instanceof TypeError) {
      // fetch throws a TypeError when it cannot reach the server at all
      throw new Error("Could not reach the AI service. Is it running?");
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }

  const guide = HANDLING_GUIDES[data.rawClass] || GENERIC_GUIDE;
  const lowConfidence = data.lowConfidence || !HANDLING_GUIDES[data.rawClass];

  return {
    // When the AI is not sure, don't pretend: use a generic name and category
    itemName: lowConfidence ? GENERIC_GUIDE.name : guide.name,
    category: lowConfidence ? "Other Electronics" : data.category,
    confidence: data.confidence,
    lowConfidence: lowConfidence,
    guess: guide.name, // the AI's best guess, shown in the "not sure" notice
    suggestedHandling: lowConfidence ? GENERIC_GUIDE.handling : guide.handling,
    safetyDisclaimer: lowConfidence ? GENERIC_GUIDE.disclaimer : guide.disclaimer,
    message: lowConfidence
      ? `Not sure (${data.confidence}%). Best guess: ${guide.name}.`
      : `Identified as "${guide.name}" with ${data.confidence}% confidence.`,
    isDemo: false,
    timestamp: new Date().toISOString()
  };
}


const RECO_URL =
  import.meta.env.VITE_RECO_API_URL || "http://localhost:8788";

const RECO_TIMEOUT_MS = 60000;

// Convert an image File into Base64
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const result = reader.result;

      if (typeof result !== "string" || !result.includes(",")) {
        reject(new Error("Could not process the image."));
        return;
      }

      resolve(result.split(",")[1]);
    };

    reader.onerror = () => {
      reject(new Error("Failed to read the uploaded image."));
    };

    reader.readAsDataURL(file);
  });
}

// RECO: Analyze visible physical condition independently
export async function analyzeRecoCondition(file) {
  if (!file) {
    throw new Error("No image provided for RECO analysis.");
  }

  // Reuse the existing image resizing function
  const smallFile = await resizeImage(file, 1024);

  if (!["image/jpeg", "image/png", "image/webp"].includes(smallFile.type)) {
    throw new Error("RECO supports JPEG, PNG and WEBP images.");
  }

  // Convert resized image to Base64
  const base64Image = await fileToBase64(smallFile);

  const controller = new AbortController();

  const timer = setTimeout(
    () => controller.abort(),
    RECO_TIMEOUT_MS
  );

  try {
    const response = await fetch(`${RECO_URL}/reco/inspect`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        image: base64Image,
        mimeType: smallFile.type
      }),
      signal: controller.signal
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data.success) {
      throw new Error(
        data.error || "RECO could not analyze the image."
      );
    }

    return data.assessment;

  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("RECO analysis timed out. Please try again.");
    }

    if (error instanceof TypeError) {
      throw new Error("Could not connect to the RECO server.");
    }

    throw error;

  } finally {
    clearTimeout(timer);
  }
}
