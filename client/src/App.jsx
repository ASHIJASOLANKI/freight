import { useState, useEffect, useRef } from "react";
import "./App.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

function App() {
  const [sessionId] = useState(
    () => crypto.randomUUID()
  );

  const [message, setMessage] = useState("");

  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hello! Welcome to Freight. How can I help you today?"
    }
  ]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const messagesEndRef = useRef(null);

  // Automatically scroll to the latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages, loading]);

  const sendMessage = async () => {
    const userMessage = message.trim();

    if (!userMessage() || loading) return;

    setError("");
    setMessage("");

    setMessages(prev => [
      ...prev,
      {
        sender: "user",
        text: userMessage
      }
    ]);

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/chat",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify({
            sessionId,
            message: userMessage
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to send message.");
      }

      setMessages(prev => [
        ...prev,
        {
          sender: "bot",
          text: data.reply
        }
      ]);

    } catch (error) {
      setMessages(prev => [
        ...prev,
        {
          sender: "bot",
          text: "Sorry, we're having trouble connecting. Please try again."
        }
      ]);

      console.error("Chat error:", error);

    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="app">

      <section className="chat-container">

        {/* Chat header */}
        <header className="chat-header">

          <div className="avatar">F</div>

          <div className="header-info">
            <h2>Freight</h2>
            <p>
              <span className="online-dot"></span>
              Assistance
            </p>
          </div>

        </header>

        <div className="chat-messages" aria-live="polite">

          {messages.map((msg, index) => (
            <div
              key={index}
              className={`message-row ${msg.sender}`}
            >
              <div className={`message ${msg.sender}`}>
                {msg.text}
              </div>
            </div>
          ))}

          {loading && (
            <div className="message-row bot">
              <div className="message bot typing">
                SmartSupport is typing...
              </div>
            </div>
          )}

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <div ref={messagesEndRef} />

        </div>

         {/* Message input */}
        <form
          className="chat-input"
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
        >

          <input
            type="text"
            placeholder="Type your message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") sendMessage();
            }
          }
            aria-label="Your message"
            disabled={loading}
          />

          <button
            type="submit"
            onClick={sendMessage}
            disabled={loading || !message.trim()}
          >
            Send
          </button>
          <footer className="chat-footer">
          Powered by Freight
          </footer>
         </form>

        </section>

      </main>

  
  );
}

export default App;