import express from 'express';
import Employee from '../../models/Employee.js';
import OnboardingDocument from '../../models/OnboardingDocument.js'; // *** NEW CODE ADDED HERE ***
import Application from '../../models/Application.js'; // *** NEW CODE ADDED HERE ***

const router = express.Router();

/**
 * @route   GET /api/employer/employees
 * @desc    Get all employees for the logged-in employer
 * @access  Private (Employer)
 */
router.get('/', async (req, res) => {
    try {
        const employees = await Employee.find({ employerId: req.employer._id })
            .populate('userId', 'phoneNumber')
            .sort({ createdAt: 'desc' });
        res.status(200).json(employees);
    } catch (error) {
        console.error('Error fetching employees:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});


// *** NEW CODE ADDED HERE ***
/**
 * @route   GET /api/employer/employees/:id
 * @desc    Get a single employee's full profile details
 * @access  Private (Employer)
 */
router.get('/:id', async (req, res) => {
    try {
        const employee = await Employee.findOne({ _id: req.params.id, employerId: req.employer._id }).lean();
        if (!employee) {
            return res.status(404).json({ message: 'Employee not found.' });
        }

        // Fetch related data
        const application = await Application.findById(employee.applicationId).select('coverLetter').lean();
        const documents = await OnboardingDocument.find({ applicationId: employee.applicationId }).lean();
        
        // Combine all data into a single profile object
        const fullProfile = {
            ...employee,
            coverLetter: application?.coverLetter || 'Not provided.',
            documents: documents || []
        };

        res.status(200).json(fullProfile);
    } catch (error) {
        console.error('Error fetching employee profile:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});
// *** END OF NEW CODE ***


export default router;