import React, { useState } from "react";

export default function TelegramClientsGrid({ clients }) {
  const visibleClients = clients.slice(0, 8);
  const [messagesMap, setMessagesMap] = useState({});

  const handleSendMessage = (clientId, text) => {
    if (!text.trim()) return;

    setMessagesMap(prev => ({
      ...prev,
      [clientId]: [...(prev[clientId] || []), { sender: "me", text }]
    }));
  };

  return (
    <div>
      <style>{`
        .clients-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
          padding: 20px;
        }

        .client-card {
          border: 1px solid #d4d4d4;
          border-radius: 12px;
          background: #fff;
          display: flex;
          flex-direction: column;
          height: 280px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.06);
        }

        /* MODERN HEADER */
        .client-header {
          display: flex;
          align-items: center;
          padding: 10px;
          border-bottom: 1px solid #eee;
          background: #f7f9fc;
          border-radius: 12px 12px 0 0;
        }

        .client-avatar {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: #4ea4ff;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          margin-right: 12px;
          font-size: 16px;
          text-transform: uppercase;
        }

        .client-info {
          display: flex;
          flex-direction: column;
          line-height: 1.2;
        }

        .client-name-row {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .client-name {
          font-weight: 600;
          font-size: 15px;
        }

        .client-username {
          font-size: 13px;
          color: #4ea4ff;
        }

        .client-meta {
          font-size: 12px;
          color: #777;
        }

        /* MESSAGES */
        .messages-area {
          flex: 1;
          overflow-y: auto;
          border: 1px solid #e2e2e2;
          border-radius: 6px;
          padding: 8px;
          margin: 10px;
          background: #fafafa;
          font-size: 13px;
        }

        .message {
          padding: 4px 6px;
          margin-bottom: 6px;
          border-radius: 6px;
          max-width: 90%;
        }

        .message.me {
          background-color: #d1f5d3;
          align-self: flex-end;
        }

        .message.them {
          background-color: #f0f0f0;
        }

        /* INPUT */
        .input-area {
          display: flex;
          gap: 6px;
          padding: 10px;
        }

        .input-area input {
          flex: 1;
          padding: 7px;
          border-radius: 6px;
          border: 1px solid #ccc;
        }

        .input-area button {
          padding: 6px 12px;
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

      <div className="clients-grid">
        {visibleClients.map(client => {
          const clientId = client.id;
          const messages = messagesMap[clientId] || [];
          const usernames = client.usernames?.active_usernames ?? [];

          const initials = client.first_name
            ? client.first_name[0]
            : client.phone_number?.[0];

          return (
            <div className="client-card" key={clientId}>
              
              {/* 🔹 Modern Header */}
              <div className="client-header">
                <div className="client-avatar">{initials}</div>

                <div className="client-info">
                  <div className="client-name-row">
                    <span className="client-name">{client.first_name}</span>
                    <span className="client-username">@{usernames[0]}</span>
                  </div>

                  <span className="client-meta">
                    {client.phone_number} • ID {clientId}
                  </span>
                </div>
              </div>

              {/* Messages */}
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

              {/* Input */}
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
