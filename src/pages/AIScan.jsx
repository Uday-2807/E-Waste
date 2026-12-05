
import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  UploadCloud,
  Camera,
  ScanLine,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  RotateCcw,
  Sparkles,
  Info,
} from "lucide-react";
import PageContainer from "../components/PageContainer";
import SectionHeading from "../components/SectionHeading";
import { ITEM_CATEGORIES } from "../data/samplePickups";
import "../styles/scan.css";
import {
  analyzeDeviceImage,
  analyzeRecoCondition,
} from "../services/aiservice";

export default function AIScan() {
  const navigate = useNavigate();

  // State
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);

  // RECO physical condition analysis
  const [recoResult, setRecoResult] = useState(null);
  const [isRecoAnalyzing, setIsRecoAnalyzing] = useState(false);
  const [recoError, setRecoError] = useState(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState(null);

  // Editable fields after prediction
  const [itemName, setItemName] = useState("");
  const [category, setCategory] = useState("Laptop");
  const [condition, setCondition] = useState("Non-functional / For Scrap");

  // Camera refs
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  // Attach camera stream after React renders the video element
  useEffect(() => {
    if (!cameraActive || !videoRef.current || !streamRef.current) {
      return;
    }

    const video = videoRef.current;

    video.srcObject = streamRef.current;

    video.play().catch((error) => {
      console.error("Camera preview error:", error);
      setCameraError("Unable to start camera preview.");
    });

    return () => {
      video.pause();
      video.srcObject = null;
    };
  }, [cameraActive]);

  // Revoke old image preview URLs
  useEffect(() => {
    return () => {
      if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl);
      }
    };
  }, [imagePreviewUrl]);

  // Stop camera tracks when component unmounts
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  // Shared file processor
  const processImageFile = (file) => {
    if (!file) return;

    const isImage =
      file.type.startsWith("image/") ||
      /\.(jpe?g|png|webp|gif|bmp)$/i.test(file.name || "");

    if (!isImage) {
      setUploadError("Please upload a valid image file (JPG, PNG, or WEBP).");
      return;
    }

    setUploadError(null);
    setCameraError(null);

    stopCamera();

    const objectUrl = URL.createObjectURL(file);

    setSelectedFile(file);
    setImagePreviewUrl(objectUrl);
    setScanResult(null);

    // Run both analyses independently
    runScanAnalysis(file);
    runRecoAnalysis(file);
  };

  // Handle file input selection
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    processImageFile(file);
    e.target.value = "";
  };

  // Drag and drop
  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = "copy";
    }

    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!e.currentTarget.contains(e.relatedTarget)) {
      setIsDragging(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer?.files?.[0];
    processImageFile(file);
  };

  // Existing AI device classification
  const runScanAnalysis = async (file) => {
    setIsScanning(true);
    setScanResult(null);
    setUploadError(null);

    try {
      const result = await analyzeDeviceImage(file);

      setScanResult(result);
      setItemName(result.itemName);
      setCategory(result.category);
    } catch (err) {
      console.error("AI Scan failure:", err);
      setUploadError(err.message || "AI scan failed. Please try again.");
    } finally {
      setIsScanning(false);
    }
  };

  // RECO physical condition analysis
  const runRecoAnalysis = async (file) => {
    setIsRecoAnalyzing(true);
    setRecoResult(null);
    setRecoError(null);

    try {
      const result = await analyzeRecoCondition(file);
      setRecoResult(result);
    } catch (error) {
      console.error("RECO analysis error:", error);
      setRecoError(error.message || "RECO analysis failed.");
    } finally {
      setIsRecoAnalyzing(false);
    }
  };

  // Start Camera
  const startCamera = async () => {
    setCameraError(null);
    setScanResult(null);

    setRecoResult(null);
    setRecoError(null);
    setIsRecoAnalyzing(false);

    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }

    setImagePreviewUrl(null);
    setSelectedFile(null);

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Camera API is not supported.");
      }

      // Stop any previously active stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      streamRef.current = stream;

      // React renders the video before the stream is attached
      setCameraActive(true);
    } catch (err) {
      console.error("Camera initialization error:", err);

      setCameraError(
        "Unable to start camera. Please check your camera device and permissions."
      );

      setCameraActive(false);
    }
  };

  // Capture Photo from Camera
  const capturePhoto = () => {
    const video = videoRef.current;

    if (!video || video.readyState < 2 || !video.videoWidth) {
      setCameraError("Camera is not ready yet. Please wait and try again.");
      return;
    }

    const canvas = document.createElement("canvas");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");

    if (!ctx) {
      setCameraError("Unable to capture the camera image.");
      return;
    }

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setCameraError("Photo capture failed. Please try again.");
          return;
        }

        const file = new File([blob], "camera-capture.jpg", {
          type: "image/jpeg",
        });

        const previewUrl = URL.createObjectURL(file);

        stopCamera();

        setSelectedFile(file);
        setImagePreviewUrl(previewUrl);
        setCameraError(null);

        // Run both analyses
        runScanAnalysis(file);
        runRecoAnalysis(file);
      },
      "image/jpeg",
      0.92
    );
  };

  // Stop Camera
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    setCameraActive(false);
  };

  // Reset Scanner
  const resetScanner = () => {
    stopCamera();

    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }

    setSelectedFile(null);
    setImagePreviewUrl(null);
    setScanResult(null);
    setUploadError(null);
    setCameraError(null);
    setItemName("");

    setRecoResult(null);
    setIsRecoAnalyzing(false);
    setRecoError(null);
  };

  // Continue to Pickup Page
  const handleContinueToPickup = () => {
    const payload = {
      itemName:
        itemName.trim() || scanResult?.itemName || "Scanned Electronic Device",
      category: category,
      condition: condition,
      fromScan: true,
    };

    try {
      sessionStorage.setItem("ecoloop_scan_prefill", JSON.stringify(payload));
    } catch (e) {
      console.warn(e);
    }

    navigate("/pickup", { state: { scannedItem: payload } });
  };

  return (
    <PageContainer>
      <div className="scan-container">
        <SectionHeading
          title="AI Device Scanner"
          subtitle="Identify your electronics, receive safe handling guidance, and set up your doorstep pickup dispatch."
          center
        />

        <div className="scan-layout">
          {/* EXISTING AI SCANNER */}
          <div className="scan-card">
            {/* Top Options Bar */}
            <div className="scan-options-row">
              <button
                onClick={() => {
                  if (cameraActive) stopCamera();
                  document.getElementById("file-upload-input")?.click();
                }}
                className="btn btn-outline"
              >
                <UploadCloud size={18} />
                <span>Upload Photo</span>
              </button>

              <button
                onClick={cameraActive ? stopCamera : startCamera}
                className={`btn ${cameraActive ? "btn-danger" : "btn-secondary"}`}
              >
                <Camera size={18} />
                <span>{cameraActive ? "Close Camera" : "Open Camera"}</span>
              </button>

              {(imagePreviewUrl || scanResult) && (
                <button
                  onClick={resetScanner}
                  className="btn btn-outline"
                  style={{ marginLeft: "auto" }}
                >
                  <RotateCcw size={16} />
                  <span>Reset</span>
                </button>
              )}
            </div>

            {/* Camera / Upload Error */}
            {(cameraError || uploadError) && (
              <div
                className="ai-safety-disclaimer"
                style={{
                  backgroundColor: "#FEE2E2",
                  borderColor: "#F87171",
                  color: "#991B1B",
                }}
              >
                <AlertTriangle size={18} style={{ flexShrink: 0 }} />
                <div>{cameraError || uploadError}</div>
              </div>
            )}

            {/* Live Camera View */}
            {cameraActive && (
              <div className="camera-view-container">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="camera-video"
                />

                <div className="camera-controls">
                  <button
                    onClick={capturePhoto}
                    className="btn btn-primary btn-lg"
                  >
                    <Camera size={20} />
                    <span>Snap Photo & Scan</span>
                  </button>

                  <button
                    onClick={stopCamera}
                    className="btn btn-outline"
                    style={{ backgroundColor: "#ffffff" }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Hidden File Input */}
            <input
              id="file-upload-input"
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={handleFileChange}
            />

            {/* Upload Dropzone */}
            {!imagePreviewUrl && !cameraActive && (
              <div
                className={`upload-dropzone ${isDragging ? "dragging" : ""}`}
                role="button"
                tabIndex={0}
                onClick={() =>
                  document.getElementById("file-upload-input")?.click()
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    document.getElementById("file-upload-input")?.click();
                  }
                }}
                onDragEnter={handleDragEnter}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <div className="dropzone-icon">
                  <ScanLine size={30} />
                </div>

                <div>
                  <div className="dropzone-title">
                    {isDragging
                      ? "Drop device image to scan"
                      : "Click to upload or drag an image here"}
                  </div>

                  <div className="dropzone-subtitle">
                    JPG, PNG or WEBP. Works best with phones, keyboards, mice,
                    batteries, circuit boards, printers, TVs, microwaves and
                    washing machines
                  </div>
                </div>

                <span className="badge-demo">
                  <Sparkles size={12} />
                  <span>AI-Powered Detection</span>
                </span>
              </div>
            )}

            {/* Image Preview */}
            {imagePreviewUrl && (
              <div className="preview-container">
                <img
                  src={imagePreviewUrl}
                  alt="Uploaded Device Preview"
                  className="preview-image"
                />

                {isScanning && (
                  <div className="scanning-overlay">
                    <div className="scan-laser-line" />
                    <div className="scan-targeting-corner corner-tl" />
                    <div className="scan-targeting-corner corner-tr" />
                    <div className="scan-targeting-corner corner-bl" />
                    <div className="scan-targeting-corner corner-br" />
                  </div>
                )}
              </div>
            )}

            {/* Scanning Progress */}
            {isScanning && (
              <div style={{ textAlign: "center", padding: "1.5rem 0" }}>
                <div className="spinner" style={{ margin: "0 auto 1rem" }} />

                <p style={{ fontWeight: 600, color: "var(--color-dark)" }}>
                  Extracting visual features & computing classification scores...
                </p>

                <p
                  style={{
                    fontSize: "0.85rem",
                    color: "var(--color-text-muted)",
                  }}
                >
                  Evaluating device footprint, ports, and chassis contours
                </p>
              </div>
            )}

            {/* Existing AI Result Panel */}
            {scanResult && !isScanning && (
              <div className="ai-results-panel">
                <div className="ai-header-badge">
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                    }}
                  >
                    <CheckCircle
                      size={20}
                      style={{ color: "var(--color-primary)" }}
                    />

                    <h3
                      style={{
                        fontSize: "1.15rem",
                        color: "var(--color-dark)",
                      }}
                    >
                      AI Scan Prediction Ready
                    </h3>

                    {scanResult.isDemo && (
                      <span className="badge-demo">Demo AI Model</span>
                    )}
                  </div>

                  <div className="ai-confidence-pill">
                    <Sparkles size={14} />
                    <span>Confidence: {scanResult.confidence}%</span>
                  </div>
                </div>

                {/* Recognized Device */}
                <div
                  style={{
                    marginTop: "0.75rem",
                    marginBottom: "1.25rem",
                    padding: "0.85rem 1rem",
                    background: "#F0FDF4",
                    border: "1px solid #BBF7D0",
                    borderRadius: "10px",
                  }}
                >
                  <div
                    style={{
                      fontSize: "0.8rem",
                      color: "#64748B",
                      fontWeight: 600,
                      letterSpacing: "0.04em",
                    }}
                  >
                    RECOGNIZED DEVICE
                  </div>

                  <div
                    style={{
                      fontSize: "1.1rem",
                      fontWeight: 700,
                      color: "#14532D",
                      marginTop: "0.25rem",
                    }}
                  >
                    {itemName || "Unknown Device"}
                  </div>
                </div>

                {scanResult.lowConfidence && (
                  <div
                    className="ai-safety-disclaimer"
                    style={{
                      backgroundColor: "#FEF3C7",
                      borderColor: "#FCD34D",
                      color: "#92400E",
                    }}
                  >
                    <AlertTriangle size={18} style={{ flexShrink: 0 }} />

                    <div>
                      I'm not very sure about this one. My best guess is{" "}
                      <strong>{scanResult.guess}</strong> (
                      {scanResult.confidence}%).
                      Please check the category below.
                    </div>
                  </div>
                )}

                {/* Handling Advice */}
                <div className="handling-advice-box">
                  <div className="handling-title">
                    <Info size={16} />
                    <span>Recommended Handling & Preparation</span>
                  </div>

                  <div>{scanResult.suggestedHandling}</div>

                  <div style={{ marginTop: "0.5rem", fontSize: "0.85rem" }}>
                    Always remove loose batteries and tape their terminals before
                    pickup.
                  </div>
                </div>

                {/* Safety Disclaimer */}
                <div className="ai-safety-disclaimer">
                  <AlertTriangle size={18} style={{ flexShrink: 0 }} />

                  <div>
                    <strong>Academic Disclaimer:</strong>{" "}
                    {scanResult.safetyDisclaimer}
                  </div>
                </div>

                {/* Editable Form */}
                <div style={{ marginBottom: "1rem" }}>
                  <h4
                    style={{
                      fontSize: "0.95rem",
                      marginBottom: "0.5rem",
                      color: "var(--color-dark)",
                    }}
                  >
                    Review & Confirm Hardware Details
                  </h4>

                  <p
                    style={{
                      fontSize: "0.85rem",
                      color: "var(--color-text-secondary)",
                      marginBottom: "1rem",
                    }}
                  >
                    You can modify the recognized category or specify the exact
                    brand/model before scheduling collection.
                  </p>
                </div>

                <div className="form-grid-scan">
                  <div className="input-field-group">
                    <label className="input-label">
                      Recognized Device Name
                    </label>

                    <input
                      type="text"
                      value={itemName}
                      onChange={(e) => setItemName(e.target.value)}
                      className="input-control"
                      placeholder="e.g. Dell Inspiron 15"
                    />
                  </div>

                  <div className="input-field-group">
                    <label className="input-label">Confirmed Category</label>

                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="input-control"
                    >
                      {ITEM_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="input-field-group">
                    <label className="input-label">Hardware Condition</label>

                    <select
                      value={condition}
                      onChange={(e) => setCondition(e.target.value)}
                      className="input-control"
                    >
                      <option value="Non-functional / For Scrap">
                        Non-functional / For Scrap
                      </option>

                      <option value="Powers on / Partially Working">
                        Powers on / Partially Working
                      </option>

                      <option value="Functional / Cosmetic Wear">
                        Functional / Cosmetic Wear
                      </option>

                      <option value="Untested / Salvaged Parts">
                        Untested / Salvaged Parts
                      </option>
                    </select>
                  </div>
                </div>

                {/* Continue Button */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: "1rem",
                    marginTop: "1.5rem",
                  }}
                >
                  <button
                    type="button"
                    onClick={handleContinueToPickup}
                    className="btn btn-primary btn-lg"
                  >
                    <span>Continue to Pickup Form</span>
                    <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* RECO CONDITION PANEL */}
          <aside className="reco-panel">
            <div className="reco-panel-header">
              <div>
                <h3>RECO Condition Analysis</h3>
                <p>Independent visual condition assessment</p>
              </div>

              <Sparkles size={20} />
            </div>

            {!selectedFile && (
              <div className="reco-empty">
                <ScanLine size={32} />
                <p>
                  Upload or capture a device image to begin condition analysis.
                </p>
              </div>
            )}

            {isRecoAnalyzing && (
              <div className="reco-loading">
                <div className="spinner" />
                <p>Analysing physical condition...</p>
              </div>
            )}

            {recoError && (
              <div className="reco-error">
                <AlertTriangle size={18} />
                <p>{recoError}</p>
              </div>
            )}

            {recoResult && !isRecoAnalyzing && (
              <div className="reco-results">
                {recoResult.deviceType && (
                  <div className="reco-device-type">
                    {recoResult.deviceType}
                  </div>
                )}

                <div className="reco-condition">
                  <span>Overall Condition</span>
                  <strong>
                    {recoResult.condition || "Not determined"}
                  </strong>
                </div>

                {recoResult.summary && (
                  <div className="reco-summary">
                    <h4>Condition Summary</h4>
                    <p>{recoResult.summary}</p>
                  </div>
                )}

                {Array.isArray(recoResult.observations) &&
                  recoResult.observations.length > 0 && (
                    <div className="reco-observations">
                      <h4>Visible Observations</h4>
                      <ul>
                        {recoResult.observations.map((observation, index) => (
                          <li key={index}>{observation}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                {typeof recoResult.observations === "string" &&
                  recoResult.observations && (
                    <div className="reco-observations">
                      <h4>Visible Observations</h4>
                      <p>{recoResult.observations}</p>
                    </div>
                  )}
              </div>
            )}
          </aside>
        </div>
      </div>
    </PageContainer>
  );
}
