import mongoose from 'mongoose';

const employeeSchema = new mongoose.Schema({
    employerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Employer',
        required: true,
        index: true,
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    applicationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Application',
        required: true,
        unique: true, // An application can only result in one employee record
    },
    fullName: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
    },
    jobTitle: {
        type: String,
        required: true,
    },
    joiningDate: {
        type: Date,
        default: Date.now,
    },
    employeeStatus: {
        type: String,
        enum: ['Active', 'On Probation', 'Resigned', 'Terminated'],
        default: 'Active',
    },
    // This can be expanded later with salary, assets, etc.
}, { timestamps: true });

const Employee = mongoose.model('Employee', employeeSchema);

export default Employee;