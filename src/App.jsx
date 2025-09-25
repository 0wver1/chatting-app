import { useState, useEffect } from 'react';
import './App.css';
import { auth, provider, db } from "./firebase";
import { signInWithPopup, onAuthStateChanged } from "firebase/auth";
// Make sure serverTimestamp is imported from firestore
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import LoginPage from './components/LoginPage';
import ChatApp from './components/ChatApp';
import { usePresence } from './hooks/usePresence';

function App() {
  const [user, setUser] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);

  // This hook will now work because usePresence.js exists
  const { setTypingStatus } = usePresence(user);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  const handleSignIn = async () => {
    try {
      const result = await signInWithPopup(auth, provider);
      const loggedInUser = result.user;
      
      const userData = { // Create an object to log it easily
        uid: loggedInUser.uid,
        displayName: loggedInUser.displayName,
        email: loggedInUser.email,
        photoURL: loggedInUser.photoURL,
        isOnline: true,
        lastSeen: serverTimestamp(),
      };

      await setDoc(doc(db, "users", loggedInUser.uid), userData);

      // ADDED FOR DEBUGGING
      console.log('%c[Sign In] Saved user data to Firestore:', 'color: blue; font-weight: bold;', userData);

    } catch (error) {
      console.error("Error during sign in or data saving: ", error);
    }
  };

  const handleSelectUser = async (selected) => {
    setSelectedUser(selected);
    const currentUserID = user.uid;
    const selectedUserID = selected.uid;
    const combinedID = currentUserID > selectedUserID ? `${currentUserID}_${selectedUserID}` : `${selectedUserID}_${currentUserID}`;
    try {
      const chatDocRef = doc(db, "chats", combinedID);
      const chatDocSnap = await getDoc(chatDocRef);
      if (!chatDocSnap.exists()) {
        await setDoc(chatDocRef, {
          participants: [currentUserID, selectedUserID],
        });
      }
    } catch (error) {
      console.error("Error creating or checking chat document:", error);
    }
  };

  return (
    <div className="App">
      {user ? <ChatApp user={user} selectedUser={selectedUser} onSelectUser={handleSelectUser} setTypingStatus={setTypingStatus} /> : <LoginPage signIn={handleSignIn} />}
    </div>
  );
}

export default App;