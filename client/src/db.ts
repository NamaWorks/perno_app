import type { Note } from "./types";

export const openDB = ():Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('notes-app', 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore('notes', {keyPath: 'id'})
    }
    request.onsuccess = () => {
      resolve(request.result)
    }
    request.onerror = () => {
      reject(request.error)
    }
  })
}

export const getNote = (id: string): Promise<Note | null> => {
  return new Promise((resolve, reject) => {
    openDB().then((db) => {
      const transaction = db.transaction('notes', 'readonly')
      const store = transaction.objectStore('notes')
      const request = store.get(id)
      request.onsuccess = () => {
        resolve(request.result ?? null)
      }
      request.onerror = () => {
        reject(request.error)
      }
    })
  })
}

export const putNote = (note:Note):Promise<void> => {
  return new Promise((resolve, reject) => {
    openDB().then((db) => {
      const transaction = db.transaction('notes', 'readwrite')
      const store = transaction.objectStore('notes')
      const request = store.put(note)
      request.onsuccess = () => {
        resolve()
      }
      request.onerror = () => {
        reject(request.error)
      }
    })
  })
} 