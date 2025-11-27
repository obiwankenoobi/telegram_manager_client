import { useState, useEffect, useRef } from 'react';
import { telegramApi } from './api/telegramApi';
import type { TelegramUser, TelegramMessage } from './api/telegramApi';
import AddClientModal from './AddClientModal';
import './TelegramGroupManager.css';

export default function TelegramGroupManager() {
  const [participants, setParticipants] = useState<TelegramUser[]>([]);
  const [messages, setMessages] = useState<TelegramMessage[]>([]);
  const [selectedParticipantId, setSelectedParticipantId] = useState<number | null>(null);
  const [messageText, setMessageText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddClientModal, setShowAddClientModal] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadData = async () => {
    try {
      setLoading(true);
      console.log('Attempting to fetch data from backend...');

      const membersData = await telegramApi.getAllGroupMembers();
      console.log('Members data:', membersData);

      setParticipants(membersData);

      try {
        const messagesData = await telegramApi.getGroupMessages();
        console.log('Messages data:', messagesData);
        setMessages(messagesData);
      } catch (msgErr) {
        console.warn('Could not load messages (endpoint may not exist):', msgErr);
        setMessages([]);
      }

      if (membersData.length > 0 && !selectedParticipantId) {
        setSelectedParticipantId(membersData[0].id);
      }

      setError(null);
    } catch (err) {
      console.error('Error loading data:', err);
      setError(`Failed to load data: ${err instanceof Error ? err.message : 'Unknown error'}. Please make sure the backend server is running on http://localhost:9696`);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!messageText.trim() || !selectedParticipantId) return;

    try {
      const chatId = messages.length > 0 ? messages[0].chat_id : -1003454802437;

      await telegramApi.sendMessage(selectedParticipantId, chatId, messageText);

      setMessageText('');

      // Wait for Telegram to process the message
      setTimeout(async () => {
        await telegramApi.getGroupMessages().then(setMessages);
      }, 300);
    } catch (err) {
      console.error('Error sending message:', err);
      alert('Failed to send message. Please try again.');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const selectedParticipant = participants.find(p => p.id === selectedParticipantId);

  const getMessageSenderId = (msg: TelegramMessage): number => {
    if (typeof msg.sender_id === 'object' && msg.sender_id?.user_id) {
      return msg.sender_id.user_id;
    }
    return msg.sender_id;
  };

  const isMessageFromSelectedUser = (msg: TelegramMessage): boolean => {
    const senderId = getMessageSenderId(msg);
    return senderId === selectedParticipantId;
  };

  const getMessageSenderName = (msg: TelegramMessage): string => {
    const senderId = getMessageSenderId(msg);
    const sender = participants.find(p => p.id === senderId);
    return sender ? sender.first_name : 'Unknown';
  };

  const getMessageText = (msg: TelegramMessage): string => {
    if (typeof msg.content === 'object' && msg.content?.text) {
      if (typeof msg.content.text === 'string') {
        return msg.content.text;
      }
      if (msg.content.text?.text) {
        return msg.content.text.text;
      }
    }
    return '[Message]';
  };

  if (loading) {
    return (
      <div className="telegram-manager loading">
        <div className="loading-message">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="telegram-manager error">
        <div className="error-message">
          <p>{error}</p>
          <button onClick={loadData}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="telegram-manager">
      <div className="sidebar">
        <div className="sidebar-header">
          <div>
            <h2>Participants</h2>
            <span className="participant-count">{participants.length} members</span>
          </div>
          <button
            className="add-client-button"
            onClick={() => setShowAddClientModal(true)}
            title="Add new account"
          >
            +
          </button>
        </div>
        <div className="participants-list">
          {participants.map(participant => {
            const initials = participant.first_name
              ? participant.first_name[0].toUpperCase()
              : participant.phone_number[0];
            const username = participant.usernames?.active_usernames?.[0];

            return (
              <div
                key={participant.id}
                className={`participant-item ${selectedParticipantId === participant.id ? 'active' : ''}`}
                onClick={() => setSelectedParticipantId(participant.id)}
              >
                <div className="participant-avatar">{initials}</div>
                <div className="participant-info">
                  <div className="participant-name">{participant.first_name}</div>
                  {username && <div className="participant-username">@{username}</div>}
                  <div className="participant-phone">{participant.phone_number}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="main-chat-area">
        <div className="chat-header">
          <div className="chat-header-info">
            <h2>Group Chat</h2>
            {selectedParticipant && (
              <div className="selected-account">
                Sending as: <strong>{selectedParticipant.first_name}</strong>
              </div>
            )}
          </div>
        </div>

        <div className="messages-container">
          {messages.length === 0 ? (
            <div className="no-messages">No messages yet</div>
          ) : (
            messages.map(message => {
              const senderName = getMessageSenderName(message);
              const messageContent = getMessageText(message);
              const isOutgoing = isMessageFromSelectedUser(message);

              return (
                <div
                  key={message.id}
                  className={`message ${isOutgoing ? 'outgoing' : 'incoming'}`}
                >
                  {!isOutgoing && (
                    <div className="message-header">
                      <span className="message-sender">{senderName}</span>
                      <span className="message-time">
                        {new Date(message.date * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  )}
                  <div className="message-content">{messageContent}</div>
                  {isOutgoing && (
                    <span className="message-time message-time-outgoing">
                      {new Date(message.date * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  )}
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="input-area">
          <input
            type="text"
            className="message-input"
            placeholder="Type a message..."
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button
            className="send-button"
            onClick={handleSendMessage}
            disabled={!messageText.trim()}
          >
            Send
          </button>
        </div>
      </div>

      <AddClientModal
        isOpen={showAddClientModal}
        onClose={() => setShowAddClientModal(false)}
        onSuccess={() => {
          loadData(); // Reload participants after adding new client
        }}
      />
    </div>
  );
}
