import React, { useState } from "react";

export default function TelegramClientsGrid({ clients }) {
  const visibleClients = clients.slice(0, 8); // 2 rows × 4 columns
  const [messagesMap, setMessagesMap] = useState({}); // store messages per client

  const handleSendMessage = (clientId, text) => {
    if (!text.trim()) return;

    setMessagesMap(prev => ({
      ...prev,
      [clientId]: [...(prev[clientId] || []), { sender: "me", text }]
    }));
  };

  return (
    <div>
      {/* INLINE CSS */}
      <style>{`
        .clients-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
          padding: 20px;
        }

        .client-card {
          border: 1px solid #d4d4d4;
          border-radius: 10px;
          padding: 12px;
          background: #ffffff;
          display: flex;
          flex-direction: column;
          height: 260px;
        }

        .client-header {
          font-size: 14px;
          margin-bottom: 10px;
          border-bottom: 1px solid #eee;
          padding-bottom: 6px;
        }

        .messages-area {
          flex: 1;
          overflow-y: auto;
          border: 1px solid #ddd;
          border-radius: 6px;
          padding: 8px;
          margin-bottom: 10px;
          background: #fafafa;
          font-size: 13px;
        }

        .message {
          padding: 4px 6px;
          margin-bottom: 6px;
          border-radius: 6px;
        }

        .message.me {
          background-color: #d1f5d3;
          align-self: flex-end;
        }

        .message.them {
          background-color: #f0f0f0;
        }

        .input-area {
          display: flex;
          gap: 6px;
        }

        .input-area input {
          flex: 1;
          padding: 6px;
          border-radius: 6px;
          border: 1px solid #ccc;
        }

        .input-area button {
          padding: 6px 10px;
          background-color: #28a3f5;
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
        }

        .input-area button:hover {
          background-color: #0e8adb;
        }
      `}</style>

      {/* GRID */}
      <div className="clients-grid">
        {visibleClients.map((client) => {
          const clientId = client.id;
          const messages = messagesMap[clientId] || [];
          const usernames = client.usernames?.active_usernames ?? [];

          return (
            <div className="client-card" key={clientId}>
              {/* HEADER */}
              <div className="client-header">
                <p><strong>{client.first_name}</strong></p>
                <p>{client.phone_number}</p>
                <p>{clientId}</p>
                <p>{usernames[0]}</p>
              </div>

              {/* MESSAGES */}
              <div className="messages-area">
                {messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`message ${msg.sender === "me" ? "me" : "them"}`}
                  >
                    {msg.text}
                  </div>
                ))}
              </div>

              {/* INPUT */}
              <MessageInput
                onSend={(text) => handleSendMessage(clientId, text)}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}


// Input component inside the same file
function MessageInput({ onSend }) {
  const [text, setText] = useState("");

  return (
    <div className="input-area">
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type..."
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            onSend(text);
            setText("");
          }
        }}
      />
      <button
        onClick={() => {
          onSend(text);
          setText("");
        }}
      >
        Send
      </button>
    </div>
  );
}
