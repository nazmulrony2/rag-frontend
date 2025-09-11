"use client";

import { useState, useRef, useEffect } from "react";
import { ClipLoader } from "react-spinners";

interface Message {
  role: "user" | "assistant";
  content: string;
  sources?: string[];
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage: Message = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);
    setError("");

    try {
      const res = await fetch("http://localhost:8000/rag", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [...messages, userMessage] }),  // Send full history
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Something went wrong");

      const assistantMessage: Message = {
        role: "assistant",
        content: data.answer,
        sources: data.sources,
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container" style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
      <h1 className="title">ChatGPT-Like RAG App</h1>
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "10px",
          border: "1px solid #ccc",
          borderRadius: "4px",
          backgroundColor: "#f9f9f9",
        }}
      >
        {messages.map((msg, index) => (
          <div
            key={index}
            style={{
              marginBottom: "10px",
              textAlign: msg.role === "user" ? "right" : "left",
              maxWidth: "80%",
              marginLeft: msg.role === "user" ? "auto" : "0",
            }}
          >
            <div
              style={{
                padding: "10px",
                borderRadius: "10px",
                backgroundColor: msg.role === "user" ? "#0070f3" : "#e0e0e0",
                color: msg.role === "user" ? "white" : "black",
              }}
            >
              {msg.content}
            </div>
            {msg.sources && (
              <div style={{ fontSize: "0.8em", color: "#666", marginTop: "5px" }}>
                Sources: {msg.sources.join(", ")}
              </div>
            )}
          </div>
        ))}
        {isLoading && <ClipLoader size={20} color="#0070f3" />}
        <div ref={messagesEndRef} />
      </div>
      {error && <p className="error">{error}</p>}
      <form onSubmit={handleSubmit} style={{ display: "flex", marginTop: "10px" }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
          disabled={isLoading}
          className="input"
          style={{ flex: 1, marginRight: "10px" }}
        />
        <button type="submit" disabled={isLoading} className="button">
          Send
        </button>
      </form>
    </div>
  );
}