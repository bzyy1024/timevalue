// 金融计算公式库

/**
 * 计算复利终值 (Future Value)
 * FV = PV * (1 + r/n)^(n*t)
 */
export function calculateFutureValue(
  pv: number,
  rate: number,
  periods: number,
  years: number
): number {
  return pv * Math.pow(1 + rate / periods, periods * years)
}

/**
 * 计算现值 (Present Value)
 * PV = FV / (1 + r/n)^(n*t)
 */
export function calculatePresentValue(
  fv: number,
  rate: number,
  periods: number,
  years: number
): number {
  return fv / Math.pow(1 + rate / periods, periods * years)
}

/**
 * 计算贷款月供 (PMT)
 * PMT = P * [r(1+r)^n] / [(1+r)^n - 1]
 */
export function calculateLoanPayment(
  principal: number,
  annualRate: number,
  months: number
): number {
  const monthlyRate = annualRate / 12
  if (monthlyRate === 0) {
    return principal / months
  }
  return (
    (principal * (monthlyRate * Math.pow(1 + monthlyRate, months))) /
    (Math.pow(1 + monthlyRate, months) - 1)
  )
}

/**
 * 计算贷款总利息
 */
export function calculateTotalInterest(
  principal: number,
  annualRate: number,
  months: number
): number {
  const monthlyPayment = calculateLoanPayment(principal, annualRate, months)
  return monthlyPayment * months - principal
}

/**
 * 生成贷款还款计划表
 */
export function generateAmortizationSchedule(
  principal: number,
  annualRate: number,
  months: number
): Array<{
  month: number
  payment: number
  principal: number
  interest: number
  balance: number
}> {
  const monthlyRate = annualRate / 12
  const monthlyPayment = calculateLoanPayment(principal, annualRate, months)
  const schedule = []
  let balance = principal

  for (let month = 1; month <= months; month++) {
    const interest = balance * monthlyRate
    const principalPaid = monthlyPayment - interest
    balance -= principalPaid

    schedule.push({
      month,
      payment: monthlyPayment,
      principal: principalPaid,
      interest,
      balance: Math.max(0, balance),
    })
  }

  return schedule
}

/**
 * 计算年金终值 (定期定额投资)
 * FV = PMT * [((1 + r)^n - 1) / r]
 */
export function calculateAnnuityFV(
  pmt: number,
  rate: number,
  periods: number
): number {
  if (rate === 0) {
    return pmt * periods
  }
  return pmt * ((Math.pow(1 + rate, periods) - 1) / rate)
}

/**
 * 计算年金现值
 * PV = PMT * [(1 - (1 + r)^-n) / r]
 */
export function calculateAnnuityPV(
  pmt: number,
  rate: number,
  periods: number
): number {
  if (rate === 0) {
    return pmt * periods
  }
  return pmt * ((1 - Math.pow(1 + rate, -periods)) / rate)
}

/**
 * 计算投资回报率 (ROI)
 */
export function calculateROI(gain: number, cost: number): number {
  if (cost === 0) return 0
  return ((gain - cost) / cost) * 100
}

/**
 * 计算年化收益率 (CAGR)
 */
export function calculateCAGR(
  beginValue: number,
  endValue: number,
  years: number
): number {
  if (beginValue <= 0 || years <= 0) return 0
  return (Math.pow(endValue / beginValue, 1 / years) - 1) * 100
}

// ==================== TVM 计算函数 ====================

export interface TVMParams {
  n: number       // 期数
  iy: number      // 每期利率 (年利率/付款次数)
  pv: number      // 现值
  pmt: number     // 每期付款
  fv: number      // 终值
  pmtAtBeginning: boolean  // 期初付款
}

/**
 * TVM 计算 - 计算终值 (FV)
 */
export function tvmCalculateFV(n: number, iy: number, pv: number, pmt: number, pmtAtBeginning: boolean = false): number {
  const rate = iy / 100
  if (rate === 0) {
    return -(pv + pmt * n)
  }
  
  const pvPart = -pv * Math.pow(1 + rate, n)
  const pmtPart = -pmt * ((Math.pow(1 + rate, n) - 1) / rate) * (pmtAtBeginning ? (1 + rate) : 1)
  
  return pvPart + pmtPart
}

