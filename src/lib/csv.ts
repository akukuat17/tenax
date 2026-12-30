/** Sel yang diawali = + - @ bisa dijalankan sebagai rumus oleh aplikasi lembar kerja. */
const RISKY = /^[=+\-@\t\r]/

const cell = (value: string | number) => {
  const text = typeof value === 'string' && RISKY.test(value) ? `'${value}` : String(value)
  return /[",;\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

export const toCsv = (rows: (string | number)[][]) => rows.map((row) => row.map(cell).join(',')).join('\r\n')

/** Membaca CSV berpemisah koma atau titik koma (Excel berbahasa Indonesia memakai titik koma). */
export function parseCsv(input: string): string[][] {
  const text = input.replace(/^\uFEFF/, '')
  const header = text.slice(0, text.indexOf('\n') + 1 || text.length)
  const separator = header.split(';').length > header.split(',').length ? ';' : ','
  const rows: string[][] = []
  let row: string[] = []
  let value = ''
  let quoted = false
  const endCell = () => {
    row.push(value.startsWith("'") && RISKY.test(value.slice(1)) ? value.slice(1) : value)
    value = ''
  }
  const endRow = () => {
    endCell()
    if (row.some((c) => c !== '')) rows.push(row)
    row = []
  }
  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    if (quoted) {
      if (char !== '"') value += char
      else if (text[i + 1] === '"') value += text[++i]
      else quoted = false
    } else if (char === '"' && value === '') quoted = true
    else if (char === separator) endCell()
    else if (char === '\n') endRow()
    else if (char !== '\r') value += char
  }
  if (value !== '' || row.length) endRow()
  return rows
}
