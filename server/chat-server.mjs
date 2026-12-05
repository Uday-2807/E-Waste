import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
app.use(
    cors({
        origin: [
            "http://localhost:3000",
            "http://localhost:3001",
            "http://localhost:3002",
        ],
    })
);
app.use(express.json());

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// If the first model is busy, the server tries the next one.
// Use the exact model names shown in Google AI Studio.
const MODELS = [
  "gemini-3.8-flash",
  "gemini-3.7-flash",
  "gemini-3.5-flash-lite",
  "gemini-2.5-flash-lite",
];

const SYSTEM_PROMPT =
    "You are Reco, the EcoLoop assistant. You help people with e-waste recycling, " +
    "safe handling of batteries and electronics, wiping personal data, and " +
    "booking pickups on EcoLoop. Keep answers short and simple. " +
    "If a question is not about these topics, politely say you can only help with e-waste."+
    "Reply in the language the user writes in";

app.get("/", (req, res) => {
    res.send("Chat server is running!");
});

app.post("/chat", async (req, res) => {
    const history = req.body.messages;

    if (!history || history.length === 0) {
        return res.status(400).json({ error: "No messages sent." });
    }

    // keep only the last 10 messages so requests stay small
    const recent = history.slice(-10);

    // convert our format into the format Gemini expects
    const contents = [];
    for (let i = 0; i < recent.length; i++) {
        const msg = recent[i];

        // skip bot messages at the very start (like the greeting)
        if (msg.role === "bot" && contents.length === 0) {
            continue;
        }

        let role = "user";
        if (msg.role === "bot") {
            role = "model";
        }

        contents.push({ role: role, parts: [{ text: msg.text }] });
    }

    // try each model until one works
    let reply = null;

    for (let i = 0; i < MODELS.length; i++) {
        try {
            const response = await ai.models.generateContent({
                model: MODELS[i],
                contents: contents,
                config: { systemInstruction: SYSTEM_PROMPT },
            });
            reply = response.text;
            break;
        } catch (err) {
            console.log("Model " + MODELS[i] + " failed. Status:", err.status);
        }
    }

    if (reply === null) {
        return res.status(500).json({ error: "All models are busy. Try again." });
    }

    res.json({ reply: reply });
});

app.listen(8788, () => {
    console.log("Chat server running on http://localhost:8788");
});