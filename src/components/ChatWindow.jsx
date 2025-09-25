import React, { useState, useEffect, useRef } from 'react';
import './ChatWindow.css';
import { db, rtdb } from '../firebase';
import { collection, addDoc, serverTimestamp, onSnapshot, query, orderBy, doc, updateDoc, increment, setDoc } from 'firebase/firestore';
import { ref, set, onValue, off, get, remove } from 'firebase/database';
import Message from './Message';
import Avatar from './Avatar';
// Make sure this import is here
import { formatDateSeparator } from '../utils/formatDate';

// Helper function to check if two timestamps are on the same day
const isSameDay = (timestamp1, timestamp2) => {
  if (!timestamp1 || !timestamp2) return false;
  const date1 = timestamp1.toDate();
  const date2 = timestamp2.toDate();
  return date1.getFullYear() === date2.getFullYear() &&
         date1.getMonth() === date2.getMonth() &&
         date1.getDate() === date2.getDate();
};

function ChatWindow({ user, selectedUser, chat }) {
  const [newMessage, setNewMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const messagesEndRef = useRef(null);
  const [isOtherUserTyping, setIsOtherUserTyping] = useState(false);
  const typingTimeoutRef = useRef(null);

  // --- All hooks and handlers from previous steps remain the same ---
  useEffect(() => {
    if (!user || !selectedUser) return;
    const combinedID = user.uid > selectedUser.uid ? `${user.uid}_${selectedUser.uid}` : `${selectedUser.uid}_${user.uid}`;
    const viewingRef = ref(rtdb, `viewing/${user.uid}`);
    set(viewingRef, combinedID);
    return () => {
      remove(viewingRef);
    };
  }, [user, selectedUser]);
  useEffect(() => {
    const markAsRead = async () => {
      if (user && selectedUser && chat) {
        const combinedID = user.uid > selectedUser.uid ? `${user.uid}_${selectedUser.uid}` : `${selectedUser.uid}_${user.uid}`;
        const chatDocRef = doc(db, "chats", combinedID);
        await updateDoc(chatDocRef, { [`unreadCounts.${user.uid}`]: 0 });
      }
    };
    markAsRead();
  }, [selectedUser, user, messages, chat]);
  useEffect(() => {
    if (!selectedUser) return;
    const combinedID = user.uid > selectedUser.uid ? `${user.uid}_${selectedUser.uid}` : `${selectedUser.uid}_${user.uid}`;
    const messagesRef = collection(db, "chats", combinedID, "messages");
    const q = query(messagesRef, orderBy("createdAt"));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const messagesData = [];
      querySnapshot.forEach((doc) => {
        messagesData.push({ id: doc.id, ...doc.data() });
      });
      setMessages(messagesData);
    });
    return () => unsubscribe();
  }, [selectedUser, user.uid]);
  useEffect(() => {
    if (!selectedUser) return;
    const combinedID = user.uid > selectedUser.uid ? `${user.uid}_${selectedUser.uid}` : `${selectedUser.uid}_${user.uid}`;
    const typingRef = ref(rtdb, `typing/${combinedID}/${selectedUser.uid}`);
    const listener = onValue(typingRef, (snapshot) => setIsOtherUserTyping(snapshot.val() === true));
    return () => off(typingRef, 'value', listener);
  }, [selectedUser, user.uid]);
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (newMessage.trim() === "") return;
  
    const combinedID = user.uid > selectedUser.uid
      ? `${user.uid}_${selectedUser.uid}`
      : `${selectedUser.uid}_${user.uid}`;
  
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
  
    try {
      const chatDocRef = doc(db, "chats", combinedID);
  
      // Create chat document if it doesn't exist
      if (!chat) {
        await setDoc(chatDocRef, {
          participants: [user.uid, selectedUser.uid],
          unreadCounts: { [user.uid]: 0, [selectedUser.uid]: 0 },
          typing: { [user.uid]: false, [selectedUser.uid]: false },
        });
      }
  
      await updateDoc(chatDocRef, {
        [`typing.${user.uid}`]: false,
      });
  
      const messagesRef = collection(db, "chats", combinedID, "messages");
      await addDoc(messagesRef, {
        text: newMessage,
        senderId: user.uid,
        createdAt: serverTimestamp(),
        isRead: false,
      });
  
      const recipientViewingRef = ref(rtdb, `viewing/${selectedUser.uid}`);
      const snapshot = await get(recipientViewingRef);
      let unreadUpdate = {};
      if (snapshot.val() !== combinedID) {
        unreadUpdate = { [`unreadCounts.${selectedUser.uid}`]: increment(1) };
      }
  
      await updateDoc(chatDocRef, {
        lastMessage: {
          text: newMessage,
          senderId: user.uid,
          createdAt: serverTimestamp(),
        },
        ...unreadUpdate,
      });
  
      setNewMessage("");
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };
  const handleTyping = async () => {
    const combinedID = user.uid > selectedUser.uid ? `${user.uid}_${selectedUser.uid}` : `${selectedUser.uid}_${user.uid}`;
    const chatDocRef = doc(db, "chats", combinedID);

    await updateDoc(chatDocRef, {
      [`typing.${user.uid}`]: true,
    });

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(async () => {
      await updateDoc(chatDocRef, {
        [`typing.${user.uid}`]: false,
      });
    }, 3000);
  };
  
  if (!selectedUser) {
    return (
      <div className="chat-window-placeholder-container">
        <div className="chat-window-placeholder-content">
          <h2>ChatterBox Web</h2>
          <p>Send and receive messages without keeping your phone online.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-window">
      <div className="chat-header">
        <div className="chat-header-user-info">
            <Avatar user={selectedUser} />
            <div className="chat-header-text">
                <span>{selectedUser.displayName}</span>
                {chat?.typing?.[selectedUser.uid] ? (
                  <p className="typing-indicator">typing...</p>
                ) : (
                  selectedUser.isOnline && <p>online</p>
                )}
            </div>
        </div>
      </div>
      <div className="chat-body">
        {/* THIS IS THE RESTORED LOGIC for grouping messages by day */}
        {messages.reduce((acc, message, index) => {
          const previousMessage = messages[index - 1];
          const showDateSeparator = !previousMessage || !isSameDay(message.createdAt, previousMessage.createdAt);

          if (showDateSeparator) {
            acc.push(
              <div key={message.createdAt?.seconds || message.id + '-date'} className="date-separator">
                <span>{formatDateSeparator(message.createdAt)}</span>
              </div>
            );
          }
          
          acc.push(
            <Message key={message.id} message={message} currentUser={user} />
          );
          
          return acc;
        }, [])}
        <div ref={messagesEndRef} />
      </div>
      <form className="chat-composer" onSubmit={handleSendMessage}>
        <div className="composer-input">
            <input 
                type="text" 
                value={newMessage}
                onChange={(e) => {
                  setNewMessage(e.target.value);
                  handleTyping();
                }}
                placeholder="Type a message" 
            />
        </div>
        <button type="submit" className="composer-send-button">
            ➤
        </button>
      </form>
    </div>
  );
}

export default ChatWindow;
