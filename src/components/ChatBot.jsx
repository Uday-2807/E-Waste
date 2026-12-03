import React, { useState } from "react";
import { Bot, X, Send } from "lucide-react";
import { askChatbot } from "../services/chatService";
import "../styles/chatbot.css";

export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "bot",
      text: "Hi! I'm Reco, your EcoLoop assistant. Ask me anything about recycling e-waste.",
    },
  ]);

  async function handleSend() {
    const question = input.trim();
    if (question === "" || loading) return;

    const newMessages = [...messages, { role: "user", text: question }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const reply = await askChatbot(newMessages);
      setMessages((old) => [...old, { role: "bot", text: reply }]);
    } catch (err) {
      console.log(err);
      setMessages((old) => [
        ...old,
        {
          role: "bot",
          text: "Sorry, I could not reach the chat server. Is it running?",
        },
      ]);
    }

    setLoading(false);
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") {
      handleSend();
    }
  }

  return (
    <div className="chatbot-wrapper">
      {isOpen && (
        <div className="chatbot-window">
          <div className="chatbot-header">
            <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Bot size={20} />
              Reco
            </span>
            <button className="chatbot-close" onClick={() => setIsOpen(false)}>
              <X size={18} />
            </button>
          </div>

          <div className="chatbot-messages">
            {messages.map((msg, index) => (
              <div key={index} className={"chatbot-msg " + msg.role}>
                {msg.text}
              </div>
            ))}
            {loading && <div className="chatbot-msg bot">Typing...</div>}
          </div>

          <div className="chatbot-input-row">
            <input
              type="text"
              placeholder="Ask Reco about e-waste..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button className="chatbot-send" onClick={handleSend}>
              <Send size={18} />
            </button>
          </div>
        </div>
      )}

      {!isOpen && (
        <div className="chatbot-bubble" onClick={() => setIsOpen(true)}>
          Ask RECO
        </div>
      )}

      <button className="chatbot-toggle" onClick={() => setIsOpen(!isOpen)}>
        {isOpen ? <X size={24} /> : <Bot size={28} />}
      </button>
    </div>
  );
}