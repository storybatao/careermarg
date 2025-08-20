// logger.js
import fs from 'fs'; // Use import for fs module
import path from 'path'; // Use import for path module
import { fileURLToPath } from 'url'; // Required for __dirname in ES modules

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const logDirectory = path.join(__dirname, 'logs');
const logFilePath = path.join(logDirectory, 'server.log');

// Ensure the log directory exists
if (!fs.existsSync(logDirectory)) {
  fs.mkdirSync(logDirectory);
}

/**
 * Logs a message to a file with a timestamp.
 * @param {string} message - The message to log.
 */
function logToFile(message) {
  const timestamp = new Date().toISOString();
  const logMessage = `${timestamp}: ${message}\n`;

  fs.appendFile(logFilePath, logMessage, (err) => {
    if (err) {
      console.error('Failed to write to log file:', err);
    }
  });
}

export default logToFile; // Export logToFile as the default export