/**
 * TVM 计算 - 计算现值 (PV)
 */
export function tvmCalculatePV(n: number, iy: number, pmt: number, fv: number, pmtAtBeginning: boolean = false): number {
  const rate = iy / 100
  if (rate === 0) {
    return -(fv + pmt * n)
  }
  
  const fvPart = -fv / Math.pow(1 + rate, n)
  const pmtPart = -pmt * ((1 - Math.pow(1 + rate, -n)) / rate) * (pmtAtBeginning ? (1 + rate) : 1)
  
  return fvPart + pmtPart
}

/**
 * TVM 计算 - 计算每期付款 (PMT)
 */
export function tvmCalculatePMT(n: number, iy: number, pv: number, fv: number, pmtAtBeginning: boolean = false): number {
  const rate = iy / 100
  if (rate === 0) {
    return -(pv + fv) / n
  }
  
  const multiplier = pmtAtBeginning ? (1 + rate) : 1
  const numerator = -pv * Math.pow(1 + rate, n) - fv
  const denominator = ((Math.pow(1 + rate, n) - 1) / rate) * multiplier
  
  return numerator / denominator
}

/**
 * TVM 计算 - 计算期数 (N)
 */
export function tvmCalculateN(iy: number, pv: number, pmt: number, fv: number, pmtAtBeginning: boolean = false): number {
  const rate = iy / 100
  if (rate === 0) {
    if (pmt === 0) return Infinity
    return -(pv + fv) / pmt
  }
  
  const multiplier = pmtAtBeginning ? (1 + rate) : 1
  const pmtAdj = pmt * multiplier
  
  // 使用迭代法求解
  const numerator = Math.log((-fv * rate + pmtAdj) / (pv * rate + pmtAdj))
  const denominator = Math.log(1 + rate)
  
  return numerator / denominator
}

/**
 * TVM 计算 - 计算利率 (I/Y) 使用牛顿迭代法
 */
export function tvmCalculateIY(n: number, pv: number, pmt: number, fv: number, pmtAtBeginning: boolean = false): number {
  // 牛顿迭代法求解利率
  let rate = 0.1  // 初始猜测 10%
  const maxIterations = 100
  const tolerance = 1e-10
  
  for (let i = 0; i < maxIterations; i++) {
    const multiplier = pmtAtBeginning ? (1 + rate) : 1
    
    // f(r) = pv*(1+r)^n + pmt*[(1+r)^n-1]/r * multiplier + fv = 0
    const rateN = Math.pow(1 + rate, n)
    let f: number, fPrime: number
    
    if (Math.abs(rate) < 1e-10) {
      f = pv + pmt * n + fv
      fPrime = pv * n + pmt * n * (n - 1) / 2
    } else {
      const pmtFactor = ((rateN - 1) / rate) * multiplier
      f = pv * rateN + pmt * pmtFactor + fv
      
      // f'(r) 导数
      const rateN_1 = Math.pow(1 + rate, n - 1)
      const pmtFactorPrime = multiplier * (n * rateN_1 / rate - (rateN - 1) / (rate * rate))
      if (pmtAtBeginning) {
        fPrime = pv * n * rateN_1 + pmt * (pmtFactorPrime + pmtFactor / (1 + rate))
      } else {
        fPrime = pv * n * rateN_1 + pmt * pmtFactorPrime
      }
    }
    
    if (Math.abs(fPrime) < 1e-20) break
    
    const newRate = rate - f / fPrime
    
    if (Math.abs(newRate - rate) < tolerance) {
      return newRate * 100  // 返回百分比形式
    }
    
    rate = newRate
    
    // 防止利率变得不合理
    if (rate < -0.99) rate = -0.99
    if (rate > 100) rate = 100
  }
  
  return rate * 100
}

// ==================== 现金流计算函数 ====================

export interface CashFlow {
  period: number
  amount: number
  frequency: number
}

/**
 * 展开现金流（处理频率）
 */
