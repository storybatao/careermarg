import { google } from 'googleapis';
import config from '../config/config.js'; // --- THIS LINE IS CHANGED ---

// Create a new OAuth2 client with the credentials from the config file
const oAuth2Client = new google.auth.OAuth2(
    config.GOOGLE_CLIENT_ID,       // --- THIS LINE IS CHANGED ---
    config.GOOGLE_CLIENT_SECRET,    // --- THIS LINE IS CHANGED ---
    config.GOOGLE_REDIRECT_URL      // --- THIS LINE IS CHANGED ---
);

// Define the scope for Google Calendar API (full access)
const SCOPES = ['https://www.googleapis.com/auth/calendar'];

export function generateAuthUrl(state) {
    const authUrl = oAuth2Client.generateAuthUrl({
        access_type: 'offline',
        scope: SCOPES,
        state: state,
    });
    return authUrl;
}

export async function getTokensFromCode(code) {
    const { tokens } = await oAuth2Client.getToken(code);
    oAuth2Client.setCredentials(tokens);
    return tokens;
}

export function getCalendarClient(tokens) {
    oAuth2Client.setCredentials(tokens);
    return google.calendar({ version: 'v3', auth: oAuth2Client });
}