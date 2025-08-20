import express from 'express';
import Job from '../../models/Job.js';
import Application from '../../models/Application.js';
import Interview from '../../models/Interview.js';

const router = express.Router();

// Note: The main file mounts this router at '/jobs'.
// So, a path like '/' here corresponds to '/jobs' in the application.

// POST a new job
// Original Path: POST /jobs
router.post('/', async (req, res) => {
    try {
        const { body, employer } = req;
        const requiredFields = ['jobTitle', 'description', 'location', 'employmentType', 'experienceLevel', 'applicationDeadline', 'contactEmail', 'hrMobileNumber'];
        const missingFields = requiredFields.filter(field => !body[field]);
        if (missingFields.length > 0) {
            return res.status(400).json({ message: 'Missing required fields', fields: missingFields, code: 'MISSING_FIELDS' });
        }
        if (isNaN(new Date(body.applicationDeadline))) {
            return res.status(400).json({ message: 'Invalid application deadline', code: 'INVALID_DATE' });
        }

        const jobData = {
            ...body,
            skillsRequired: Array.isArray(body.skillsRequired) ? body.skillsRequired.map(s => s.trim()).filter(Boolean) : [],
            responsibilities: Array.isArray(body.responsibilities) ? body.responsibilities.map(r => r.trim()).filter(Boolean) : [],
            employer: employer._id,
            status: 'Pending Review',
            createdAt: new Date(),
            updatedAt: new Date()
        };
        
        const newJob = new Job(jobData);
        await newJob.save();

        if (req.io) {
            req.io.to('super-admins').emit('newActivity', {
                type: 'NEW_JOB_POSTED',
                message: `${employer.companyName} posted a new job: "${newJob.jobTitle}".`,
                timestamp: new Date(),
            });
        }
        
        res.status(201).json({
            message: 'Job posted successfully!',
            jobId: newJob._id,
            code: 'JOB_CREATED'
        });

    } catch (error) {
        console.error('Job creation error:', error);
        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map(err => ({ field: err.path, message: err.message }));
            return res.status(400).json({ message: 'Validation failed', errors, code: 'VALIDATION_ERROR' });
        }
        res.status(500).json({ message: 'Failed to create job', code: 'JOB_CREATION_FAILED' });
    }
});

// GET all jobs for an employer
// Original Path: GET /jobs
router.get('/', async (req, res) => {
    try {
        const { status, page = 1, limit = 10 } = req.query;
        const skip = (page - 1) * limit;
        const query = { employer: req.employer._id };
        if (status) query.status = status;

        const [jobs, total] = await Promise.all([
            Job.find(query).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)).lean().maxTimeMS(30000),
            Job.countDocuments(query)
        ]);
        
        res.status(200).json({
            jobs,
            pagination: {
                total,
                page: parseInt(page),
                pages: Math.ceil(total / limit),
                limit: parseInt(limit)
            }
        });
    } catch (error) {
        console.error('Jobs fetch error:', error);
        res.status(500).json({ message: 'Failed to fetch jobs', code: 'JOBS_FETCH_ERROR' });
    }
});

// GET applications for a SINGLE job
// Original Path: GET /jobs/:jobId/applications
router.get('/:jobId/applications', async (req, res) => {
    try {
        const { jobId } = req.params;
        const employerId = req.employer._id;

        const job = await Job.findOne({ _id: jobId, employer: employerId });
        if (!job) {
            return res.status(404).json({ message: 'Job not found or you do not have permission to view it.' });
        }
        const applications = await Application.find({ job: jobId }).sort({ createdAt: -1 });

        const applicationIds = applications.map(app => app._id);
        const interviews = await Interview.find({ applicant: { $in: applicationIds }, employer: employerId });
        
        const interviewsMap = new Map();
        interviews.forEach(interview => interviewsMap.set(interview.applicant.toString(), interview));

        const applicationsWithInterviews = applications.map(app => {
            const interview = interviewsMap.get(app._id.toString());
            const appObject = app.toObject();
            if (interview) {
                appObject.interviewDetails = {
                    dateTime: interview.dateTime,
                    link: interview.interviewLink
                };
            }
            return appObject;
        });

        res.status(200).json(applicationsWithInterviews);

    } catch (error) {
        console.error('Error fetching applications for employer:', error);
        res.status(500).json({ message: 'Server error while fetching applications.' });
    }
});


// GET a single job by ID
// Original Path: GET /jobs/:jobId
router.get('/:jobId', async (req, res) => {
    try {
        const job = await Job.findOne({ _id: req.params.jobId, employer: req.employer._id });
        if (!job) {
            return res.status(404).json({ message: 'Job not found or you are not authorized.' });
        }
        res.status(200).json(job);
    } catch (error) {
        console.error('Error fetching single job:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

// PUT to update a job
// Original Path: PUT /jobs/:jobId
router.put('/:jobId', async (req, res) => {
    try {
        const job = await Job.findOne({ _id: req.params.jobId, employer: req.employer._id });
        if (!job) {
            return res.status(404).json({ message: 'Job not found or you are not authorized to edit.' });
        }
        Object.assign(job, req.body);
        job.status = 'Pending Review'; 
        const updatedJob = await job.save();
        res.status(200).json(updatedJob);
    } catch (error) {
        console.error('Error updating job:', error);
        if (error.name === 'ValidationError') {
            return res.status(400).json({ message: error.message });
        }
        res.status(500).json({ message: 'Server Error' });
    }
});

// PUT to update a job's status
// Original Path: PUT /jobs/:jobId/status
router.put('/:jobId/status', async (req, res) => {
    try {
        const { jobId } = req.params;
        const { status } = req.body;

        const job = await Job.findOne({ _id: jobId, employer: req.employer._id });
        if (!job) {
            return res.status(404).json({ message: 'Job not found or you are not authorized to update it.' });
        }
        
        job.status = status;
        const updatedJob = await job.save();

        res.status(200).json(updatedJob);
    } catch (error) {
        console.error('Error updating job status:', error);
        res.status(500).json({ message: 'Server Error.' });
    }
});

export default router;