export function expandCashFlows(cashFlows: CashFlow[]): number[] {
  const expanded: number[] = []
  for (const cf of cashFlows) {
    for (let i = 0; i < cf.frequency; i++) {
      expanded.push(cf.amount)
    }
  }
  return expanded
}

/**
 * 计算净现值 (NPV)
 */
export function calculateNPV(cashFlows: number[], discountRate: number): number {
  const rate = discountRate / 100
  return cashFlows.reduce((npv, cf, t) => {
    return npv + cf / Math.pow(1 + rate, t)
  }, 0)
}

/**
 * 计算净终值 (NFV)
 */
export function calculateNFV(cashFlows: number[], discountRate: number): number {
  const rate = discountRate / 100
  const n = cashFlows.length - 1
  return cashFlows.reduce((nfv, cf, t) => {
    return nfv + cf * Math.pow(1 + rate, n - t)
  }, 0)
}

/**
 * 计算内部收益率 (IRR) 使用牛顿迭代法
 */
export function calculateIRR(cashFlows: number[]): number | null {
  if (cashFlows.length < 2) return null
  
  let rate = 0.1  // 初始猜测
  const maxIterations = 100
  const tolerance = 1e-10
  
  for (let i = 0; i < maxIterations; i++) {
    let npv = 0
    let npvPrime = 0
    
    for (let t = 0; t < cashFlows.length; t++) {
      const factor = Math.pow(1 + rate, t)
      npv += cashFlows[t] / factor
      if (t > 0) {
        npvPrime -= t * cashFlows[t] / Math.pow(1 + rate, t + 1)
      }
    }
    
    if (Math.abs(npvPrime) < 1e-20) break
    
    const newRate = rate - npv / npvPrime
    
    if (Math.abs(newRate - rate) < tolerance) {
      return newRate * 100
    }
    
    rate = newRate
    if (rate < -0.99) rate = -0.99
    if (rate > 1000) rate = 1000
  }
  
  return rate * 100
}

/**
 * 计算修正内部收益率 (MIRR)
 */
export function calculateMIRR(cashFlows: number[], financeRate: number, reinvestRate: number): number | null {
  if (cashFlows.length < 2) return null
  
  const fRate = financeRate / 100
  const rRate = reinvestRate / 100
  const n = cashFlows.length - 1
  
  // 计算负现金流的现值
  let pvNegative = 0
  // 计算正现金流的终值
  let fvPositive = 0
  
  for (let t = 0; t < cashFlows.length; t++) {
    if (cashFlows[t] < 0) {
      pvNegative += cashFlows[t] / Math.pow(1 + fRate, t)
    } else {
      fvPositive += cashFlows[t] * Math.pow(1 + rRate, n - t)
    }
  }
  
  if (pvNegative >= 0 || fvPositive <= 0) return null
  
  const mirr = Math.pow(-fvPositive / pvNegative, 1 / n) - 1
  return mirr * 100
}

/**
 * 计算回收期 (Payback Period)
 * 现金流数组中，索引 0 代表时间点 0 的现金流（通常是初始投资）
 * 返回的回收期是从时间点 0 开始的年数
 */
export function calculatePaybackPeriod(cashFlows: number[]): number | null {
  if (cashFlows.length === 0) return null
  
  let cumulative = 0
  
  for (let t = 0; t < cashFlows.length; t++) {
    const prevCumulative = cumulative
    cumulative += cashFlows[t]
    
    // 当累计现金流从负变正时，计算回收期
    if (prevCumulative < 0 && cumulative >= 0) {
      // 插值计算：在第 t-1 期末累计为 prevCumulative (负)
      // 在第 t 期末累计为 cumulative (正或零)
      // 回收发生在第 t-1 期末和第 t 期末之间
      const fraction = -prevCumulative / cashFlows[t]
      // 如果 t=1，表示在第 0 年末到第 1 年末之间回收
      // 回收期 = (t-1) + fraction = 0 + fraction，但由于第一期投资在 t=0，
      // 所以实际回收期是从 t=1 开始算的第 (t-1) 年 + fraction
      // 简化：回收期 = t - 1 + fraction
      return (t - 1) + fraction
    }
    // 如果第一期（初始投资）就为非负
    if (t === 0 && cumulative >= 0) {
      return 0
    }
  }
  
  return null  // 永远无法收回
}

