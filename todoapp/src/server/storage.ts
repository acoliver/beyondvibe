import { readFile, writeFile, readdir, unlink, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import { homedir } from 'os';
import { join } from 'path';
import type { TodoList, TodoListMeta } from '@/types';
import { nowTimestamp, nameToFilename } from '@/utils';

const STORAGE_DIR = join(homedir(), '.todoapp/lists');

/**
 * Ensure the storage directory exists
 */
export async function ensureStorageDir(): Promise<void> {
  if (!existsSync(STORAGE_DIR)) {
    await mkdir(STORAGE_DIR, { recursive: true });
  }
}

/**
 * Get all available lists (metadata only)
 */
export async function listAllLists(): Promise<TodoListMeta[]> {
  await ensureStorageDir();

  try {
    const files = await readdir(STORAGE_DIR);
    const jsonFiles = files.filter((f) => f.endsWith('.json'));

    const lists: TodoListMeta[] = [];

    for (const file of jsonFiles) {
      try {
        const content = await readFile(join(STORAGE_DIR, file), 'utf-8');
        const list: TodoList = JSON.parse(content);
        lists.push({
          name: list.name,
          filename: file.replace('.json', ''),
          createdAt: list.createdAt,
          updatedAt: list.updatedAt,
          todoCount: list.todos.length,
          completedCount: list.todos.filter((t) => t.done).length,
        });
      } catch {
        // Skip invalid files
        console.error(`Failed to read list file: ${file}`);
      }
    }

    // Sort by most recently updated
    lists.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

    return lists;
  } catch (error) {
    console.error('Failed to list todos:', error);
    return [];
  }
}

/**
 * Load a specific list by filename
 */
export async function loadList(filename: string): Promise<TodoList | null> {
  await ensureStorageDir();

  const filePath = join(STORAGE_DIR, `${filename}.json`);

  try {
    const content = await readFile(filePath, 'utf-8');
    return JSON.parse(content);
  } catch {
    return null;
  }
}

/**
 * Save a list to disk
 */
export async function saveList(list: TodoList): Promise<void> {
  await ensureStorageDir();

  const filePath = join(STORAGE_DIR, `${list.filename}.json`);
  const content = JSON.stringify(list, null, 2);

  await writeFile(filePath, content, 'utf-8');
}

/**
 * Create a new list
 */
export async function createList(name: string): Promise<TodoList> {
  await ensureStorageDir();

  const filename = nameToFilename(name);
  const timestamp = nowTimestamp();

  // Check if file already exists
  const existingPath = join(STORAGE_DIR, `${filename}.json`);
  if (existsSync(existingPath)) {
    // Add number suffix to make unique
    let counter = 1;
    let uniqueFilename = `${filename}-${counter}`;
    while (existsSync(join(STORAGE_DIR, `${uniqueFilename}.json`))) {
      counter++;
      uniqueFilename = `${filename}-${counter}`;
    }
    const list: TodoList = {
      name,
      filename: uniqueFilename,
      createdAt: timestamp,
      updatedAt: timestamp,
      todos: [],
    };
    await saveList(list);
    return list;
  }

  const list: TodoList = {
    name,
    filename,
    createdAt: timestamp,
    updatedAt: timestamp,
    todos: [],
  };

  await saveList(list);
  return list;
}

/**
 * Delete a list
 */
export async function deleteList(filename: string): Promise<boolean> {
  const filePath = join(STORAGE_DIR, `${filename}.json`);

  try {
    await unlink(filePath);
    return true;
  } catch {
    return false;
  }
}

/**
 * Check if a list exists
 */
export function listExists(filename: string): boolean {
  const filePath = join(STORAGE_DIR, `${filename}.json`);
  return existsSync(filePath);
}
