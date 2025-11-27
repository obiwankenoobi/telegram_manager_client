import React, { useState } from "react";

export default function WhatsAppStyleApp({ clients, groupChats }) {
  const [activeClientId, setActiveClientId] = useState(
    clients[0]?.id ?? null
  );

  const [activeGroupId, setActiveGroupId] = useState(
    groupChats[0]?.id ?? null
  );

  const [messagesMap, setMessagesMap] = useState({}); // { groupId: [{ senderId, text }] }

  const activeGroup = groupChats.find((g) => g.id === activeGroupId) || {};
  const activeClient = clients.find((c) => c.id === activeClientId) || {};

  const handleSendMessage = (text) => {
    if (!text.trim() || !activeClientId || !activeGroupId) return;

    setMessagesMap((prev) => ({
      ...prev,
      [activeGroupId]: [
        ...(prev[activeGroupId] || []),
        {
          senderId: activeClientId,
          text,
        },
      ],
    }));
  };

  return (
    <div style={{ height: "100vh", width: "100vw" }}>
      {/* INTERNAL CSS */}
      <style>{`
        .app-container {
          display: flex;
          height: 100%;
          background: #eae6df;
          font-family: sans-serif;
        }

        /* LEFT SIDEBAR */
        .sidebar {
          width: 290px;
          background: #ffffff;
          border-right: 1px solid #ddd;
          display: flex;
          flex-direction: column;
        }

        .sidebar-header {
          padding: 16px;
          font-weight: bold;
          font-size: 18px;
          border-bottom: 1px solid #ddd;
          background: #f0f2f5;
        }

        .client-item {
          padding: 12px 16px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 12px;
          border-bottom: 1px solid #f5f5f5;
          transition: background 0.2s;
        }

        .client-item:hover {
          background: #f5f7f8;
        }

        .client-item.active {
          background: #dfe6eb;
        }

        .client-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: #00a884;
          display: flex;
          justify-content: center;
          align-items: center;
          color: white;
          font-weight: bold;
        }

        /* MAIN CHAT AREA */
        .main-area {
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        /* HEADER */
        .chat-header {
          padding: 14px 20px;
          background: #f0f2f5;
          border-bottom: 1px solid #ddd;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .chat-title {
          font-size: 17px;
          font-weight: 600;
        }

        .chat-subtitle {
          font-size: 13px;
          color: #666;
        }

        /* CHAT MESSAGES AREA */
        .messages-area {
          flex: 1;
          overflow-y: auto;
          background: #eae6df;
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .bubble {
          max-width: 60%;
          padding: 8px 12px;
          border-radius: 8px;
          font-size: 14px;
          line-height: 1.4;
          position: relative;
        }

        .bubble.me {
          align-self: flex-end;
          background: #d9fdd3;
        }

        .bubble.them {
          align-self: flex-start;
          background: white;
        }

        .sender-label {
          font-size: 11px;
          color: #888;
          margin-bottom: 2px;
        }

        /* INPUT AREA */
        .input-area {
          background: #f0f2f5;
          padding: 12px 16px;
          display: flex;
          gap: 10px;
          border-top: 1px solid #ddd;
        }

        .input-box {
          flex: 1;
          background: white;
          padding: 10px 12px;
          border-radius: 20px;
          border: 1px solid #ccc;
        }

        .send-btn {
          background: #00a884;
          color: white;
          border: none;
          padding: 10px 18px;
          border-radius: 20px;
          cursor: pointer;
        }

        .send-btn:hover {
          background: #008f74;
        }
      `}</style>

      <div className="app-container">
        
        {/* LEFT PANEL: Clients */}
        <div className="sidebar">
          <div className="sidebar-header">Participants</div>

          {clients.map((client) => {
            const initials = client.first_name
              ? client.first_name[0].toUpperCase()
              : client.phone_number[0];

            return (
              <div
                key={client.id}
                className={`client-item ${
                  activeClientId === client.id ? "active" : ""
                }`}
                onClick={() => setActiveClientId(client.id)}
              >
                <div className="client-avatar">{initials}</div>
                <div>
                  <div>{client.first_name}</div>
                  <div style={{ fontSize: 12, color: "#777" }}>
                    {client.phone_number}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* MAIN CHAT AREA */}
        <div className="main-area">

          {/* TOP CHAT HEADER */}
          <div className="chat-header">
            <div>
              <div className="chat-title">
                {activeGroup.name}
              </div>
              <div className="chat-subtitle">
                {activeGroup.participants?.length || 0} participants
              </div>
            </div>

            <select
              value={activeGroupId}
              onChange={(e) => setActiveGroupId(e.target.value)}
            >
              {groupChats.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>

          {/* CHAT MESSAGES */}
          <div className="messages-area">
            {(messagesMap[activeGroupId] || []).map((msg, idx) => {
              const sender = clients.find((c) => c.id === msg.senderId);
              const isMe = msg.senderId === activeClientId;

              return (
                <div key={idx} className={`bubble ${isMe ? "me" : "them"}`}>
                  {!isMe && (
                    <div className="sender-label">{sender?.first_name}</div>
                  )}
                  {msg.text}
                </div>
              );
            })}
          </div>

          {/* INPUT BAR */}
          <MessageInput onSend={handleSendMessage} />
        </div>
      </div>
    </div>
  );
}

/* MESSAGE INPUT (same file) */
function MessageInput({ onSend }) {
  const [text, setText] = useState("");

  return (
    <div className="input-area">
      <input
        className="input-box"
        placeholder="Type a message"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            onSend(text);
            setText("");
          }
        }}
      />
      <button
        className="send-btn"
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
