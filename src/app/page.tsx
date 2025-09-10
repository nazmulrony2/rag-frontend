"use client";

import { useState } from "react";
import { ClipLoader } from "react-spinners";

export default function Home() {
  const [question, setQuestion] = useState("");
  const [response, setResponse] = useState({ answer: "", sources: [] });
  const [history, setHistory] = useState([]); // New state for history
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setResponse({ answer: "", sources: [] });

    try {
      const res = await fetch("http://localhost:8000/rag", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Something went wrong");
      setResponse(data);
      setHistory([...history, { question, ...data }]); // Add to history
      setQuestion("");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container">
      <h1 className="title">Simple Q&A RAG App</h1>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a question..."
          disabled={isLoading}
          className="input"
        />
        <button type="submit" disabled={isLoading} className="button">
          {isLoading ? <ClipLoader size={20} color="white" /> : "Ask"}
        </button>
      </form>
      {error && <p className="error">{error}</p>}
      {response.answer && (
        <div className="answer-box">
          <h2>Answer:</h2>
          <p>{response.answer}</p>
          <h3>Sources:</h3>
          <ul>
            {response.sources.map((source, index) => (
              <li key={index}>{source}</li>
            ))}
          </ul>
        </div>
      )}
      {history.length > 0 && (
        <div className="answer-box">
          <h2>History:</h2>
          {history.map((item, index) => (
            <div key={index} style={{ marginBottom: "10px" }}>
              <p><strong>Question:</strong> {item.question}</p>
              <p><strong>Answer:</strong> {item.answer}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}