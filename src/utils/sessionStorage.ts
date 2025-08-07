export const TODOS_STORAGE_KEY = 'todos';

import type { Todo } from '../types/Todo';

/**
 * Validate that a value is a Todo array with the minimal required shape.
 */
export function isValidTodos(value: unknown): value is Todo[] {
  if (!Array.isArray(value)) return false;
  return value.every(
    item =>
      item &&
      typeof item === 'object' &&
      typeof (item as Todo).id === 'string' &&
      typeof (item as Todo).title === 'string' &&
      typeof (item as Todo).completed === 'boolean'
  );
}

/**
 * Load todos from sessionStorage.
 * Returns an empty array when no data or invalid data is found.
 */
export function loadTodos(): Todo[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.sessionStorage.getItem(TODOS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (isValidTodos(parsed)) {
      return parsed as Todo[];
    }
  } catch {
    // Parsing or access error – fall through to clear
  }
  // Invalid data; clear key and return empty array
  try {
    window.sessionStorage.removeItem(TODOS_STORAGE_KEY);
  } catch {
    // ignore
  }
  return [];
}

/**
 * Persist todos to sessionStorage.
 * Will throw if sessionStorage errors (e.g., QuotaExceededError).
 */
export function saveTodos(todos: Todo[]): void {
  if (typeof window === 'undefined') return;
  const serialized = JSON.stringify(todos);
  window.sessionStorage.setItem(TODOS_STORAGE_KEY, serialized);
}
