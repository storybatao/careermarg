import React, { useState } from 'react';
import { PlusCircleIcon, PencilIcon, TrashIcon, CalendarIcon, AcademicCapIcon, BriefcaseIcon, ChartBarIcon } from '@heroicons/react/24/outline';

// Mock data for career timeline events
const initialTimelineEvents = [
  {
    id: 1,
    type: 'Education',
    title: '10th Class Complete',
    description: 'Successfully completed 10th grade with good marks.',
    date: '2019-05-15',
  },
  {
    id: 2,
    type: 'Education',
    title: '12th Class (Science) Complete',
    description: 'Completed 12th grade in Science stream.',
    date: '2021-05-20',
  },
  {
    id: 3,
    type: 'Milestone',
    title: 'JEE Main Cleared',
    description: 'Cleared JEE Main exam, qualified for JEE Advanced.',
    date: '2021-09-10',
  },
  {
    id: 4,
    type: 'Education',
    title: 'B.Tech (CSE) Admission',
    description: 'Admitted to Computer Science Engineering program at a reputed university.',
    date: '2021-11-01',
  },
  {
    id: 5,
    type: 'Experience',
    title: 'Software Development Internship',
    description: 'Completed a 3-month internship as a Junior Software Developer.',
    date: '2023-07-01',
  },
];

// CareerTimeline component
function CareerTimeline() {
  const [timelineEvents, setTimelineEvents] = useState(initialTimelineEvents.sort((a, b) => new Date(a.date) - new Date(b.date)));
  const [showAddForm, setShowAddForm] = useState(false);
  const [newEvent, setNewEvent] = useState({
    id: null,
    type: 'Education',
    title: '',
    description: '',
    date: '',
  });
  const [isEditing, setIsEditing] = useState(false);

  // Handle input changes for the form
  const handleChange = (e) => {
    const { name, value } = e.target;
    setNewEvent({ ...newEvent, [name]: value });
  };

  // Add or update an event
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newEvent.title || !newEvent.date) {
      alert('Please fill in event title and date.');
      return;
    }

    if (isEditing) {
      setTimelineEvents(timelineEvents.map(event =>
        event.id === newEvent.id ? newEvent : event
      ).sort((a, b) => new Date(a.date) - new Date(b.date)));
      setIsEditing(false);
    } else {
      const id = timelineEvents.length > 0 ? Math.max(...timelineEvents.map(e => e.id)) + 1 : 1;
      setTimelineEvents([...timelineEvents, { ...newEvent, id }].sort((a, b) => new Date(a.date) - new Date(b.date)));
    }

    // Reset form
    setNewEvent({ id: null, type: 'Education', title: '', description: '', date: '' });
    setShowAddForm(false);
  };

  // Populate form for editing
  const handleEdit = (event) => {
    setNewEvent(event);
    setIsEditing(true);
    setShowAddForm(true);
  };

  // Delete an event
  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      setTimelineEvents(timelineEvents.filter(event => event.id !== id));
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-white p-8 rounded-2xl shadow-xl border border-gray-200">
        <h2 className="text-3xl font-bold text-center text-blue-700 mb-8">Career Timeline</h2>
        <p className="text-center text-lg text-gray-700 mb-10">
          Apni career journey ke milestones aur events ko yahan track karein.
        </p>

        {/* Add/Edit Event Button */}
        <div className="text-center mb-8">
          <button
            onClick={() => {
              setShowAddForm(!showAddForm);
              setIsEditing(false);
              setNewEvent({ id: null, type: 'Education', title: '', description: '', date: '' }); // Clear form on toggle
            }}
            className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-all duration-300 transform hover:scale-105 flex items-center justify-center mx-auto"
          >
            <PlusCircleIcon className="h-5 w-5 mr-2" /> {showAddForm ? 'Hide Form' : 'Add New Event'}
          </button>
        </div>

        {/* Add/Edit Event Form */}
        {showAddForm && (
          <form onSubmit={handleSubmit} className="mb-12 p-6 bg-gray-50 rounded-xl shadow-inner grid grid-cols-1 md:grid-cols-2 gap-6">
            <h3 className="md:col-span-2 text-xl font-semibold text-gray-800 mb-2">{isEditing ? 'Edit Event' : 'Add New Event'}</h3>
            <div>
              <label htmlFor="type" className="block text-gray-700 text-sm font-medium mb-2">Event Type</label>
              <select
                name="type"
                id="type"
                value={newEvent.type}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 bg-white"
                required
              >
                <option value="Education">Education</option>
                <option value="Experience">Experience</option>
                <option value="Milestone">Milestone</option>
                <option value="Certification">Certification</option>
                <option value="Award">Award</option>
              </select>
            </div>
            <div>
              <label htmlFor="date" className="block text-gray-700 text-sm font-medium mb-2">Date</label>
              <input
                type="date"
                name="date"
                id="date"
                value={newEvent.date}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="title" className="block text-gray-700 text-sm font-medium mb-2">Event Title</label>
              <input
                type="text"
                name="title"
                id="title"
                value={newEvent.title}
                onChange={handleChange}
                placeholder="e.g., B.Tech Admission, Internship at Google"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="description" className="block text-gray-700 text-sm font-medium mb-2">Description (Optional)</label>
              <textarea
                name="description"
                id="description"
                value={newEvent.description}
                onChange={handleChange}
                rows="3"
                placeholder="Briefly describe this event."
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
              ></textarea>
            </div>
            <div className="md:col-span-2 flex justify-center mt-4">
              <button
                type="submit"
                className="px-6 py-3 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 transition-all duration-300 transform hover:scale-105 flex items-center"
              >
                <CheckCircleIcon className="h-5 w-5 mr-2" /> {isEditing ? 'Update Event' : 'Add Event'}
              </button>
            </div>
          </form>
        )}

        {/* Timeline Display */}
        {timelineEvents.length > 0 ? (
          <div className="relative border-l-4 border-blue-300 pl-8 py-4">
            {timelineEvents.map((event, index) => (
              <div key={event.id} className="mb-8 flex items-start">
                {/* Timeline Dot */}
                <div className="absolute -left-3 mt-1 w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center text-white shadow-md z-10">
                  {event.type === 'Education' && <AcademicCapIcon className="h-4 w-4" />}
                  {event.type === 'Experience' && <BriefcaseIcon className="h-4 w-4" />}
                  {event.type === 'Milestone' && <ChartBarIcon className="h-4 w-4" />}
                  {(event.type === 'Certification' || event.type === 'Award') && <CheckCircleIcon className="h-4 w-4" />}
                </div>
                {/* Event Card */}
                <div className="ml-6 p-5 bg-white rounded-xl shadow-md border border-gray-200 w-full hover:shadow-lg transition-shadow duration-300">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-xl font-semibold text-gray-800">{event.title}</h3>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEdit(event)}
                        className="p-1 bg-yellow-100 text-yellow-700 rounded-full hover:bg-yellow-200 transition-colors duration-200"
                        title="Edit Event"
                      >
                        <PencilIcon className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(event.id)}
                        className="p-1 bg-red-100 text-red-700 rounded-full hover:bg-red-200 transition-colors duration-200"
                        title="Delete Event"
                      >
                        <TrashIcon className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-gray-600 text-sm mb-2">{event.description}</p>
                  <p className="text-gray-500 text-xs flex items-center">
                    <CalendarIcon className="h-4 w-4 mr-1" /> {new Date(event.date).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-10 text-gray-600 text-lg">
            Abhi koi event add nahi kiya hai. Apni career journey yahan record karein!
          </div>
        )}
      </div>
    </div>
  );
}

export default CareerTimeline;
