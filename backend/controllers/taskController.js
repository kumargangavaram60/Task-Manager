const data = require('../data/tasks');

const parseLocal = (dateStr) => {
    if (!dateStr) return null;
    if (typeof dateStr === 'string' && dateStr.includes('T')) {
        return new Date(dateStr);
    }
    return new Date(`${dateStr}T00:00`);
};

// Helper function to automatically complete tasks that have passed their due date
const autoCompleteOverdueTasks = () => {
    const today = new Date();
    
    data.tasks.forEach(task => {
        if (task.status === 'pending' && task.dueDate) {
            const due = parseLocal(task.dueDate);
            if (typeof task.dueDate === 'string' && task.dueDate.includes('T')) {
                if (due < today) {
                    task.status = 'completed';
                }
            } else {
                const todayMidnight = new Date(today);
                todayMidnight.setHours(0, 0, 0, 0);
                const dueMidnight = new Date(due);
                dueMidnight.setHours(0, 0, 0, 0);
                if (dueMidnight < todayMidnight) {
                    task.status = 'completed';
                }
            }
        }
    });
};

exports.getTasks = async (req, res) => {
    try {
        autoCompleteOverdueTasks();
        const sortedTasks = [...data.tasks].sort((a, b) => b.created_at - a.created_at);
        res.json({ tasks: sortedTasks });
    } catch (error) {
        console.error("Error fetching tasks:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};

exports.createTask = async (req, res) => {
    try {
        autoCompleteOverdueTasks();
        const { title, description, dueDate } = req.body;
        if (title === undefined || title === null || title.toString().trim() === '') {
            return res.status(400).json({ error: 'Title is required and cannot be empty' });
        }
        
        const newTask = {
            id: data.nextId++,
            title: title.toString().trim(),
            description: description || '',
            status: 'pending',
            dueDate: dueDate || null,
            created_at: new Date()
        };
        
        // If the task is created with a past due date, immediately mark it as completed
        if (newTask.dueDate) {
            const today = new Date();
            const due = parseLocal(newTask.dueDate);
            if (typeof newTask.dueDate === 'string' && newTask.dueDate.includes('T')) {
                if (due < today) {
                    newTask.status = 'completed';
                }
            } else {
                today.setHours(0, 0, 0, 0);
                due.setHours(0, 0, 0, 0);
                if (due < today) {
                    newTask.status = 'completed';
                }
            }
        }
        
        data.tasks.push(newTask);
        res.status(201).json(newTask);
    } catch (error) {
        console.error("Error creating task:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};

exports.updateTask = async (req, res) => {
    try {
        autoCompleteOverdueTasks();
        const { id } = req.params;
        const { title, description, status, dueDate } = req.body;
        
        const parsedId = parseInt(id);
        if (isNaN(parsedId)) {
            return res.status(400).json({ error: 'Invalid task ID format' });
        }
        
        const taskIndex = data.tasks.findIndex(t => t.id === parsedId);
        if (taskIndex === -1) {
            return res.status(404).json({ error: 'Task not found' });
        }
        
        const task = data.tasks[taskIndex];
        
        if (title !== undefined) {
            if (title === null || title.toString().trim() === '') {
                return res.status(400).json({ error: 'Title cannot be empty' });
            }
            task.title = title.toString().trim();
        }
        if (description !== undefined) task.description = description;
        if (status !== undefined) task.status = status;
        if (dueDate !== undefined) {
            task.dueDate = dueDate;
            // Check if updated date makes it overdue
            if (task.dueDate && task.status === 'pending') {
                const today = new Date();
                const due = parseLocal(task.dueDate);
                if (typeof task.dueDate === 'string' && task.dueDate.includes('T')) {
                    if (due < today) {
                        task.status = 'completed';
                    }
                } else {
                    today.setHours(0, 0, 0, 0);
                    due.setHours(0, 0, 0, 0);
                    if (due < today) {
                        task.status = 'completed';
                    }
                }
            }
        }
        
        res.json(task);
    } catch (error) {
        console.error("Error updating task:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};

exports.deleteTask = async (req, res) => {
    try {
        autoCompleteOverdueTasks();
        const { id } = req.params;
        const parsedId = parseInt(id);
        if (isNaN(parsedId)) {
            return res.status(400).json({ error: 'Invalid task ID format' });
        }
        
        const initialLength = data.tasks.length;
        data.tasks = data.tasks.filter(t => t.id !== parsedId);
        
        if (data.tasks.length === initialLength) {
            return res.status(404).json({ error: 'Task not found' });
        }
        
        res.json({ message: 'Task deleted successfully' });
    } catch (error) {
        console.error("Error deleting task:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};
