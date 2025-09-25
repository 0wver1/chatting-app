import React from 'react';
import './Avatar.css';

function Avatar({ user }) {
  // Check if the user object and photoURL exist
  if (user && user.photoURL) {
    // If the image exists, display it
    return <img src={user.photoURL} alt={user.displayName} className="avatar-image" crossOrigin="anonymous" referrerPolicy="no-referrer" />;
  }

  // If no image, display the first initial as a fallback
  const initial = user && user.displayName ? user.displayName.charAt(0).toUpperCase() : '?';

  return (
    <div className="avatar-fallback">
      {initial}
    </div>
  );
}

export default Avatar;