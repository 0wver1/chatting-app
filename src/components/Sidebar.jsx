import React from 'react';
import './Sidebar.css';
import { auth, db, rtdb } from '../firebase';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { ref, set } from 'firebase/database';
import Avatar from './Avatar';
import ThemeSwitcher from './ThemeSwitcher'; // Import ThemeSwitcher

function Sidebar({ user, onToggleChatList, isVisible, isDarkMode, toggleDarkMode }) {
  const handleSignOut = async () => {
    const userDocRef = doc(db, "users", user.uid);
    await updateDoc(userDocRef, {
      isOnline: false,
      lastSeen: serverTimestamp(),
    });
    const userStatusDatabaseRef = ref(rtdb, '/status/' + user.uid);
    await set(userStatusDatabaseRef, 'offline');
    await auth.signOut();
  };

  return (
    <div className="sidebar">
      <div className="sidebar-top">
        <div className="sidebar-profile-avatar">
          <Avatar user={user} />
        </div>
        <div className="sidebar-icons">
          <div className="icon-container hamburger-container" title="Toggle Chat List" onClick={onToggleChatList}>
            <div className={`hamburger-icon ${isVisible ? '' : 'open'}`}>
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        </div>
      </div>

      <div className="sidebar-bottom">
        <ThemeSwitcher isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />
        {/* REMOVED: Settings icon is now gone permanently */}
        <div className="icon-container sign-out" onClick={handleSignOut} title="Sign Out">⏻</div>
      </div>
    </div>
  );
}

export default Sidebar;