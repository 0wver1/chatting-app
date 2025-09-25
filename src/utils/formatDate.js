export const formatMessageTimestamp = (timestamp) => {
  // If the timestamp is missing, return an empty string
  if (!timestamp) {
    return '';
  }

  // The timestamp from Firestore needs to be converted to a JavaScript Date object
  const date = timestamp.toDate();

  // Format the date into a localized time string (e.g., "1:57 AM")
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};

// Add this new function to the end of your formatDate.js file

// Function to check if two dates are on the same day
const isSameDay = (date1, date2) => {
  return date1.getFullYear() === date2.getFullYear() &&
         date1.getMonth() === date2.getMonth() &&
         date1.getDate() === date2.getDate();
};

export const formatDateSeparator = (timestamp) => {
  if (!timestamp) return '';
  
  const date = timestamp.toDate();
  const now = new Date();
  
  if (isSameDay(date, now)) {
    return 'Today';
  }
  
  // Check for yesterday
  const yesterday = new Date();
  yesterday.setDate(now.getDate() - 1);
  if (isSameDay(date, yesterday)) {
    return 'Yesterday';
  }
  
  // For any other day, return the full date
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};