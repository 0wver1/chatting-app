import React from 'react';
import '../App.css'; // We can still use the main app styles

// We receive the signIn function as a "prop" from the parent (App.jsx)
function LoginPage({ signIn }) {
  return (
    <div className="landing-container">
      <div className="landing-content">
        <h1>ChatterBox</h1>
        <p>Fast, simple, and secure web messaging.</p>
        <button className="login-button" onClick={signIn}>
          Sign in with Google
        </button>
      </div>
    </div>
  );
}

export default LoginPage;