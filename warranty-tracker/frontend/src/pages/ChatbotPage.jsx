import React, { useState, useRef, useEffect } from "react";
import NavDash from "../components/NavDash";
import apiClient from '../api/apiClient';

const ChatbotPage = () => {
  const [query, setQuery] = useState(""); // stores user's question
  const [messages, setMessages] = useState([]); // chat history
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    const newMessages = [...messages, { role: "user", content: query, time: new Date().toISOString(), }]; // Adds the user's question to the chat
    setMessages(newMessages);
    setQuery("");
    setLoading(true);
    setIsTyping(true); 

    try {
      const res = await apiClient.post('/chatbot/query/', { query });
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: res.data.response || "No response.", time: new Date().toISOString() }
      ]);
    } catch (err) {
      console.error("Chatbot error:", err);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "❌ Error getting response.", time: new Date().toISOString() }
      ]);
    }

    setLoading(false);
    setIsTyping(false);
  };

  return (
    <div className="container py-3">
      <NavDash />
      <h3 className="text-center text-dark mb-3">🤖 Smart Warranty Assistant</h3>

      <div className="chat-window border rounded shadow-sm p-3 mb-3" style={{ height: "400px", overflowY: "auto" }}>
        {messages.map((msg, idx) => (
          <div key={idx} className={`mb-2 d-flex ${msg.role === "user" ? "justify-content-end" : "justify-content-start"}`}>
            {msg.role !== "user" && (
              <i className="bi bi-robot fs-4 me-2 text-dark"></i>
            )}

            <span
              className={`px-3 py-2 rounded text-white ${msg.role === "user" ? "bg-success" : "bg-dark"}`}
              style={{
                maxWidth: "75%",
                display: "inline-block",
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
                textAlign: "left",
              }}
              
            >
              {msg.content}
                <div className={`d-flex justify-content-end`}>
                  <div className="text-light small mt-1">
                    {new Date(msg.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
            </span>

              {/* For user icon to come on th e right of the users message so add it after the message has been printed */}
            {msg.role === "user" && (
              <i className="bi bi-person-circle fs-4 ms-2 text-success"></i>
            )}
          </div>
        ))}
        <div ref={chatEndRef} />
        {isTyping && (
          <div className="d-flex justify-content-start">
            <i className="bi bi-robot fs-4 me-2 text-dark"></i>
            <span
              className="px-3 py-2 rounded bg-secondary text-white"
              style={{
                fontStyle: "italic",
                maxWidth: "75%",
                display: "inline-block",
              }}
            >
              Typing...
            </span>
          </div>
        )}
      </div>

      <form onSubmit={handleSend} className="d-flex">
        <input
          className="form-control me-2"
          type="text"
          placeholder="Ask about your warranty..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button className="btn btn-success" type="submit" disabled={loading}>
          {loading ? "..." : "Send"}
        </button>
      </form>
    </div>
  );
};

export default ChatbotPage;
