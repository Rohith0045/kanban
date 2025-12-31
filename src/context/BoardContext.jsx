import React, { createContext, useState, useEffect } from 'react';
import { initialData } from '../data/initialData';
import { v4 as uuidv4 } from 'uuid';

export const BoardContext = createContext();

export const BoardProvider = ({ children }) => {
    const [data, setData] = useState(() => {
        const savedData = localStorage.getItem('kanban-data');
        return savedData ? JSON.parse(savedData) : initialData;
    });

    useEffect(() => {
        localStorage.setItem('kanban-data', JSON.stringify(data));
    }, [data]);

    const updateData = (newData) => {
        setData(newData);
    };

    const addTask = (columnId, content) => {
        const newTaskId = `task-${uuidv4()}`;
        const newTask = {
            id: newTaskId,
            content,
            priority: 'low' // Default priority
        };

        const newData = {
            ...data,
            tasks: {
                ...data.tasks,
                [newTaskId]: newTask,
            },
            columns: {
                ...data.columns,
                [columnId]: {
                    ...data.columns[columnId],
                    taskIds: [...data.columns[columnId].taskIds, newTaskId],
                },
            },
        };
        setData(newData);
    };

    const deleteTask = (taskId) => {
        const newTasks = { ...data.tasks };
        delete newTasks[taskId];

        const newColumns = { ...data.columns };

        for (const colId in newColumns) {
            newColumns[colId] = {
                ...newColumns[colId],
                taskIds: newColumns[colId].taskIds.filter(id => id !== taskId)
            };
        }

        const newData = {
            ...data,
            tasks: newTasks,
            columns: newColumns,
        };
        setData(newData);
    };

    const updateTask = (taskId, newContent, newPriority) => {
        const newData = {
            ...data,
            tasks: {
                ...data.tasks,
                [taskId]: {
                    ...data.tasks[taskId],
                    content: newContent !== undefined ? newContent : data.tasks[taskId].content,
                    priority: newPriority !== undefined ? newPriority : data.tasks[taskId].priority,
                },
            },
        };
        setData(newData);
    };

    const addColumn = (title) => {
        const newColumnId = `col-${uuidv4()}`;
        const newColumn = {
            id: newColumnId,
            title,
            taskIds: [],
        };

        const newData = {
            ...data,
            columns: {
                ...data.columns,
                [newColumnId]: newColumn,
            },
            columnOrder: [...data.columnOrder, newColumnId],
        };
        setData(newData);
    };

    const deleteColumn = (columnId) => {
        const newColumns = { ...data.columns };
        delete newColumns[columnId];

        const newColumnOrder = data.columnOrder.filter(id => id !== columnId);

        // Optional: Delete tasks associated with the column or keep them orphaned?
        // Better to delete tasks to avoid memory leaks in data structure
        // But for now keeping it simple.

        const newData = {
            ...data,
            columns: newColumns,
            columnOrder: newColumnOrder,
        };
        setData(newData);
    };

    const updateColumnTitle = (columnId, newTitle) => {
        const newData = {
            ...data,
            columns: {
                ...data.columns,
                [columnId]: {
                    ...data.columns[columnId],
                    title: newTitle,
                },
            },
        };
        setData(newData);
    };

    return (
        <BoardContext.Provider value={{
            data,
            updateData,
            addTask,
            deleteTask,
            updateTask,
            addColumn,
            deleteColumn,
            updateColumnTitle
        }}>
            {children}
        </BoardContext.Provider>
    );
};
