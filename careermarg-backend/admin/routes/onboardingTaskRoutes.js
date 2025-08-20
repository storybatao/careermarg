import express from 'express';
import { protectEmployer } from './employerAuthMiddleware.js';
import OnboardingTask from '../models/OnboardingTask.js';

const router = express.Router();

// All routes in this file are protected and require an employer to be logged in.
router.use(protectEmployer);

/**
 * @route   GET /api/employer/onboarding-tasks
 * @desc    Get all master onboarding tasks for the logged-in employer
 * @access  Private (Employer)
 */
router.get('/', async (req, res) => {
    try {
        const tasks = await OnboardingTask.find({ employerId: req.employer._id }).sort({ createdAt: 'desc' });
        res.status(200).json(tasks);
    } catch (error) {
        console.error('Error fetching onboarding tasks:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

/**
 * @route   POST /api/employer/onboarding-tasks
 * @desc    Create a new master onboarding task
 * @access  Private (Employer)
 */
router.post('/', async (req, res) => {
    try {
        const { title, description, taskType, documentLink } = req.body;

        if (!title || !taskType) {
            return res.status(400).json({ message: 'Task title and type are required.' });
        }

        const newTask = new OnboardingTask({
            employerId: req.employer._id,
            title,
            description,
            taskType,
            documentLink,
        });

        const savedTask = await newTask.save();
        res.status(201).json(savedTask);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: 'A task with this title already exists.' });
        }
        console.error('Error creating onboarding task:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

/**
 * @route   PUT /api/employer/onboarding-tasks/:taskId
 * @desc    Update a master onboarding task
 * @access  Private (Employer)
 */
router.put('/:taskId', async (req, res) => {
    try {
        const { title, description, taskType, documentLink } = req.body;
        
        const task = await OnboardingTask.findOne({ _id: req.params.taskId, employerId: req.employer._id });

        if (!task) {
            return res.status(404).json({ message: 'Task not found or you are not authorized to edit it.' });
        }

        task.title = title ?? task.title;
        task.description = description ?? task.description;
        task.taskType = taskType ?? task.taskType;
        task.documentLink = documentLink ?? task.documentLink;

        const updatedTask = await task.save();
        res.status(200).json(updatedTask);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: 'Another task with this title already exists.' });
        }
        console.error('Error updating onboarding task:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

/**
 * @route   DELETE /api/employer/onboarding-tasks/:taskId
 * @desc    Delete a master onboarding task
 * @access  Private (Employer)
 */
router.delete('/:taskId', async (req, res) => {
    try {
        const task = await OnboardingTask.findOneAndDelete({ _id: req.params.taskId, employerId: req.employer._id });

        if (!task) {
            return res.status(404).json({ message: 'Task not found or you are not authorized to delete it.' });
        }

        res.status(200).json({ message: 'Task deleted successfully.' });
    } catch (error) {
        console.error('Error deleting onboarding task:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

export default router;