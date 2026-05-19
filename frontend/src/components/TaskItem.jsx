import React, { useState, useEffect } from 'react';
import { Trash2, Edit2, Check, X, Calendar, ChevronDown, ChevronUp, AlignLeft, Clock } from 'lucide-react';

function TaskItem({ task, onToggleStatus, onEdit, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDueDate, setEditDueDate] = useState(task.dueDate || '');
  const [editDescription, setEditDescription] = useState(task.description || '');
  const [timeTick, setTimeTick] = useState(0);

  useEffect(() => {
    if (!task.dueDate || task.status === 'completed') return;
    const interval = setInterval(() => {
      setTimeTick(t => t + 1);
    }, 30000);
    return () => clearInterval(interval);
  }, [task.dueDate, task.status]);

  const parseLocal = (dateStr) => {
    if (!dateStr) return null;
    if (typeof dateStr === 'string' && dateStr.includes('T')) {
      return new Date(dateStr);
    }
    return new Date(`${dateStr}T00:00`);
  };

  const getDatetimeLocalValue = (dateStr) => {
    if (!dateStr) return '';
    if (typeof dateStr === 'string' && dateStr.includes('T')) {
      return dateStr.substring(0, 16);
    }
    return `${dateStr}T00:00`;
  };

  const handleSave = () => {
    if (!editTitle.trim()) return;
    onEdit(task.id, editTitle, editDueDate || null, editDescription.trim() || null);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditTitle(task.title);
    setEditDueDate(task.dueDate || '');
    setEditDescription(task.description || '');
    setIsEditing(false);
  };

  const formatDueDate = (dateStr) => {
    if (!dateStr) return '';
    const date = parseLocal(dateStr);
    if (typeof dateStr === 'string' && dateStr.includes('T')) {
      return date.toLocaleString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
    }
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const isOverdue = (() => {
    if (!task.dueDate || task.status === 'completed') return false;
    const today = new Date();
    const due = parseLocal(task.dueDate);
    if (typeof task.dueDate === 'string' && task.dueDate.includes('T')) {
      return due < today;
    } else {
      today.setHours(0, 0, 0, 0);
      due.setHours(0, 0, 0, 0);
      return due < today;
    }
  })();

  const getCountdownInfo = (dueDateStr) => {
    if (!dueDateStr) return null;
    const now = new Date();
    const due = parseLocal(dueDateStr);
    const hasTime = typeof dueDateStr === 'string' && dueDateStr.includes('T');
    
    const diffMs = due.getTime() - now.getTime();
    const diffMins = Math.round(diffMs / 60000);
    const diffHours = Math.round(diffMs / 3600000);
    const diffDays = Math.round(diffMs / 86400000);
    
    // Overdue
    if (diffMs < 0) {
      if (!hasTime) {
        // Date only
        const todayMidnight = new Date();
        todayMidnight.setHours(0, 0, 0, 0);
        const dueMidnight = new Date(due);
        dueMidnight.setHours(0, 0, 0, 0);
        const daysDiff = Math.round((todayMidnight - dueMidnight) / 86400000);
        if (daysDiff === 0) {
          return { text: 'Due today', type: 'imminent' };
        }
        return { text: `Overdue by ${daysDiff} day${daysDiff > 1 ? 's' : ''}`, type: 'overdue' };
      } else {
        // Datetime
        const absMins = Math.abs(diffMins);
        if (absMins < 60) {
          return { text: `Overdue by ${absMins} min${absMins !== 1 ? 's' : ''}`, type: 'overdue' };
        }
        const absHours = Math.abs(diffHours);
        if (absHours < 24) {
          return { text: `Overdue by ${absHours} hour${absHours !== 1 ? 's' : ''}`, type: 'overdue' };
        }
        const absDays = Math.abs(diffDays);
        return { text: `Overdue by ${absDays} day${absDays !== 1 ? 's' : ''}`, type: 'overdue' };
      }
    }
    
    // Future due
    if (!hasTime) {
      // Date only
      const todayMidnight = new Date();
      todayMidnight.setHours(0, 0, 0, 0);
      const dueMidnight = new Date(due);
      dueMidnight.setHours(0, 0, 0, 0);
      const daysDiff = Math.round((dueMidnight - todayMidnight) / 86400000);
      if (daysDiff === 0) {
        return { text: 'Due today', type: 'imminent' };
      }
      if (daysDiff === 1) {
        return { text: 'Due tomorrow', type: 'imminent' };
      }
      return { text: `Due in ${daysDiff} days`, type: 'normal' };
    } else {
      // Datetime
      if (diffMins < 1) {
        return { text: 'Due now', type: 'imminent' };
      }
      if (diffMins < 60) {
        return { text: `Due in ${diffMins} min${diffMins !== 1 ? 's' : ''}`, type: 'imminent' };
      }
      if (diffHours < 24) {
        return { text: `Due in ${diffHours} hour${diffHours !== 1 ? 's' : ''}`, type: 'imminent' };
      }
      
      // Check if tomorrow
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const isTomorrow = due.toDateString() === tomorrow.toDateString();
      if (isTomorrow) {
        const timeStr = due.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
        return { text: `Due tomorrow at ${timeStr}`, type: 'normal' };
      }
      
      return { text: `Due in ${diffDays} days`, type: 'normal' };
    }
  };

  const countdown = getCountdownInfo(task.dueDate);

  const hasDescription = task.description && task.description.trim().length > 0;

  return (
    <li className={`task-item-container ${isOverdue ? 'item-overdue' : ''}`}>
      <div className="task-item">
        <div className="task-content">
          <input
            type="checkbox"
            className="checkbox"
            checked={task.status === 'completed'}
            onChange={() => onToggleStatus(task.id, task.status)}
          />
          {isEditing ? (
            <div className="edit-inputs-container">
              <input
                type="text"
                className="task-input edit-mode"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                placeholder="Task title"
              />
              <div className="edit-meta-row">
                <input
                  type="datetime-local"
                  className="date-input edit-mode"
                  value={getDatetimeLocalValue(editDueDate)}
                  onChange={(e) => setEditDueDate(e.target.value)}
                />
              </div>
              <textarea
                className="task-textarea edit-mode"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                placeholder="Add notes or description..."
                rows={2}
              />
            </div>
          ) : (
            <div className="task-details">
              <div className="task-title-row">
                <span 
                  className={`task-text ${task.status === 'completed' ? 'completed' : ''}`} 
                  onDoubleClick={() => setIsEditing(true)}
                >
                  {task.title}
                </span>
                
                {hasDescription && (
                  <button 
                    className={`btn-icon toggle-expand-btn ${isExpanded ? 'expanded' : ''}`}
                    onClick={() => setIsExpanded(!isExpanded)}
                    title={isExpanded ? "Collapse notes" : "Expand notes"}
                  >
                    {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                )}
              </div>

              <div className="task-meta-row">
                {task.dueDate && (
                  <span className={`due-date-badge ${isOverdue ? 'overdue' : ''}`}>
                    <Calendar size={12} />
                    {isOverdue ? 'Overdue: ' : 'Due: '} {formatDueDate(task.dueDate)}
                  </span>
                )}
                {task.dueDate && countdown && task.status !== 'completed' && (
                  <span className={`countdown-badge badge-${countdown.type}`}>
                    <Clock size={12} className="clock-icon" />
                    {countdown.text}
                  </span>
                )}
                {hasDescription && !isExpanded && (
                  <span className="notes-indicator-badge">
                    <AlignLeft size={11} /> Notes
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
        
        <div className="task-actions">
          {isEditing ? (
            <>
              <button className="btn-icon edit" onClick={handleSave} title="Save Task"><Check size={20} /></button>
              <button className="btn-icon delete" onClick={handleCancel} title="Cancel Edit"><X size={20} /></button>
            </>
          ) : (
            <>
              <button className="btn-icon edit" onClick={() => setIsEditing(true)} title="Edit Task"><Edit2 size={20} /></button>
              <button className="btn-icon delete" onClick={() => onDelete(task.id)} title="Delete Task"><Trash2 size={20} /></button>
            </>
          )}
        </div>
      </div>

      {/* Expandable Description Drawer */}
      {isExpanded && hasDescription && !isEditing && (
        <div className="task-description-panel">
          <p>{task.description}</p>
        </div>
      )}
    </li>
  );
}

export default TaskItem;
