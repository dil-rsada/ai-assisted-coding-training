import React, { useEffect, useState } from 'react';
import type { Todo } from '../types/Todo';
import { v4 as uuidv4 } from 'uuid';
import { TodoContext } from './TodoContextType';
import { loadTodos, saveTodos } from '../utils/sessionStorage';
import { Snackbar } from '@mui/material';

export const TodoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Hydrate initial state from sessionStorage
  const [todos, setTodos] = useState<Todo[]>(() => loadTodos());
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const addTodo = (title: string, description: string) => {
    const newTodo: Todo = {
      id: uuidv4(),
      title,
      description,
      completed: false,
      createdAt: new Date(),
    };
    setTodos([...todos, newTodo]);
  };

  const editTodo = (id: string, updates: Partial<Todo>) => {
    setTodos(todos.map(todo => (todo.id === id ? { ...todo, ...updates } : todo)));
  };

  const toggleTodoCompletion = (id: string) => {
    setTodos(todos.map(todo => (todo.id === id ? { ...todo, completed: !todo.completed } : todo)));
  };

  const deleteTodo = (id: string) => {
    setTodos(todos.filter(todo => todo.id !== id));
  };

  // Persist todos on every change
  useEffect(() => {
    try {
      saveTodos(todos);
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === 'QuotaExceededError') {
        console.warn('Storage quota exceeded – your latest changes may not be saved.');
        setToastMessage('Storage quota exceeded – your latest changes may not be saved.');
      }
    }
  }, [todos]);

  return (
    <TodoContext.Provider value={{ todos, addTodo, editTodo, toggleTodoCompletion, deleteTodo }}>
      {children}
      <Snackbar
        open={Boolean(toastMessage)}
        autoHideDuration={6000}
        onClose={() => setToastMessage(null)}
        message={toastMessage}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </TodoContext.Provider>
  );
};

// No re-exports to avoid react-refresh/only-export-components error