/**
 * 计算折现回收期 (Discounted Payback Period)
 * 与普通回收期类似，但使用折现后的现金流
 */
export function calculateDiscountedPaybackPeriod(cashFlows: number[], discountRate: number): number | null {
  if (cashFlows.length === 0) return null
  
  const rate = discountRate / 100
  let cumulative = 0
  
  for (let t = 0; t < cashFlows.length; t++) {
    const discountedCF = cashFlows[t] / Math.pow(1 + rate, t)
    const prevCumulative = cumulative
    cumulative += discountedCF
    
    // 当累计折现现金流从负变正时
    if (prevCumulative < 0 && cumulative >= 0) {
      const fraction = -prevCumulative / discountedCF
      return (t - 1) + fraction
    }
    if (t === 0 && cumulative >= 0) {
      return 0
    }
  }
  
  return null
}

// ==================== 利率转换函数 ====================

/**
 * 名义利率转实际利率
 * EFF = (1 + NOM/n)^n - 1
 */
export function nominalToEffective(nominalRate: number, compoundingPeriods: number): number {
  const rate = nominalRate / 100
  const effective = Math.pow(1 + rate / compoundingPeriods, compoundingPeriods) - 1
  return effective * 100
}

/**
 * 实际利率转名义利率
 * NOM = n * ((1 + EFF)^(1/n) - 1)
 */
export function effectiveToNominal(effectiveRate: number, compoundingPeriods: number): number {
  const rate = effectiveRate / 100
  const nominal = compoundingPeriods * (Math.pow(1 + rate, 1 / compoundingPeriods) - 1)
  return nominal * 100
}

// ==================== 摊销计算函数 ====================

export interface AmortizationResult {
  period: number
  payment: number
  principal: number
  interest: number
  balance: number
  cumulativePrincipal: number
  cumulativeInterest: number
}

/**
 * 生成完整的摊销计划表
 */
export function generateFullAmortizationSchedule(
  principal: number,
  annualRate: number,
  totalPeriods: number,
  periodsPerYear: number = 12,
  pmtAtBeginning: boolean = false
): AmortizationResult[] {
  const periodRate = annualRate / 100 / periodsPerYear
  // tvmCalculatePMT 接收的是百分比形式的利率，返回的是负数（支出），取绝对值作为每期还款额
  const payment = Math.abs(tvmCalculatePMT(totalPeriods, annualRate / periodsPerYear, -principal, 0, pmtAtBeginning))
  
  const schedule: AmortizationResult[] = []
  let balance = principal
  let cumulativePrincipal = 0
  let cumulativeInterest = 0
  
  for (let period = 1; period <= totalPeriods; period++) {
    let interest: number
    let principalPaid: number
    
    if (pmtAtBeginning && period === 1) {
      // 期初付款：第一期没有利息
      interest = 0
      principalPaid = payment
    } else {
      interest = balance * periodRate
      principalPaid = payment - interest
    }
    
    balance -= principalPaid
    cumulativePrincipal += principalPaid
    cumulativeInterest += interest
    
    schedule.push({
      period,
      payment,
      principal: principalPaid,
      interest,
      balance: Math.abs(balance) < 0.01 ? 0 : balance,
      cumulativePrincipal,
      cumulativeInterest,
    })
  }
  
  return schedule
}

/**
 * 获取指定期间范围的摊销汇总
 */
export function getAmortizationSummary(
  schedule: AmortizationResult[],
  startPeriod: number,
  endPeriod: number
): {
  balance: number
  principalPaid: number
  interestPaid: number
} {
  const start = Math.max(1, startPeriod) - 1
  const end = Math.min(schedule.length, endPeriod)
  
  if (start >= schedule.length || end <= 0) {
    return { balance: 0, principalPaid: 0, interestPaid: 0 }
  }
  
  const startData = start > 0 ? schedule[start - 1] : { cumulativePrincipal: 0, cumulativeInterest: 0 }
  const endData = schedule[end - 1]
  
  return {
    balance: endData.balance,
    principalPaid: endData.cumulativePrincipal - startData.cumulativePrincipal,
    interestPaid: endData.cumulativeInterest - startData.cumulativeInterest,
  }
}

