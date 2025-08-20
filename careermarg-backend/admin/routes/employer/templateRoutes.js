import express from 'express';
import EmailTemplate from '../../models/EmailTemplate.js';

const router = express.Router();

// Note: The main file will mount this router at '/email-templates'.
// So, a path like '/' here corresponds to '/email-templates' in the application.

// GET all email templates for an employer
// Original Path: GET /email-templates
router.get('/', async (req, res) => {
    try {
        const templates = await EmailTemplate.find({ employerId: req.employer._id }).sort({ name: 1 });
        res.status(200).json(templates);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching email templates.' });
    }
});

// POST a new email template
// Original Path: POST /email-templates
router.post('/', async (req, res) => {
    try {
        const { name, subject, body } = req.body;
        const newTemplate = new EmailTemplate({
            employerId: req.employer._id,
            name,
            subject,
            body
        });
        await newTemplate.save();
        res.status(201).json(newTemplate);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ message: 'A template with this name already exists.' });
        }
        res.status(500).json({ message: 'Server error creating email template.' });
    }
});

// PUT to update an email template
// Original Path: PUT /email-templates/:id
router.put('/:id', async (req, res) => {
    try {
        const { name, subject, body } = req.body;
        const template = await EmailTemplate.findOneAndUpdate(
            { _id: req.params.id, employerId: req.employer._id },
            { name, subject, body },
            { new: true, runValidators: true }
        );
        if (!template) {
            return res.status(404).json({ message: 'Template not found.' });
        }
        res.status(200).json(template);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ message: 'A template with this name already exists.' });
        }
        res.status(500).json({ message: 'Server error updating email template.' });
    }
});

// DELETE an email template
// Original Path: DELETE /email-templates/:id
router.delete('/:id', async (req, res) => {
    try {
        const template = await EmailTemplate.findOneAndDelete({ _id: req.params.id, employerId: req.employer._id });
        if (!template) {
            return res.status(404).json({ message: 'Template not found.' });
        }
        res.status(200).json({ message: 'Template deleted successfully.' });

    } catch (error) {
        res.status(500).json({ message: 'Server error deleting email template.' });
    }
});

export default router;