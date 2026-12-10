import { openDB } from 'idb'
import type { StudioStore } from '../models'

export interface StoredProject {
  id: string
  name: string
  updatedAt: number
  state: StudioStore
}

const dbPromise = openDB('lumishot', 1, {
  upgrade(db) {
    db.createObjectStore('projects', { keyPath: 'id' })
  },
})

export async function saveProject(project: StoredProject) {
  return (await dbPromise).put('projects', project)
}

export async function listProjects() {
  return (await dbPromise).getAll('projects') as Promise<StoredProject[]>
}

export async function getProject(id: string) {
  return (await dbPromise).get('projects', id) as Promise<StoredProject | undefined>
}

export async function deleteProject(id: string) {
  return (await dbPromise).delete('projects', id)
}
