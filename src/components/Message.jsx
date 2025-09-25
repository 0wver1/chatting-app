import React from 'react';
import './Message.css';
import { formatMessageTimestamp } from '../utils/formatDate';

function Message({ message, currentUser }) {
  const isSender = message.senderId === currentUser.uid;
  const messageClass = isSender ? 'sent' : 'received';

  return (
    <div className={`message-container ${messageClass}`}>
      <div className={`message-bubble ${messageClass}`}>
        {/* Change the <p> tag to a <span> */}
        <span className="message-text">{message.text}</span>
        <span className="message-timestamp">
          {formatMessageTimestamp(message.createdAt)}
        </span>
      </div>
    </div>
  );
}

export default Message;