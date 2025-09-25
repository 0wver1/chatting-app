import { useEffect, useCallback } from 'react';
import { rtdb, db } from '../firebase';
import { ref, onValue, set, onDisconnect } from "firebase/database";
import { doc, setDoc, serverTimestamp, updateDoc } from "firebase/firestore";

export const usePresence = (user) => {
  const setTypingStatus = useCallback((isTyping) => {
    if (!user) return;
    const userStatusDatabaseRef = ref(rtdb, '/status/' + user.uid);
    setDoc(doc(db, 'users', user.uid), { isTyping }, { merge: true });
  }, [user]);

  useEffect(() => {
    if (!user) return;

    const uid = user.uid;
    // The Firestore document we want to update
    const userStatusFirestoreRef = doc(db, 'users', uid);
    // The Realtime Database path we'll use for connection status
    const userStatusDatabaseRef = ref(rtdb, '/status/' + uid);

    // Create the data we'll write to Firestore when the user goes offline
    const isOfflineForFirestore = {
      isOnline: false,
      lastSeen: serverTimestamp(),
      isTyping: false, // Ensure typing is false when offline
    };
    // Create the data we'll write to Firestore when the user comes online
    const isOnlineForFirestore = {
      isOnline: true,
      lastSeen: serverTimestamp(),
    };

    // Create a reference to the special '.info/connected' path in RTDB
    const connectedRef = ref(rtdb, '.info/connected');
    const unsubscribe = onValue(connectedRef, (snapshot) => {
      // This listener fires when the client's connection state changes
      if (snapshot.val() === false) {
        // If the connection is lost, we can't trust the client to update Firestore.
        // Instead, we rely on the onDisconnect handler we set up below.
        updateDoc(userStatusFirestoreRef, isOfflineForFirestore); // Also update on brief disconnects
        return;
      }

      // This is the magic. We tell the RTDB server that when this client
      // disconnects, it should update the RTDB path with the 'lastSeen' timestamp.
      // We will later use a Cloud Function (a more advanced topic) to sync this to Firestore.
      // For now, we'll set the Firestore status when they come online and sign out.
      onDisconnect(userStatusDatabaseRef).set(serverTimestamp()).then(() => {
        // Once the onDisconnect is registered, we can safely set the user's status to online
        updateDoc(userStatusFirestoreRef, isOnlineForFirestore);
        set(userStatusDatabaseRef, 'online');
      });
    });

    return () => {
      unsubscribe();
      // When the component unmounts (e.g., user navigates away), set them as offline.
      updateDoc(userStatusFirestoreRef, isOfflineForFirestore);
    };
  }, [user]);

  return { setTypingStatus }; // Return the function so components can use it
};