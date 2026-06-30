import React, { useState } from 'react';

const CourseCreation = ({ userId }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const handleCreate = async () => {
    // 1. Create the course (Draft)
    const res = await fetch('/api/courses/random', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({ user_id: userId, topic: title })
    });
    const data = await res.json();
    
    // 2. Submit for AI review
    if (data.title) {
      await fetch(`/api/courses/${data.id}/submit`, { method: 'POST' });
      alert("Course created as draft and submitted for AI review!");
    }
  };

  return (
    <div className="p-4 border rounded shadow">
      <h2 className="text-xl font-bold mb-4">Create & Submit Course</h2>
      <input 
        className="border p-2 w-full mb-2"
        placeholder="Course Topic" 
        onChange={(e) => setTitle(e.target.value)} 
      />
      <button 
        className="bg-blue-600 text-white px-4 py-2 rounded"
        onClick={handleCreate}
      >
        Submit for AI Approval
      </button>
    </div>
  );
};

export default CourseCreation;
