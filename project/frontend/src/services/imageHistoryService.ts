const HISTORY_KEY = 'imageUploadHistory';
const MAX_HISTORY_SIZE = 24; // A good number for a grid display

/**
 * Adds a new image URL to the beginning of the history.
 * Ensures no duplicates and trims the history to MAX_HISTORY_SIZE.
 * @param url The image URL to add.
 */
export const addImageUrlToHistory = (url: string): void => {
  if (!url) return;
  try {
    const history = getImageHistory();
    // Remove the URL if it already exists to move it to the front
    const filteredHistory = history.filter(item => item !== url);
    // Add the new URL to the front
    const newHistory = [url, ...filteredHistory];
    // Trim the history to the max size
    const trimmedHistory = newHistory.slice(0, MAX_HISTORY_SIZE);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmedHistory));
  } catch (error) {
    console.error('Failed to update image history in localStorage:', error);
  }
};

/**
 * Retrieves the list of image URLs from history.
 * @returns An array of image URLs.
 */
export const getImageHistory = (): string[] => {
  try {
    const historyJson = localStorage.getItem(HISTORY_KEY);
    if (historyJson) {
      const history = JSON.parse(historyJson);
      if (Array.isArray(history)) {
        return history;
      }
    }
    return [];
  } catch (error) {
    console.error('Failed to retrieve image history from localStorage:', error);
    return [];
  }
};
