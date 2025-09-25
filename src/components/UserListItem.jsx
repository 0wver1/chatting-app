import React from 'react';
import './UserListItem.css';
import Avatar from './Avatar';

function UserListItem({ chat, currentUser, onSelect, selectedUser }) {
  const unreadCount = chat.unreadCounts?.[currentUser.uid] || 0;

  return (
    <div className="user-list-item" onClick={onSelect}>
      <div className="user-list-avatar-container">
        <Avatar user={chat.otherUser} />
        {chat.otherUser.isOnline && <div className="online-indicator"></div>}
      </div>
      <div className="user-list-info">
        <div className="user-list-info-top">
          <span className="user-list-name">{chat.otherUser.displayName}</span>
        </div>
        <div className="user-list-info-bottom">
          {/* NEW: Conditional rendering for typing indicator */}
          {chat.isTyping && selectedUser?.uid === chat.otherUser.uid ? (
            <span className="typing-indicator-list">typing...</span>
          ) : (
            <span className="user-list-last-message">
              {chat.lastMessage ? chat.lastMessage.text : "Click to start a chat..."}
            </span>
          )}
          
          {unreadCount > 0 && (
            <div className="unread-badge">{unreadCount}</div>
          )}
        </div>
      </div>
    </div>
  );
}

export default UserListItem;