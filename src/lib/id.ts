/** crypto.randomUUID hanya ada di HTTPS/localhost, jadi disediakan cadangan untuk akses lewat IP LAN. */
export const createId = (): string =>
  crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
