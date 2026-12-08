// Builds the shared ledger workbook (Summary, Business, Stock Market, Personal, Savings, Investments).
export type Entry = { date: string; description: string; income: number; expense: number; payment: string }
type Input = { business: Entry[]; personal: Entry[]; filename: string }

const FONT = 'Calibri' // change here if your Excel uses another font
const BLUE = 'FF0070C0', GREEN = 'FF00B050', RED = 'FFFF0000', GREY = 'FF404040', TAN = 'FFC9C3B0', NAVY = 'FF0B4F8A', LEAF = 'FF2DAA6B'
const INR = '"₹ "#,##0.00;-"₹ "#,##0.00'
const line = { bottom: { style: 'thin', color: { argb: TAN } } }
const sheetOptions = (tab: string) => ({ properties: { tabColor: { argb: tab } }, views: [{ showGridLines: false, zoomScale: 120 }] })
const day = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)) }
const sum = (rows: Entry[], key: 'income' | 'expense') => rows.reduce((total, row) => total + row[key], 0)

function banner(ws: any, from: number, to: number, text: string) {
  ws.mergeCells(1, from, 1, to)
  const c = ws.getCell(1, from)
  c.value = text
  c.font = { name: FONT, size: 22, color: { argb: 'FFFFFFFF' } }
  c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: GREY } }
  c.alignment = { horizontal: 'center', vertical: 'middle' }
}

function headers(ws: any, row: number, col: number, labels: string[]) {
  labels.forEach((label, i) => {
    const c = ws.getCell(row, col + i)
    c.value = label
    c.font = { name: FONT, size: 14, color: { argb: BLUE } }
    c.alignment = { horizontal: 'center', vertical: 'middle' }
    c.border = line
  })
}

function blankRow(ws: any, row: number, col: number, count: number) {
  for (let k = 0; k < count; k++) { const c = ws.getCell(row, col + k); c.border = line; c.font = { name: FONT, size: 12 }; c.alignment = { horizontal: 'center', vertical: 'middle' } }
  ws.getRow(row).height = 26
}

function ledger(wb: any, name: string, tab: string, cols: string[], widths: number[], entries: Entry[], payment: boolean) {
  const ws = wb.addWorksheet(name, sheetOptions(tab))
  widths.forEach((w, i) => { ws.getColumn(i + 1).width = w })
  ws.getRow(1).height = 42
  banner(ws, 1, cols.length, name.toUpperCase())
  headers(ws, 3, 1, cols)
  ws.autoFilter = { from: { row: 3, column: 1 }, to: { row: 3, column: cols.length } }
  for (let i = 0; i < Math.max(entries.length, 25); i++) {
    const r = 4 + i, e = entries[i]
    blankRow(ws, r, 1, cols.length)
    if (!e) continue
    const vals = [day(e.date), e.description, e.income || null, e.expense || null, payment ? e.payment : null]
    vals.slice(0, cols.length).forEach((v, k) => {
      const c = ws.getCell(r, k + 1)
      if (v !== null) c.value = v
      c.font = { name: FONT, size: 12, color: { argb: k === 2 ? GREEN : k === 3 ? RED : 'FF000000' } }
      if (k === 0) c.numFmt = 'dd mmmm yyyy'
      if (k === 2 || k === 3) c.numFmt = INR
    })
  }
}

function stockMarket(wb: any) {
  const ws = wb.addWorksheet('Stock Market', sheetOptions(NAVY))
  ws.getRow(1).height = 42
  const panels = [
    { at: 1, name: 'STOCKS', cols: ['DATE', 'DESCRIPTION', 'PROFIT', 'LOSS'] },
    { at: 6, name: 'F&O', cols: ['DATE', 'DESCRIPTION', 'PROFIT', 'LOSS', 'MONTHLY P&L'] },
    { at: 12, name: 'DIVIDEND', cols: ['DATE', 'DESCRIPTION', 'DIVIDEND'] },
  ]
  panels.forEach(({ at, name, cols }) => {
    cols.forEach((_, k) => { ws.getColumn(at + k).width = k === 1 ? 30 : 16 })
    banner(ws, at, at + cols.length - 1, name)
    const L = (n: number) => ws.getColumn(n).letter
    const total = (row: number, label: string, formula: string, color: string) => {
      const a = ws.getCell(row, at), b = ws.getCell(row, at + 2)
      a.value = label; a.font = { name: FONT, size: 14, color: { argb: color } }
      b.value = { formula, result: 0 }; b.numFmt = INR; b.font = { name: FONT, size: 14, color: { argb: color } }
    }
    if (name === 'DIVIDEND') total(5, 'Net', `SUM(${L(at + 2)}8:${L(at + 2)}300)`, 'FF000000')
    else {
      total(3, 'Total Profit', `SUM(${L(at + 2)}8:${L(at + 2)}300)`, GREEN)
      total(4, 'Total Loss', `SUM(${L(at + 3)}8:${L(at + 3)}300)`, RED)
      total(5, 'Net', `${L(at + 2)}3-${L(at + 2)}4`, 'FF000000')
    }
    headers(ws, 7, at, cols)
    for (let r = 8; r < 33; r++) blankRow(ws, r, at, cols.length)
  })
}

