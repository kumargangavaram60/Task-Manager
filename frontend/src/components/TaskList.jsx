import React from 'react';
import TaskItem from './TaskItem';

function TaskList({ tasks, onToggleStatus, onEdit, onDelete }) {
  return (
    <ul className="task-list">
      {tasks.map(task => (
        <TaskItem 
          key={task.id} 
          task={task} 
          onToggleStatus={onToggleStatus}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}

export default TaskList;
