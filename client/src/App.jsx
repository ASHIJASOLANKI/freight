import { useState } from "react";
import "./App.css";

function App() {
  const [sessionId] = useState(
    () => crypto.randomUUID()
  );

  const [message, setMessage] = useState("");

  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hello! Welcome to SmartSupport. How can I help you today?"
    }
  ]);

  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!message.trim() || loading) return;

    const userMessage = message.trim();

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
        throw new Error(data.error || "Request failed");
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

      console.error(error);

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">

      <div className="chat-container">

        <div className="chat-header">
          <div className="avatar">S</div>

          <div>
            <h2>SmartSupport</h2>
            <p>Online | Customer Assistance</p>
          </div>
        </div>

        <div className="chat-messages">

          {messages.map((msg, index) => (
            <div
              key={index}
              className={`message ${msg.sender}`}
            >
              {msg.text}
            </div>
          ))}

          {loading && (
            <div className="message bot">
              Typing...
            </div>
          )}

        </div>

        <div className="chat-input">

          <input
            type="text"
            placeholder="Type your message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") sendMessage();
            }}
            disabled={loading}
          />

          <button
            onClick={sendMessage}
            disabled={loading || !message.trim()}
          >
            Send
          </button>

        </div>

      </div>

    </div>
  );
}

export default App;