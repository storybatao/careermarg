import express from 'express';
import Employer from '../../models/Employer.js';
import fs from 'fs/promises';
import path from 'path';

const router = express.Router();

// GET employer profile
router.get('/', async (req, res) => {
    try {
        res.set('Cache-Control', 'private, max-age=300');
        res.status(200).json(req.employer);
    } catch (error) {
        console.error('Profile fetch error:', error);
        res.status(500).json({ message: 'Failed to fetch profile', code: 'PROFILE_FETCH_ERROR' });
    }
});

// PUT to update employer profile text data
// *** THIS ROUTE IS NOW UPDATED TO HANDLE NEW FIELDS ***
router.put('/', async (req, res) => {
    try {
        const { companyName, email, companyWebsite, mobileNumber, companyAbout, companyServices } = req.body;
        const employer = await Employer.findById(req.employer._id);

        if (!employer) {
            return res.status(404).json({ message: 'Employer not found.' });
        }

        // Update all fields from the request body
        employer.companyName = companyName ?? employer.companyName;
        employer.email = email ?? employer.email;
        employer.companyWebsite = companyWebsite ?? employer.companyWebsite;
        employer.mobileNumber = mobileNumber ?? employer.mobileNumber;
        employer.companyAbout = companyAbout ?? employer.companyAbout;
        
        // Ensure services is always an array of strings
        if (Array.isArray(companyServices)) {
            employer.companyServices = companyServices.map(s => String(s).trim()).filter(Boolean);
        }

        const updatedEmployer = await employer.save();
        
        const responseEmployer = updatedEmployer.toObject();
        delete responseEmployer.password;

        res.status(200).json({ message: 'Profile updated successfully.', employer: responseEmployer });
    } catch (error) {
        console.error('Error updating employer profile:', error);
        res.status(500).json({ message: 'Server error while updating profile.' });
    }
});


// *** NEW CODE ADDED HERE: Route to delete the company logo ***
router.delete('/logo', async (req, res) => {
    try {
        const employer = await Employer.findById(req.employer._id);
        if (!employer) {
            return res.status(404).json({ message: 'Employer not found.' });
        }

        // If a logo exists, delete the file from the server
        if (employer.companyLogo) {
            const logoPath = path.join(process.cwd(), employer.companyLogo);
            try {
                await fs.unlink(logoPath);
                console.log(`Successfully deleted logo file: ${logoPath}`);
            } catch (fileError) {
                // Log the error but don't stop the process, as the DB entry is more important
                console.error(`Failed to delete logo file, but proceeding to clear DB entry. Error: ${fileError.message}`);
            }
        }

        // Remove the logo URL from the database record
        employer.companyLogo = undefined;
        await employer.save();

        res.status(200).json({ message: 'Logo deleted successfully.' });

    } catch (error) {
        console.error('Error deleting company logo:', error);
        res.status(500).json({ message: 'Server error while deleting logo.' });
    }
});
// *** END OF NEW CODE ***

export default router;