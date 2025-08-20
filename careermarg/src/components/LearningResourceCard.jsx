// Nayi file banayein -> src/components/LearningResourceCard.jsx

import React from 'react';
import { ArrowTopRightOnSquareIcon, VideoCameraIcon, DocumentTextIcon, BookOpenIcon } from '@heroicons/react/24/outline';

// Yeh function resource ke type ke hisaab se sahi icon return karega
const getIconForType = (type) => {
  switch (type) {
    case 'Video':
      return <VideoCameraIcon className="h-6 w-6 text-red-500" />;
    case 'Article':
      return <DocumentTextIcon className="h-6 w-6 text-blue-500" />;
    case 'Course':
        return <BookOpenIcon className="h-6 w-6 text-green-500" />;
    default:
      return <DocumentTextIcon className="h-6 w-6 text-gray-500" />;
  }
};

function LearningResourceCard({ resource }) {
  if (!resource) {
    return null;
  }

  return (
    <div className="bg-white p-4 my-2 rounded-xl shadow-md border border-gray-200 flex items-center justify-between hover:shadow-lg hover:border-blue-300 transition-all duration-300">
      <div className="flex items-center">
        <div className="flex-shrink-0 mr-4 p-3 bg-gray-100 rounded-full">
          {getIconForType(resource.type)}
        </div>
        <div>
          <h4 className="text-md font-semibold text-gray-800">{resource.title}</h4>
          <p className="text-sm text-gray-500">{resource.type}</p>
        </div>
      </div>
      <a
        href={resource.url}
        target="_blank"
        rel="noopener noreferrer"
        className="px-4 py-2 bg-blue-100 text-blue-700 font-semibold rounded-lg text-sm hover:bg-blue-200 transition-colors duration-200 flex items-center"
        title="View Resource"
      >
        View
        <ArrowTopRightOnSquareIcon className="h-4 w-4 ml-2" />
      </a>
    </div>
  );
}

export default LearningResourceCard;
