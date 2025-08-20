import express from 'express';
import Application from '../../models/Application.js';
import Job from '../../models/Job.js';

const router = express.Router();

/**
 * @route   GET /api/employer/analytics/application-funnel
 * @desc    Get data for the application funnel chart for all jobs of an employer
 * @access  Private (Employer)
 */
router.get('/application-funnel', async (req, res) => {
    try {
        const employerId = req.employer._id;

        // Use the aggregation pipeline to group applications by status and count them
        const funnelData = await Application.aggregate([
            // Match only applications belonging to the logged-in employer
            { $match: { employer: employerId } },
            // Group by the 'status' field and sum them up
            { $group: { _id: '$status', count: { $sum: 1 } } },
            // Rename '_id' to 'status' for a cleaner output
            { $project: { _id: 0, status: '$_id', count: 1 } }
        ]);

        // Define the order of the funnel stages
        const funnelOrder = ['Applied', 'Viewed', 'Shortlisted', 'Interviewing', 'Offered', 'Hired', 'Rejected'];

        // Format the data into the structure the frontend chart will expect
        const formattedData = funnelOrder.map(status => {
            const stageData = funnelData.find(item => item.status === status);
            return {
                name: status,
                value: stageData ? stageData.count : 0, // Use the count if it exists, otherwise 0
            };
        });

        res.status(200).json(formattedData);

    } catch (error) {
        console.error('Error fetching application funnel data:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

// ** NEW CODE ADDED HERE **
/**
 * @route   GET /api/employer/analytics/advanced-reports
 * @desc    Get data for Time to Hire and Job Performance
 * @access  Private (Employer)
 */
router.get('/advanced-reports', async (req, res) => {
    try {
        const employerId = req.employer._id;

        // --- 1. Calculate Time to Hire ---
        const hiredApplications = await Application.find({ employer: employerId, status: 'Hired' }).populate('job', 'createdAt');
        let totalDaysToHire = 0;
        let hiredCount = 0;

        hiredApplications.forEach(app => {
            if (app.job && app.job.createdAt) {
                const hireDate = new Date(app.updatedAt);
                const postDate = new Date(app.job.createdAt);
                const diffTime = Math.abs(hireDate - postDate);
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                totalDaysToHire += diffDays;
                hiredCount++;
            }
        });
        const averageTimeToHire = hiredCount > 0 ? Math.round(totalDaysToHire / hiredCount) : 0;

        // --- 2. Get Job Post Performance ---
        const jobs = await Job.find({ employer: employerId }).select('jobTitle viewCount createdAt');
        const jobIds = jobs.map(j => j._id);
        
        const applicationCounts = await Application.aggregate([
            { $match: { job: { $in: jobIds } } },
            { $group: { _id: '$job', count: { $sum: 1 } } }
        ]);
        
        const appCountMap = new Map();
        applicationCounts.forEach(item => appCountMap.set(item._id.toString(), item.count));

        const jobPerformance = jobs.map(job => ({
            id: job._id,
            title: job.jobTitle,
            views: job.viewCount,
            applications: appCountMap.get(job._id.toString()) || 0,
            createdAt: job.createdAt
        }));

        res.status(200).json({
            averageTimeToHire,
            jobPerformance,
        });
    } catch (error) {
        console.error('Error fetching advanced reports data:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});
// ** END OF NEW CODE **


export default router;