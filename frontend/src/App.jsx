import React, { useState, useEffect } from 'react';
import { ListTodo, ClipboardList, AlertCircle, X, Sparkles, CheckCircle2, Circle, Search, Palette } from 'lucide-react';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import { fetchTasksAPI, createTaskAPI, updateTaskAPI, deleteTaskAPI } from './services/api';
import './index.css';

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('task-theme') || 'slate';
  });

  useEffect(() => {
    document.body.className = '';
    document.body.classList.add(`theme-${theme}`);
    localStorage.setItem('task-theme', theme);
  }, [theme]);

  const cycleTheme = () => {
    const themes = ['slate', 'orchid', 'light'];
    const nextIndex = (themes.indexOf(theme) + 1) % themes.length;
    setTheme(themes[nextIndex]);
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const showError = (msg) => {
    setError(msg);
    setTimeout(() => setError(null), 5000);
  };

  const loadTasks = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchTasksAPI();
      setTasks(data.tasks || []);
    } catch (err) {
      console.error(err);
      showError('Could not load tasks. Please ensure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddTask = async (title, dueDate, description) => {
    try {
      setError(null);
      const newTask = await createTaskAPI(title, dueDate, description);
      setTasks([newTask, ...tasks]);
    } catch (err) {
      console.error(err);
      showError('Could not add the task.');
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === 'completed' ? 'pending' : 'completed';
    setTasks(tasks.map(t => t.id === id ? { ...t, status: newStatus } : t));
    try {
      setError(null);
      await updateTaskAPI(id, { status: newStatus });
    } catch (err) {
      console.error(err);
      loadTasks();
      showError('Failed to update the task status.');
    }
  };

  const parseLocal = (dateStr) => {
    if (!dateStr) return null;
    if (typeof dateStr === 'string' && dateStr.includes('T')) {
      return new Date(dateStr);
    }
    return new Date(`${dateStr}T00:00`);
  };

  const handleEditTask = async (id, newTitle, newDueDate, newDescription) => {
    let newStatus = undefined;
    if (newDueDate) {
      const today = new Date();
      const due = parseLocal(newDueDate);
      if (typeof newDueDate === 'string' && newDueDate.includes('T')) {
        if (due < today) {
          newStatus = 'completed';
        }
      } else {
        today.setHours(0, 0, 0, 0);
        due.setHours(0, 0, 0, 0);
        if (due < today) {
          newStatus = 'completed';
        }
      }
    }

    setTasks(tasks.map(t => {
      if (t.id === id) {
        return { 
          ...t, 
          title: newTitle, 
          dueDate: newDueDate,
          description: newDescription,
          status: newStatus !== undefined ? newStatus : t.status 
        };
      }
      return t;
    }));

    try {
      setError(null);
      await updateTaskAPI(id, { 
        title: newTitle, 
        dueDate: newDueDate,
        description: newDescription,
        ...(newStatus !== undefined && { status: newStatus })
      });
    } catch (err) {
      console.error(err);
      loadTasks();
      showError('Failed to save the task.');
    }
  };

  const handleDeleteTask = async (id) => {
    setTasks(tasks.filter(t => t.id !== id));
    try {
      setError(null);
      await deleteTaskAPI(id);
    } catch (err) {
      console.error(err);
      loadTasks();
      showError('Failed to delete the task.');
    }
  };

  // Stats Calculations
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  const completionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Filter Tasks
  const filteredTasks = tasks.filter(t => {
    const matchesFilter = 
      filter === 'all' ||
      (filter === 'pending' && t.status === 'pending') ||
      (filter === 'completed' && t.status === 'completed');
      
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="app-container">
      <header className="header">
        <h1 className="header-title">
          <Sparkles size={32} className="sparkle-icon" />
          Task Master
        </h1>
        <div className="header-actions">
          {totalTasks > 0 && (
            <span className="task-counter-badge">
              {completedTasks}/{totalTasks} Done
            </span>
          )}
          <button className="theme-toggle-btn" onClick={cycleTheme} title="Cycle theme color">
            <Palette size={18} />
          </button>
        </div>
      </header>

      {/* Error Banner */}
      {error && (
        <div className="error-banner">
          <AlertCircle size={20} />
          <span>{error}</span>
          <button onClick={() => setError(null)} className="btn-icon close-btn" title="Dismiss">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Stats Dashboard Card */}
      {totalTasks > 0 && (
        <div className="stats-card">
          <div className="stats-header">
            <div className="stats-info">
              <h2>Your Progress</h2>
              <p>{completedTasks} of {totalTasks} tasks completed</p>
            </div>
            <span className="stats-percentage">{completionPercentage}%</span>
          </div>
          <div className="progress-bar-bg">
            <div className="progress-bar-fill" style={{ width: `${completionPercentage}%` }}></div>
          </div>
        </div>
      )}

      {/* Task Input Form */}
      <TaskForm onAddTask={handleAddTask} loading={loading} />

      {/* Filters & Actions bar */}
      {totalTasks > 0 && (
        <div className="filter-bar">
          <div className="filter-tabs">
            <button className={`tab-btn ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
              All
            </button>
            <button className={`tab-btn ${filter === 'pending' ? 'active' : ''}`} onClick={() => setFilter('pending')}>
              Active
            </button>
            <button className={`tab-btn ${filter === 'completed' ? 'active' : ''}`} onClick={() => setFilter('completed')}>
              Completed
            </button>
          </div>
        </div>
      )}

      {/* Real-time Search Bar */}
      {totalTasks > 0 && (
        <div className="search-bar-container">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="search-input-field"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button className="clear-search-btn" onClick={() => setSearchQuery('')} title="Clear search">
              <X size={14} />
            </button>
          )}
        </div>
      )}

      {loading ? (
        <div className="spinner-container">
          <div className="spinner"></div>
          <p>Loading your workspace...</p>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="empty-state">
          <ClipboardList size={64} className="empty-icon" />
          <h2>
            {searchQuery 
              ? 'No matching tasks found' 
              : filter === 'all' 
                ? 'No tasks yet' 
                : `No ${filter} tasks`}
          </h2>
          <p>
            {searchQuery 
              ? 'Try refining your search keyword.' 
              : filter === 'all' 
                ? 'Add a task above to get started!' 
                : 'Try filtering for other tasks.'}
          </p>
        </div>
      ) : (
        <TaskList 
          tasks={filteredTasks}
          onToggleStatus={handleToggleStatus}
          onEdit={handleEditTask}
          onDelete={handleDeleteTask}
        />
      )}
    </div>
  );
}

export default App;
