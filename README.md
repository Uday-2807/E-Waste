# EcoLoop – AI-Powered E-Waste Management Platform

EcoLoop is a web-based e-waste management platform designed to make responsible electronic waste disposal easier. It combines AI-powered device identification, physical condition assessment, and a guided pickup-request experience.

**Working Wesbite Link** - https://ecoloop-263.vercel.app/

## 🚀 Key Features

- **AI Device Scanner:** Identifies electronic devices from uploaded images.
- **RECO Condition Analysis:** Independently analyzes the visible physical condition of electronic devices.
- **Camera Integration:** Capture device images directly through the browser.
- **Image Upload:** Upload images or drag and drop them into the scanner.
- **Condition Classification:** Classifies visible physical condition into five levels.
- **Handling Guidance:** Provides relevant handling information for scanned devices.
- **Pickup Integration:** Allows users to review device details and continue to the pickup workflow.

## 🤖 AI Device Scanner

The AI Device Scanner identifies electronic devices using image-based AI analysis.

It provides:

- Recognized device name.
- Device category.
- Prediction confidence.
- Suggested handling instructions.
- Editable device information before proceeding to pickup.

## ✨ RECO – Physical Condition Analysis

RECO is an independent visual condition assessment system integrated into the AI Scanner.

It analyzes the same uploaded or captured image used by the primary AI scanner.

RECO focuses exclusively on visible external physical damage, including:

- Scratches and surface marks.
- Cracks and broken casing.
- Dents and structural damage.
- Corrosion and rust.
- Missing or damaged external components.

### Condition Classification

RECO classifies devices into five condition levels:

| Condition | Description                                                                |
| --------- | -------------------------------------------------------------------------- |
| Excellent | No significant visible physical damage.                                    |
| Good      | Minor cosmetic wear, such as light scratches or surface marks.             |
| Fair      | Noticeable cosmetic damage, moderate dents, or limited cracking.           |
| Poor      | Significant physical damage, such as major cracks or broken casing.        |
| Critical  | Extreme physical destruction, extensive shattering, or missing components. |

### RECO Analysis Output

Each assessment provides:

- Identified device type.
- Overall physical condition.
- Condition summary.
- List of visible physical observations.

**Important:** RECO performs visual assessment only. It cannot verify internal hardware health, electrical safety, or device functionality from an image.

## 🏗️ AI Scanning Workflow

1. User uploads an image or captures a photo using the camera.
2. The selected image is sent to two independent analysis workflows.
3. The primary AI scanner identifies the electronic device.
4. RECO analyzes its visible physical condition.
5. Both results are displayed to the user.
6. The user reviews and edits the recognized device details.
7. The user proceeds to the pickup workflow.

The primary AI scanner and RECO operate independently. A RECO analysis failure should not prevent the primary scanner from working.

## 🛠️ Technology Stack

| Technology         | Purpose                                |
| ------------------ | -------------------------------------- |
| React              | Frontend user interface                |
| Vite               | Frontend development and build tooling |
| JavaScript         | Application logic                      |
| CSS                | Styling and responsive layouts         |
| Node.js            | Backend runtime                        |
| Express.js         | Backend API                            |
| Google Gemini API  | RECO visual condition analysis         |
| Browser Media APIs | Camera access and image capture        |
| Git & GitHub       | Version control                        |

## 📁 Important Project Files

```text
src/
├── pages/
│   └── AIScan.jsx
├── services/
│   └── aiservice.js
└── styles/
    └── scan.css

server/
└── chat-server.mjs
```

### File Responsibilities

- `AIScan.jsx` – Handles image uploads, camera capture, AI scanning, and RECO result display.
- `aiservice.js` – Handles communication with the AI analysis services.
- `scan.css` – Contains scanner and RECO interface styling.
- `chat-server.mjs` – Implements the RECO backend endpoint and Gemini integration.

## ⚙️ Getting Started

### Prerequisites

- Node.js
- npm
- Git
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd <YOUR_PROJECT_FOLDER>
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create the required `.env` files and configure the environment variables used by the application.

Frontend example:

```env
VITE_RECO_API_URL=http://localhost:8788
```

If the primary AI scanner uses a separate API URL, configure that variable as defined in `aiservice.js`.

Backend example, if the server reads `GEMINI_API_KEY`:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Never expose private API keys in frontend code.

### 4. Start the Frontend

```bash
npm run dev
```

### 5. Start the RECO Backend

From the project root:

```bash
node server/chat-server.mjs
```

The RECO backend runs locally at:

```text
http://localhost:8788 
```

Keep the frontend and backend running in separate terminals during development.

## 🔌 RECO API

### POST `/reco/inspect`

This endpoint receives an image and performs visual physical condition analysis using Gemini.

**Request body:**

```json
{
  "image": "<base64-encoded-image>",
  "mimeType": "image/jpeg"
}
```

**Successful response example:**

```json
{
  "success": true,
  "assessment": {
    "deviceType": "Computer mouse",
    "condition": "Good",
    "summary": "The device has minor visible cosmetic wear.",
    "observations": [
      "A few light scratches are visible.",
      "The external casing appears intact."
    ]
  }
}
```

The example illustrates the response structure; actual results depend on the submitted image.

## 🧪 Testing Checklist

### AI Scanner

- Upload a valid device image.
- Verify device identification.
- Verify the predicted category and confidence.
- Confirm handling guidance is displayed.
- Test editing device details.
- Verify navigation to the pickup workflow.

### Camera

- Grant browser camera permission.
- Open the camera and verify the live preview.
- Capture a device image.
- Confirm the captured image is analyzed.
- Verify the camera stops when closed.

### RECO

- Test a device in excellent condition.
- Test a device with minor scratches.
- Test a device with moderate cosmetic damage.
- Test a device with significant structural damage.
- Test a severely damaged device.
- Verify condition summaries and observations.
- Confirm RECO failures do not interrupt the primary scanner.

## 🔐 Security Considerations

- Keep API keys and credentials on the backend.
- Never commit `.env` files.
- Validate image types and payload sizes.
- Configure CORS for trusted frontend origins.
- Use HTTPS in production.
- Avoid exposing private credentials in logs or frontend code.

Recommended `.gitignore` entries:

```gitignore
node_modules/
.env
.env.*
!.env.example
dist/
```

## ⚠️ Known Limitations

- RECO can assess only visible physical damage.
- Image quality, lighting, and camera angle can affect results.
- AI-generated assessments may contain inaccuracies.
- Visual condition does not establish internal hardware functionality.
- Results should be reviewed by users rather than treated as certified inspections.

## 🔮 Future Enhancements

- Improved image-quality validation.
- More accurate condition classification through labelled datasets.
- Better handling of uncertain visual assessments.
- Production monitoring and API rate limiting.
- Further development of RECO into a role-aware operational assistant.
- Enhanced pickup tracking and operational analytics.

## 🤝 Contributing

1. Create a branch for your changes.
2. Keep modifications scoped to the relevant feature.
3. Test changes locally.
4. Do not commit secrets or credentials.
5. Submit a pull request describing the changes.


