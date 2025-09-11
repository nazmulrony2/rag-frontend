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
     const [isSidebarOpen, setIsSidebarOpen] = useState(true);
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
           body: JSON.stringify({ messages: [...messages, userMessage] }),
         });

         const data = await res.json();
         if (!res.ok) throw new Error(data.detail || "Something went wrong");

         const assistantMessage: Message = {
           role: "assistant",
           content: data.answer,
           sources: data.sources, // Keep for backend, not displayed
         };
         setMessages((prev) => [...prev, assistantMessage]);
       } catch (err: any) {
         setError(err.message);
       } finally {
         setIsLoading(false);
       }
     };

     return (
       <div className="container">
         <div className={`sidebar ${isSidebarOpen ? "" : "sidebar-hidden"}`}>
           <h2>Chat History</h2>
           {messages.length === 0 ? (
             <p>No history yet.</p>
           ) : (
             messages.map((msg, index) => (
               <div key={index} className="history-item">
                 <p><strong>{msg.role === "user" ? "You" : "Assistant"}:</strong> {msg.content}</p>
               </div>
             ))
           )}
         </div>
         <button
           className="sidebar-toggle"
           onClick={() => setIsSidebarOpen(!isSidebarOpen)}
         >
           {isSidebarOpen ? "Hide Sidebar" : "Show Sidebar"}
         </button>
         <div className="main-content">
           <h1 className="title">ChatGPT-Like RAG App</h1>
           <div className="chat-container">
             {messages.map((msg, index) => (
               <div
                 key={index}
                 className={`chat-bubble ${msg.role === "user" ? "user-bubble" : "assistant-bubble"}`}
               >
                 {msg.content}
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
             <button
               onClick={() => setMessages([])}
               className="button"
               style={{ marginLeft: "10px" }}
             >
               Clear Chat
             </button>
           </form>
         </div>
       </div>
     );
   }