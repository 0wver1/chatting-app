import React, { useState, useEffect } from 'react';
import './ChatApp.css';
import Sidebar from './Sidebar';
import ChatList from './ChatList';
import ChatWindow from './ChatWindow';
import { db } from '../firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';

function ChatApp({ user, selectedUser, onSelectUser }) {
  const [isChatListVisible, setIsChatListVisible] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    return savedTheme === 'dark';
  });
  const [chats, setChats] = useState([]);

  useEffect(() => {
    if (!user) return;
    const chatsRef = collection(db, "chats");
    const q = query(chatsRef, where("participants", "array-contains", user.uid));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const chatsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));
      setChats(chatsData);
    });
    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.add('dark-mode');
      localStorage.setItem('theme', 'dark');
    } else {
      document.body.classList.remove('dark-mode');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => {
    setIsDarkMode(prevMode => !prevMode);
  };

  const toggleChatList = () => {
    setIsChatListVisible(!isChatListVisible);
  };

  return (
    <div className="chat-app-container">
      <Sidebar 
        user={user} 
        onToggleChatList={toggleChatList} 
        isVisible={isChatListVisible}
        isDarkMode={isDarkMode}
        toggleDarkMode={toggleDarkMode}
      />
      
      <ChatList 
        currentUser={user} 
        onSelectUser={onSelectUser}
        isVisible={isChatListVisible} 
        selectedUser={selectedUser}
        chats={chats}
      />
      
      <ChatWindow user={user} selectedUser={selectedUser} chat={chats.find(c => c.id === (user.uid > selectedUser?.uid ? `${user.uid}_${selectedUser?.uid}` : `${selectedUser?.uid}_${user.uid}`))} />
    </div>
  );
}

export default ChatApp;
