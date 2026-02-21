import { getCDI, getTax } from '../services/finance.js'

class JurosCompostosController {
  async create(req, res) {
    try {
      const { monthlyValue, initialValue, months } = req.body
      if (
        monthlyValue == null ||
        initialValue == null ||
        months == null
      ) {
        return res.status(400).json({ error: 'Dados inválidos' })
      }



  const cdiYear = await getCDI()
  const cdiMonth = (1 + cdiYear / 100) ** (1 / 12) - 1

  let totalInvested = initialValue + monthlyValue * months
  let grossValue = 0
  let totalImpost = 0

  {
    const factor = (1 + cdiMonth) ** months
    const gross = initialValue * factor
    const lucro = gross - initialValue
    totalImpost += lucro * getTax(months * 30)
    grossValue += gross
  }

  // Aportes mensais
  for (let i = 1; i <= months; i++) {
    const aplicatedMonths = months - i + 1
    const fator = (1 + cdiMonth) ** aplicatedMonths
    const gross = monthlyValue * fator
    const lucro = gross - monthlyValue
    totalImpost += lucro * getTax(aplicatedMonths * 30)
    grossValue += gross
  }

  const liquidValue = grossValue - totalImpost
  const lucroBruto = grossValue - totalInvested
  const valuationFactor = liquidValue / totalInvested;
  const annualInflation = 0.045;
  const inflationFactor = Math.pow(1 + annualInflation, months / 12);
  const purchasingPower = liquidValue / inflationFactor;



return res.status(200).json({
  purchasingPower,
  valuationFactor,
  cdi: {
    annualPercent: cdiYear,
    monthlyRate: cdiMonth,
  },
  invested: {
    total: totalInvested,
    grossProfit: lucroBruto,
    incomeTax: totalImpost,
    netValue: liquidValue,
  },
})





    // eslint-disable-next-line no-unused-vars
    } catch (err) {
      return res.status(500).json({ error: 'Erro interno, contate o suporte.',})

    }
  }
}

export default new JurosCompostosController()
