import React, { useState, useEffect, useMemo } from 'react';
import './ChatList.css';
import { db, rtdb } from '../firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { ref, onValue } from 'firebase/database';
import UserListItem from './UserListItem';

function ChatList({ currentUser, onSelectUser, isVisible, selectedUser, chats }) {
  const [users, setUsers] = useState({});
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const usersRef = collection(db, "users");
    const unsubscribe = onSnapshot(usersRef, (querySnapshot) => {
      const usersData = {};
      querySnapshot.forEach((doc) => {
        usersData[doc.id] = doc.data();
      });
      setUsers(usersData);
    });
    return () => unsubscribe();
  }, []);

  

  

  const combinedChatList = useMemo(() => {
    const existingChats = chats.map(chat => {
      const otherUserID = chat.participants.find(uid => uid !== currentUser.uid);
      const otherUser = users[otherUserID];
      if (!otherUser) return null;
      const isTyping = chat.typing?.[otherUserID] === true;
      return {
        chatId: chat.id,
        ...chat,
        otherUser: otherUser,
        isTyping: isTyping,
      };
    }).filter(Boolean);

    const allUsers = Object.values(users)
      .filter(user => user.uid !== currentUser.uid)
      .map(user => {
        const existingChat = existingChats.find(chat => chat.otherUser.uid === user.uid);
        if (existingChat) {
          return existingChat;
        }
        return {
          chatId: user.uid, // Use user uid as a key for users without a chat
          otherUser: user,
          isTyping: false,
          lastMessage: null
        };
      });

    const uniqueChats = Array.from(new Map(allUsers.map(item => [item.otherUser.uid, item])).values());

    return uniqueChats
      .filter(chat => {
        if (searchTerm === "") return true;
        return chat.otherUser.displayName.toLowerCase().includes(searchTerm.toLowerCase());
      })
      .sort((a, b) => (b.lastMessage?.createdAt || 0) - (a.lastMessage?.createdAt || 0));
    }, [chats, users, currentUser, searchTerm]);

  return (
    <div className={`chat-list ${isVisible ? '' : 'hidden'}`}>
      <div className="chat-list-header">
        <h2>Chats</h2>
      </div>
      <div className="chat-list-search">
        <div className="search-bar">
          <div className="search-icon"></div>
          <input 
            type="text" 
            placeholder="Search or start new chat" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>
      <div className="chat-list-body">
        {combinedChatList.map((item) => (
          <UserListItem 
            key={item.chatId} 
            chat={item}
            currentUser={currentUser}
            onSelect={() => onSelectUser(item.otherUser)} 
            selectedUser={selectedUser}
          />
        ))}
      </div>
    </div>
  );
}

export default ChatList;