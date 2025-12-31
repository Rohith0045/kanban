import React, { useState, useContext } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import TaskCard from './TaskCard';
import { BoardContext } from '../context/BoardContext';

const Column = ({ column, tasks }) => {
    const { setNodeRef } = useDroppable({
        id: column.id,
    });
    const { addTask, deleteColumn, updateColumnTitle } = useContext(BoardContext);

    const [isAdding, setIsAdding] = useState(false);
    const [newTaskContent, setNewTaskContent] = useState('');

    const [isEditingTitle, setIsEditingTitle] = useState(false);
    const [titleContent, setTitleContent] = useState(column.title);

    const handleAdd = () => {
        if (!newTaskContent.trim()) {
            setIsAdding(false);
            return;
        }
        addTask(column.id, newTaskContent);
        setNewTaskContent('');
        setIsAdding(false);
    };

    const handleTitleSubmit = () => {
        if (titleContent.trim() !== column.title) {
            updateColumnTitle(column.id, titleContent);
        }
        setIsEditingTitle(false);
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            handleAdd();
        }
    };

    return (
        <div className="column">
            <div className="column-header">
                {isEditingTitle ? (
                    <input
                        autoFocus
                        className="column-title-input"
                        value={titleContent}
                        onChange={(e) => setTitleContent(e.target.value)}
                        onBlur={handleTitleSubmit}
                        onKeyDown={(e) => { if (e.key === 'Enter') handleTitleSubmit(); }}
                    />
                ) : (
                    <h3 className="column-title" onClick={() => setIsEditingTitle(true)}>
                        {column.title}
                        <span className="task-count">{tasks.length}</span>
                    </h3>
                )}
                <button
                    className="delete-column-btn"
                    onClick={() => { if (window.confirm('Delete this column?')) deleteColumn(column.id); }}
                    title="Delete Column"
                >
                    ×
                </button>
            </div>

            <SortableContext
                id={column.id}
                items={tasks.map((task) => task.id)}
                strategy={verticalListSortingStrategy}
            >
                <div ref={setNodeRef} className="task-list">
                    {tasks.map((task) => (
                        <TaskCard key={task.id} task={task} />
                    ))}
                </div>
            </SortableContext>

            <div className="add-task-container">
                {isAdding ? (
                    <div className="add-task-form">
                        <input
                            autoFocus
                            type="text"
                            value={newTaskContent}
                            onChange={(e) => setNewTaskContent(e.target.value)}
                            onBlur={() => setIsAdding(false)}
                            onKeyDown={handleKeyDown}
                            placeholder="Enter task content..."
                            className="add-task-input"
                        />
                        <button onMouseDown={handleAdd} className="add-task-btn confirm">Add</button>
                    </div>
                ) : (
                    <button onClick={() => setIsAdding(true)} className="add-task-btn">+ Add Task</button>
                )}
            </div>
        </div>
    );
};

export default Column;
