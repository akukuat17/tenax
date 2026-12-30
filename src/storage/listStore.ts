import { storage } from './adapter'

/** Daftar berisi data ber-id di localStorage, bisa dipantau oleh React. */
export function createListStore<T extends { id: string }>(key: string, isItem: (value: unknown) => value is T) {
  const isList = (value: unknown): value is T[] => Array.isArray(value) && value.every(isItem)
  // Satu data rusak tidak boleh menyembunyikan yang lain.
  const salvage = (value: unknown): T[] => (Array.isArray(value) ? value.filter(isItem) : [])

  let cache: T[] | null = null
  const listeners = new Set<() => void>()
  const notify = () => listeners.forEach((listener) => listener())
  const getAll = (): T[] => (cache ??= storage.read(key, isList, [], salvage))

  const commit = (next: T[]) => {
    storage.write(key, next)
    cache = next
    notify()
  }

  window.addEventListener('storage', (event) => {
    if (event.key !== key && event.key !== null) return
    cache = null
    notify()
  })

  return {
    getAll,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => void listeners.delete(listener)
    },
    save(item: T) {
      const all = getAll()
      const exists = all.some((other) => other.id === item.id)
      commit(exists ? all.map((other) => (other.id === item.id ? item : other)) : [...all, item])
    },
    /** Menambah atau menimpa banyak data dalam satu kali tulis. */
    saveMany(items: T[]) {
      const merged = new Map(getAll().map((item) => [item.id, item]))
      items.forEach((item) => merged.set(item.id, item))
      commit([...merged.values()])
    },
    removeWhere(match: (item: T) => boolean) {
      commit(getAll().filter((item) => !match(item)))
    },
    remove(id: string) {
      commit(getAll().filter((item) => item.id !== id))
    },
  }
}