function chartImage(groups: { name: string; inc: number; exp: number }[]) {
  const W = 1280, H = 760, cv = document.createElement('canvas')
  cv.width = W; cv.height = H
  const g = cv.getContext('2d')!
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H)
  g.fillStyle = '#595959'; g.font = `34px ${FONT}, sans-serif`; g.textAlign = 'center'; g.fillText('Personal Finance', W / 2, 62)
  const top = Math.max(1, ...groups.map((x) => Math.max(x.inc, x.exp))) * 1.1
  const bottom = Math.min(0, ...groups.map((x) => x.inc - x.exp)) * 1.2
  const y = (v: number) => 110 + (top - v) / (top - bottom) * (H - 290)
  g.font = `22px ${FONT}, sans-serif`; g.strokeStyle = '#d9d9d9'; g.lineWidth = 1
  for (let i = 0; i <= 5; i++) {
    const v = bottom + (top - bottom) * i / 5
    g.beginPath(); g.moveTo(190, y(v)); g.lineTo(W - 40, y(v)); g.stroke()
    g.fillStyle = '#595959'; g.textAlign = 'right'; g.fillText(`₹ ${Math.round(v).toLocaleString('en-IN')}`, 170, y(v) + 8)
  }
  const slot = (W - 230) / groups.length
  groups.forEach((x, i) => {
    const cx = 190 + slot * i + slot / 2
    ;[[x.inc, '#0a84ff'], [x.exp, '#6db8ff'], [x.inc - x.exp, '#2eaf6b']].forEach(([v, color], k) => {
      g.fillStyle = color as string
      const bx = cx - 100 + k * 70, y0 = y(0), y1 = y(v as number)
      g.fillRect(bx, Math.min(y0, y1), 56, Math.abs(y1 - y0))
    })
    g.fillStyle = '#595959'; g.textAlign = 'center'; g.fillText(x.name, cx, H - 110)
  })
  ;[['Income', '#0a84ff'], ['Expense', '#6db8ff'], ['Net', '#2eaf6b']].forEach(([label, color], i) => {
    g.fillStyle = color; g.fillRect(430 + i * 190, H - 62, 20, 20); g.fillStyle = '#595959'; g.textAlign = 'left'; g.fillText(label, 460 + i * 190, H - 44)
  })
  return cv.toDataURL('image/png')
}

function summary(wb: any, business: Entry[], personal: Entry[]) {
  const ws = wb.addWorksheet('Summary', sheetOptions('FF7F7F7F'))
  const bi = sum(business, 'income'), be = sum(business, 'expense'), pi = sum(personal, 'income'), pe = sum(personal, 'expense')
  ws.getColumn(1).width = 34; ws.getColumn(2).width = 3; ws.getColumn(11).width = 3; ws.getColumn(12).width = 34
  const kpis: [string, number, string][] = [
    ['TOTAL BUSINESS INCOME', bi, GREEN], ['TOTAL BUSINESS EXPENSE', be, RED], ['TOTAL STOCK MARKET PROFIT', 0, GREEN], ['TOTAL STOCK MARKET LOSS', 0, RED],
    ['TOTAL PERSONAL INCOME', pi, GREEN], ['TOTAL PERSONAL EXPENSE', pe, RED], ['TOTAL SAVINGS', 0, RED], ['TOTAL INVESTMENTS', 0, 'FF595959'],
  ]
  kpis.forEach(([label, value, color], i) => {
    const a = ws.getCell(2 + i * 2, 1), b = ws.getCell(3 + i * 2, 1)
    a.value = label; a.font = { name: FONT, size: 10, color: { argb: BLUE } }; a.border = { bottom: { style: 'thin', color: { argb: 'FFB5AE8E' } } }
    b.value = value; b.numFmt = INR; b.font = { name: FONT, size: 22, color: { argb: color } }; b.alignment = { horizontal: 'left' }
  })
  ;([['Profit & Loss of Business', bi - be], ['Profit & Loss of SM', 0], ['Profit & Loss of Personal', pi - pe]] as [string, number][]).forEach(([label, value], i) => {
    const a = ws.getCell(2 + i * 2, 12), b = ws.getCell(3 + i * 2, 12)
    a.value = label; a.font = { name: FONT, size: 14, color: { argb: BLUE } }
    b.value = value; b.numFmt = INR; b.font = { name: FONT, size: 20, color: { argb: value >= 0 ? GREEN : RED } }
  })
  const png = chartImage([{ name: 'Business', inc: bi, exp: be }, { name: 'Stock Market', inc: 0, exp: 0 }, { name: 'Personal', inc: pi, exp: pe }, { name: 'Savings', inc: 0, exp: 0 }, { name: 'Investment', inc: 0, exp: 0 }])
  ws.addImage(wb.addImage({ base64: png, extension: 'png' }), { tl: { col: 2, row: 1 }, ext: { width: 640, height: 380 } })
}

export async function exportLedger({ business, personal, filename }: Input) {
  const mod: any = await import('exceljs')
  const wb = new (mod.default ?? mod).Workbook()
  summary(wb, business, personal)
  ledger(wb, 'Business', NAVY, ['DATE', 'DESCRIPTION', 'INCOME', 'EXPENSE'], [18, 44, 18, 18], business, false)
  stockMarket(wb)
  ledger(wb, 'Personal', NAVY, ['DATE', 'DESCRIPTION', 'INCOME', 'EXPENSE', 'PAYMENT MODE'], [18, 44, 18, 18, 24], personal, true)
  ledger(wb, 'Savings', LEAF, ['DATE', 'DESCRIPTION', 'AMOUNT'], [18, 44, 18], [], false)
  ledger(wb, 'Investments', LEAF, ['DATE', 'DESCRIPTION', 'AMOUNT'], [18, 44, 18], [], false)
  const buffer = await wb.xlsx.writeBuffer()
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }))
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 5000)
}