// ==================== 日期计算函数 ====================

/**
 * 计算两个日期之间的天数（实际天数 ACT）
 */
export function daysBetweenActual(date1: Date, date2: Date): number {
  const oneDay = 24 * 60 * 60 * 1000
  return Math.round((date2.getTime() - date1.getTime()) / oneDay)
}

/**
 * 计算两个日期之间的天数（360天模式）
 */
export function daysBetween360(date1: Date, date2: Date): number {
  let d1 = date1.getDate()
  let m1 = date1.getMonth() + 1
  let y1 = date1.getFullYear()
  
  let d2 = date2.getDate()
  let m2 = date2.getMonth() + 1
  let y2 = date2.getFullYear()
  
  // 30/360 调整
  if (d1 === 31) d1 = 30
  if (d2 === 31 && d1 >= 30) d2 = 30
  
  return 360 * (y2 - y1) + 30 * (m2 - m1) + (d2 - d1)
}

/**
 * 从起始日期加上天数计算结束日期
 */
export function addDays(date: Date, days: number): Date {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

// ==================== 债券计算函数 ====================

/**
 * 计算债券价格
 */
export function calculateBondPrice(
  faceValue: number,
  couponRate: number,
  yieldRate: number,
  yearsToMaturity: number,
  paymentsPerYear: number = 2
): number {
  const n = yearsToMaturity * paymentsPerYear
  const couponPayment = faceValue * (couponRate / 100) / paymentsPerYear
  const periodYield = yieldRate / 100 / paymentsPerYear
  
  // PV of coupon payments
  let pvCoupons = 0
  for (let t = 1; t <= n; t++) {
    pvCoupons += couponPayment / Math.pow(1 + periodYield, t)
  }
  
  // PV of face value
  const pvFace = faceValue / Math.pow(1 + periodYield, n)
  
  return pvCoupons + pvFace
}

/**
 * 计算债券到期收益率 (YTM)
 */
export function calculateBondYTM(
  faceValue: number,
  couponRate: number,
  currentPrice: number,
  yearsToMaturity: number,
  paymentsPerYear: number = 2
): number {
  const n = yearsToMaturity * paymentsPerYear
  const couponPayment = faceValue * (couponRate / 100) / paymentsPerYear
  
  // 使用牛顿迭代法
  let yield_ = couponRate / 100 / paymentsPerYear
  const maxIterations = 100
  const tolerance = 1e-10
  
  for (let i = 0; i < maxIterations; i++) {
    let price = 0
    let pricePrime = 0
    
    for (let t = 1; t <= n; t++) {
      const factor = Math.pow(1 + yield_, t)
      price += couponPayment / factor
      pricePrime -= t * couponPayment / Math.pow(1 + yield_, t + 1)
    }
    
    price += faceValue / Math.pow(1 + yield_, n)
    pricePrime -= n * faceValue / Math.pow(1 + yield_, n + 1)
    
    const error = price - currentPrice
    
    if (Math.abs(error) < tolerance) {
      return yield_ * paymentsPerYear * 100
    }
    
    yield_ -= error / pricePrime
    
    if (yield_ < 0) yield_ = 0.001
    if (yield_ > 1) yield_ = 1
  }
  
  return yield_ * paymentsPerYear * 100
}

// ==================== 格式化函数 ====================

/**
 * 格式化货币
 */
export function formatCurrency(value: number, currency: string = "¥"): string {
  const absValue = Math.abs(value)
  const formatted = absValue.toLocaleString("zh-CN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  return value < 0 ? `-${currency}${formatted}` : `${currency}${formatted}`
}

/**
 * 格式化百分比
 */
export function formatPercent(value: number): string {
  return `${value.toFixed(2)}%`
}

/**
 * 格式化数字
 */
export function formatNumber(value: number, decimals: number = 2): string {
  return value.toLocaleString("zh-CN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}
