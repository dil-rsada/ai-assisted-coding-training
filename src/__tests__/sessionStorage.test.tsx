import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loadTodos, saveTodos, isValidTodos, TODOS_STORAGE_KEY } from '../utils/sessionStorage';
import type { Todo } from '../types/Todo';

const mockTodo: Todo = {
  id: '1',
  title: 'Mock',
  description: 'mock',
  completed: false,
  createdAt: new Date(),
};

// Helper to mock sessionStorage
class SessionStorageMock {
  store: Record<string, string> = {};
  clear() {
    this.store = {};
  }
  getItem(key: string) {
    return this.store[key] ?? null;
  }
  setItem(key: string, value: string) {
    this.store[key] = value;
  }
  removeItem(key: string) {
    delete this.store[key];
  }
}

// Attach a minimal window mock for utils to reference
const globalWithWindow = globalThis as unknown as { window: Window };
globalWithWindow.window = {
  sessionStorage: new SessionStorageMock() as unknown as Storage,
} as Window;

describe('sessionStorage utils', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  it('isValidTodos identifies correct shape', () => {
    expect(isValidTodos([mockTodo])).toBe(true);
    // Passing an object that does not satisfy Todo shape should return false
    expect(isValidTodos([{ foo: 'bar' } as unknown as Todo])).toBe(false);
  });

  it('loadTodos returns empty array when none stored', () => {
    expect(loadTodos()).toEqual([]);
  });

  it('loadTodos hydrates valid todos', () => {
    window.sessionStorage.setItem(TODOS_STORAGE_KEY, JSON.stringify([mockTodo]));
    const result = loadTodos();
    expect(result.length).toBe(1);
    expect(result[0].id).toBe('1');
  });

  it('loadTodos clears corrupt data', () => {
    window.sessionStorage.setItem(TODOS_STORAGE_KEY, 'not json');
    const result = loadTodos();
    expect(result).toEqual([]);
    expect(window.sessionStorage.getItem(TODOS_STORAGE_KEY)).toBeNull();
  });

  it('saveTodos persists data', () => {
    saveTodos([mockTodo]);
    const stored = window.sessionStorage.getItem(TODOS_STORAGE_KEY);
    expect(stored).not.toBeNull();
    expect(JSON.parse(stored as string)[0].id).toBe('1');
  });

  it('saveTodos throws on quota exceeded', () => {
    vi.spyOn(window.sessionStorage, 'setItem').mockImplementation(() => {
      throw new DOMException('QuotaExceededError', 'QuotaExceededError');
    });
    expect(() => saveTodos([mockTodo])).toThrow(DOMException);
  });
});
