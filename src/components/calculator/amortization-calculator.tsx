"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  generateFullAmortizationSchedule,
  getAmortizationSummary,
  tvmCalculatePMT,
  formatCurrency,
  formatPercent,
  formatNumber,
  type AmortizationResult,
} from "@/lib/calculations"
import { Calculator, RotateCcw, HelpCircle, FileDown } from "lucide-react"

export function AmortizationCalculator() {
  const [principal, setPrincipal] = React.useState<string>("1000000")
  const [annualRate, setAnnualRate] = React.useState<string>("4.9")
  const [years, setYears] = React.useState<string>("30")
  const [periodsPerYear, setPeriodsPerYear] = React.useState<string>("12")
  const [pmtAtBeginning, setPmtAtBeginning] = React.useState<boolean>(false)
  const [p1, setP1] = React.useState<string>("1")
  const [p2, setP2] = React.useState<string>("12")
  const [showHelp, setShowHelp] = React.useState<boolean>(false)

  const [schedule, setSchedule] = React.useState<AmortizationResult[]>([])
  const [summary, setSummary] = React.useState<{
    balance: number
    principalPaid: number
    interestPaid: number
    monthlyPayment: number
    totalPayment: number
    totalInterest: number
  } | null>(null)

  const handleCalculate = () => {
    const p = parseFloat(principal) || 0
    const rate = parseFloat(annualRate) || 0
    const y = parseFloat(years) || 0
    const ppy = parseInt(periodsPerYear) || 12
    const totalPeriods = y * ppy

    if (p <= 0 || rate <= 0 || totalPeriods <= 0) return

    const newSchedule = generateFullAmortizationSchedule(p, rate, totalPeriods, ppy, pmtAtBeginning)
    setSchedule(newSchedule)

    const periodSummary = getAmortizationSummary(
      newSchedule,
      parseInt(p1) || 1,
      parseInt(p2) || totalPeriods
    )

    const monthlyPayment = Math.abs(tvmCalculatePMT(totalPeriods, rate / ppy, -p, 0, pmtAtBeginning))
    const totalPayment = monthlyPayment * totalPeriods
    const totalInterest = totalPayment - p

    setSummary({
      ...periodSummary,
      monthlyPayment,
      totalPayment,
      totalInterest,
    })
  }

  const handleQueryPeriod = () => {
    if (schedule.length === 0) return

    const periodSummary = getAmortizationSummary(
      schedule,
      parseInt(p1) || 1,
      parseInt(p2) || schedule.length
    )

    if (summary) {
      setSummary({
        ...summary,
        balance: periodSummary.balance,
        principalPaid: periodSummary.principalPaid,
        interestPaid: periodSummary.interestPaid,
      })
    }
  }

  const handleReset = () => {
    setPrincipal("1000000")
    setAnnualRate("4.9")
    setYears("30")
    setPeriodsPerYear("12")
    setPmtAtBeginning(false)
    setP1("1")
    setP2("12")
    setSchedule([])
    setSummary(null)
  }

  const handleExport = () => {
    if (schedule.length === 0) return

    const headers = ["期数", "还款额", "本金", "利息", "余额"]
    const rows = schedule.map(row => [
      row.period,
      row.payment.toFixed(2),
      row.principal.toFixed(2),
      row.interest.toFixed(2),
      row.balance.toFixed(2),
    ])

    const csv = [headers, ...rows].map(row => row.join(",")).join("\n")
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "amortization_schedule.csv"
    a.click()
    URL.revokeObjectURL(url)
  }

  const totalPeriods = (parseFloat(years) || 0) * (parseInt(periodsPerYear) || 12)

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                摊销计算器 (AMORT)
              </CardTitle>
              <CardDescription>
                计算贷款还款计划、本金和利息分配
              </CardDescription>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowHelp(!showHelp)}
            >
              <HelpCircle className="h-5 w-5" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {showHelp && (
            <div className="p-4 bg-muted rounded-lg text-sm space-y-2">
              <p className="font-semibold">使用说明：</p>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li><strong>本金</strong> - 贷款总金额</li>
                <li><strong>年利率</strong> - 贷款的年化利率</li>
                <li><strong>贷款年限</strong> - 还款总年数</li>
                <li><strong>P1 - P2</strong> - 查询指定期间的还款汇总</li>
                <li><strong>BAL</strong> - 指定期间后的剩余余额</li>
                <li><strong>PRN</strong> - 指定期间内偿还的本金</li>
                <li><strong>INT</strong> - 指定期间内支付的利息</li>
              </ul>
            </div>
          )}

          {/* 贷款参数输入 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="amort-principal">贷款本金 (¥)</Label>
              <Input
                id="amort-principal"
                type="number"
                value={principal}
                onChange={(e) => setPrincipal(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="amort-rate">年利率 (%)</Label>
              <Input
                id="amort-rate"
                type="number"
                step="0.01"
                value={annualRate}
                onChange={(e) => setAnnualRate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="amort-years">贷款年限</Label>
              <Input
                id="amort-years"
                type="number"
                value={years}
                onChange={(e) => setYears(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="amort-ppy">还款频率</Label>
              <Select value={periodsPerYear} onValueChange={setPeriodsPerYear}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">每年</SelectItem>
                  <SelectItem value="2">每半年</SelectItem>
                  <SelectItem value="4">每季度</SelectItem>
                  <SelectItem value="12">每月</SelectItem>
                  <SelectItem value="26">每两周</SelectItem>
                  <SelectItem value="52">每周</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* 付款时间 */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>付款时间</Label>
              <Select
                value={pmtAtBeginning ? "begin" : "end"}
                onValueChange={(v) => setPmtAtBeginning(v === "begin")}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="end">期末 (END)</SelectItem>
                  <SelectItem value="begin">期初 (BGN)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="amort-p1">起始期 (P1)</Label>
              <Input
                id="amort-p1"
                type="number"
                min="1"
                max={totalPeriods}
                value={p1}
                onChange={(e) => setP1(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="amort-p2">结束期 (P2)</Label>
              <Input
                id="amort-p2"
                type="number"
                min="1"
                max={totalPeriods}
                value={p2}
                onChange={(e) => setP2(e.target.value)}
              />
            </div>
          </div>

          {/* 操作按钮 */}
          <div className="flex flex-wrap gap-2">
            <Button onClick={handleCalculate} className="flex-1 min-w-[120px]">
              <Calculator className="h-4 w-4 mr-2" />
              计算
            </Button>
            {schedule.length > 0 && (
              <Button variant="secondary" onClick={handleQueryPeriod}>
                查询期间
              </Button>
            )}
            <Button variant="outline" onClick={handleReset}>
              <RotateCcw className="h-4 w-4 mr-2" />
              重置
            </Button>
            {schedule.length > 0 && (
              <Button variant="outline" onClick={handleExport}>
                <FileDown className="h-4 w-4 mr-2" />
                导出
              </Button>
            )}
          </div>

          {/* 结果汇总 */}
          {summary && (
            <div className="space-y-4">
              {/* 贷款摘要 */}
              <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
                <div className="text-sm font-medium mb-3">贷款摘要</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div>
                    <div className="text-xs text-muted-foreground">每期还款</div>
                    <div className="text-lg font-bold text-primary">
                      {formatCurrency(summary.monthlyPayment)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">还款总额</div>
                    <div className="text-lg font-semibold">
                      {formatCurrency(summary.totalPayment)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">利息总额</div>
                    <div className="text-lg font-semibold text-orange-600 dark:text-orange-400">
                      {formatCurrency(summary.totalInterest)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">总期数</div>
                    <div className="text-lg font-semibold">{schedule.length} 期</div>
                  </div>
                </div>
              </div>

              {/* 期间查询结果 */}
              <div className="p-4 bg-muted rounded-lg">
                <div className="text-sm font-medium mb-3">
                  期间 {p1} - {p2} 汇总
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <div className="text-xs text-muted-foreground">剩余余额 (BAL)</div>
                    <div className="text-lg font-semibold">{formatCurrency(summary.balance)}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">本金偿还 (PRN)</div>
                    <div className="text-lg font-semibold text-green-600 dark:text-green-400">
                      {formatCurrency(Math.abs(summary.principalPaid))}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">利息支付 (INT)</div>
                    <div className="text-lg font-semibold text-orange-600 dark:text-orange-400">
                      {formatCurrency(summary.interestPaid)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 还款计划表 */}
      {schedule.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">还款计划表</CardTitle>
            <CardDescription>
              显示前 24 期（共 {schedule.length} 期）
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 px-2">期数</th>
                    <th className="text-right py-2 px-2">还款额</th>
                    <th className="text-right py-2 px-2">本金</th>
                    <th className="text-right py-2 px-2">利息</th>
                    <th className="text-right py-2 px-2">剩余本金</th>
                  </tr>
                </thead>
                <tbody>
                  {schedule.slice(0, 24).map((row) => {
                    const isInRange = row.period >= parseInt(p1) && row.period <= parseInt(p2)
                    return (
                      <tr 
                        key={row.period} 
                        className={`border-b border-border/50 ${isInRange ? "bg-primary/5" : ""}`}
                      >
                        <td className="py-2 px-2">{row.period}</td>
                        <td className="text-right py-2 px-2">{formatCurrency(row.payment)}</td>
                        <td className="text-right py-2 px-2 text-green-600 dark:text-green-400">
                          {formatCurrency(Math.abs(row.principal))}
                        </td>
                        <td className="text-right py-2 px-2 text-orange-600 dark:text-orange-400">
                          {formatCurrency(row.interest)}
                        </td>
                        <td className="text-right py-2 px-2">{formatCurrency(row.balance)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            {schedule.length > 24 && (
              <div className="text-center text-sm text-muted-foreground mt-4">
                ... 还有 {schedule.length - 24} 期，点击"导出"下载完整计划
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* 本息比例可视化 */}
      {schedule.length > 0 && summary && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">本息比例</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* 总体比例条 */}
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>本金: {formatCurrency(parseFloat(principal))}</span>
                  <span>利息: {formatCurrency(summary.totalInterest)}</span>
                </div>
                <div className="h-6 rounded-full overflow-hidden bg-muted flex">
                  <div 
                    className="bg-green-500 h-full transition-all"
                    style={{ width: `${(parseFloat(principal) / summary.totalPayment) * 100}%` }}
                  />
                  <div 
                    className="bg-orange-500 h-full transition-all"
                    style={{ width: `${(summary.totalInterest / summary.totalPayment) * 100}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                  <span>{formatPercent((parseFloat(principal) / summary.totalPayment) * 100)}</span>
                  <span>{formatPercent((summary.totalInterest / summary.totalPayment) * 100)}</span>
                </div>
              </div>

              {/* 图例 */}
              <div className="flex justify-center gap-6 text-sm">
                <span className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-green-500"></div>
                  本金
                </span>
                <span className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-orange-500"></div>
                  利息
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
