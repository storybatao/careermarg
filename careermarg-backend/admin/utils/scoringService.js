// --- NEW CODE ADDED: This file is now much simpler ---

/**
 * Calculates a match score based on keywords and provided text.
 * @param {object} job - The job object, containing skillsRequired array.
 * @param {object} application - The application object, containing the cover letter.
 * @param {string} resumeText - The text extracted from the resume on the frontend.
 * @returns {number} - A match score percentage.
 */
export function calculateMatchScore(job, application, resumeText) {
    if (!job.skillsRequired || job.skillsRequired.length === 0) {
        return 0; // No skills listed, no score.
    }

    const skills = job.skillsRequired.map(s => s.toLowerCase().trim());
    
    // Combine text from the cover letter AND the resume text sent from the frontend
    const content = (
        (application.coverLetter || '') + ' ' +
        (resumeText || '')
    ).toLowerCase();

    let matches = 0;
    let foundSkills = [];
    skills.forEach(skill => {
        const regex = new RegExp(`\\b${skill}\\b`, 'g');
        if (content.match(regex)) {
            matches++;
            foundSkills.push(skill);
        }
    });

    const score = skills.length > 0 ? Math.round((matches / skills.length) * 100) : 0;
    
    // Debug logs to see the calculation
    console.log("[SCORING] Skills to match:", skills);
    console.log("[SCORING] Skills found:", foundSkills);
    console.log(`[SCORING] Final Score: ${score}%`);

    return score;
}