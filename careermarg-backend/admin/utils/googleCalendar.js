// File: careermarg-backend/admin/utils/googleCalendar.js
import { getCalendarClient } from './googleAuth.js';

/**
 * Creates an event on the user's Google Calendar.
 * @param {object} tokens - The user's stored access and refresh tokens.
 * @param {object} eventDetails - Details for the calendar event.
 * @returns {Promise<string>} - A promise that resolves with the link to the created event.
 */
export async function createCalendarEvent(tokens, eventDetails) {
    try {
        const calendar = getCalendarClient(tokens);

        const event = {
            summary: eventDetails.summary,
            description: eventDetails.description,
            start: {
                dateTime: eventDetails.startDateTime,
                timeZone: 'Asia/Kolkata', // You can make this dynamic if needed
            },
            end: {
                dateTime: eventDetails.endDateTime,
                timeZone: 'Asia/Kolkata',
            },
            attendees: [
                { email: eventDetails.attendeeEmail }, // The applicant
                { email: eventDetails.creatorEmail },  // The employer
            ],
            conferenceData: {
                createRequest: {
                    requestId: `interview-${Date.now()}`,
                    conferenceSolutionKey: {
                        type: 'hangoutsMeet'
                    },
                },
            },
            reminders: {
                useDefault: false,
                overrides: [
                    { method: 'email', minutes: 24 * 60 }, // 24 hours before
                    { method: 'popup', minutes: 30 },      // 30 minutes before
                ],
            },
        };

        const response = await calendar.events.insert({
            calendarId: 'primary',
            resource: event,
            conferenceDataVersion: 1, // Required to generate a Google Meet link
        });

        console.log('✅ Google Calendar event created:', response.data.htmlLink);
        return response.data.htmlLink; // Return the link to the event

    } catch (error) {
        console.error('🔴 Error creating calendar event:', error);
        // Check for invalid credentials error, which might mean the user revoked access
        if (error.code === 401) {
            console.error('Auth error: The user may need to re-authenticate.');
            // Here you might want to clear the stored tokens in your database
        }
        throw new Error('Failed to create calendar event.');
    }
}