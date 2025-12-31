import React, { useContext, useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { BoardContext } from '../context/BoardContext';

const TaskCard = ({ task }) => {
    const { deleteTask, updateTask } = useContext(BoardContext);
    const [isEditing, setIsEditing] = useState(false);
    const [content, setContent] = useState(task.content);

    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: task.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    const handleDelete = (e) => {
        e.stopPropagation();
        e.preventDefault();
        deleteTask(task.id);
    };

    const handlePriorityChange = (e) => {
        e.stopPropagation();
        // Don't drag when changing priority
        updateTask(task.id, undefined, e.target.value);
    };

    const handleContentBlur = () => {
        if (content.trim() !== task.content) {
            updateTask(task.id, content, undefined);
        }
        setIsEditing(false);
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            handleContentBlur();
        }
    };

    const toggleEdit = (e) => {
        // Prevent drag if necessary, but sortable usually handles click vs drag
        setIsEditing(true);
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            className={`task-card group priority-${task.priority || 'low'}`}
            onDoubleClick={toggleEdit}
        >
            <div className="task-header">
                <select
                    className={`priority-select ${task.priority || 'low'}`}
                    value={task.priority || 'low'}
                    onChange={handlePriorityChange}
                    onPointerDown={(e) => e.stopPropagation()}
                >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                </select>
                <button
                    className="delete-task-btn"
                    onPointerDown={handleDelete}
                >
                    ×
                </button>
            </div>

            {isEditing ? (
                <textarea
                    autoFocus
                    className="task-edit-input"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    onBlur={handleContentBlur}
                    onKeyDown={handleKeyDown}
                    onPointerDown={(e) => e.stopPropagation()}
                />
            ) : (
                <div className="task-content">
                    {task.content}
                </div>
            )}
        </div>
    );
};

export default TaskCard;
