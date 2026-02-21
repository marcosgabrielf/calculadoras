 const IR_TABLE = [
  { max: 180, tax: 0.225 },
  { max: 360, tax: 0.20 },
  { max: 720, tax: 0.175 },
  { max: Infinity, tax: 0.15 },
]

export function getTax(days) {
  return IR_TABLE.find(l => days <= l.max).tax
}

export async function getCDI() {
  const res = await fetch("https://brasilapi.com.br/api/taxas/v1/CDI")
  const data = await res.json()
  return data.valor
}
