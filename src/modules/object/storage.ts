import { get, update } from 'idb-keyval';

export interface SavedObject {
  id: string;
  name: string;
  thumbnail: string;
  embeddings: number[][];
}

const KEY = 'memento-objects';

export async function listObjects(): Promise<SavedObject[]> {
  return (await get<SavedObject[]>(KEY)) ?? [];
}

export function saveObject(obj: SavedObject) {
  return update<SavedObject[]>(KEY, (all = []) => [...all, obj]);
}

export function deleteObject(id: string) {
  return update<SavedObject[]>(KEY, (all = []) => all.filter((o) => o.id !== id));
}
