import React, { useState } from 'react';
import { Plus, Calendar, AlignLeft } from 'lucide-react';

function TaskForm({ onAddTask, loading }) {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [description, setDescription] = useState('');
  const [showDetails, setShowDetails] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    onAddTask(newTaskTitle, dueDate || null, description.trim() || null);
    setNewTaskTitle('');
    setDueDate('');
    setDescription('');
    setShowDetails(false);
  };

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <div className="task-form-main-fields">
        <input
          type="text"
          className="task-input-large"
          placeholder="What needs to be done?"
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
        />
      </div>
      
      <div className="task-form-meta-actions">
        <div className="task-form-meta-inputs">
          <div className="date-input-container" title="Set due date & time (optional)">
            <Calendar size={16} className="date-icon" />
            <input
              type="datetime-local"
              className="date-input"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
          <button 
            type="button" 
            className={`btn-secondary-action toggle-details-btn ${showDetails ? 'active' : ''}`}
            onClick={() => setShowDetails(!showDetails)}
            title="Add notes (optional)"
          >
            <AlignLeft size={16} />
            <span>Add Notes</span>
          </button>
        </div>
        
        <button type="submit" className="btn-primary" disabled={!newTaskTitle.trim() || loading}>
          <Plus size={18} />
          Add Task
        </button>
      </div>

      {showDetails && (
        <div className="task-form-details">
          <textarea
            className="task-textarea"
            placeholder="Add notes or description..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
          />
        </div>
      )}
    </form>
  );
}

export default TaskForm;
