"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import {
  calculateNPV,
  calculateNFV,
  calculateIRR,
  calculateMIRR,
  calculatePaybackPeriod,
  calculateDiscountedPaybackPeriod,
  expandCashFlows,
  formatCurrency,
  formatPercent,
  formatNumber,
  type CashFlow,
} from "@/lib/calculations"
import { Calculator, RotateCcw, Plus, Trash2, HelpCircle, ArrowDown, ArrowUp } from "lucide-react"

interface CashFlowResult {
  npv: number
  nfv: number
  irr: number | null
  mirr: number | null
  paybackPeriod: number | null
  discountedPaybackPeriod: number | null
}

export function CashFlowCalculator() {
  const [cashFlows, setCashFlows] = React.useState<CashFlow[]>([
    { period: 0, amount: -10000, frequency: 1 },
    { period: 1, amount: 4000, frequency: 1 },
    { period: 2, amount: 4000, frequency: 1 },
    { period: 3, amount: 5000, frequency: 1 },
  ])
  const [discountRate, setDiscountRate] = React.useState<string>("10")
  const [reinvestRate, setReinvestRate] = React.useState<string>("10")
  const [result, setResult] = React.useState<CashFlowResult | null>(null)
  const [showHelp, setShowHelp] = React.useState<boolean>(false)

  const addCashFlow = () => {
    const nextPeriod = cashFlows.length > 0 
      ? Math.max(...cashFlows.map(cf => cf.period)) + 1 
      : 0
    setCashFlows([...cashFlows, { period: nextPeriod, amount: 0, frequency: 1 }])
  }

  const removeCashFlow = (index: number) => {
    if (cashFlows.length > 1) {
      setCashFlows(cashFlows.filter((_, i) => i !== index))
    }
  }

  const updateCashFlow = (index: number, field: keyof CashFlow, value: number) => {
    const updated = [...cashFlows]
    updated[index] = { ...updated[index], [field]: value }
    setCashFlows(updated)
  }

  const handleCalculate = () => {
    const rate = parseFloat(discountRate) || 0
    const reinvest = parseFloat(reinvestRate) || 0
    
    // 展开现金流
    const expanded = expandCashFlows(cashFlows)
    
    if (expanded.length === 0) return

    const npv = calculateNPV(expanded, rate)
    const nfv = calculateNFV(expanded, rate)
    const irr = calculateIRR(expanded)
    const mirr = calculateMIRR(expanded, rate, reinvest)
    const paybackPeriod = calculatePaybackPeriod(expanded)
    const discountedPaybackPeriod = calculateDiscountedPaybackPeriod(expanded, rate)

    setResult({
      npv,
      nfv,
      irr,
      mirr,
      paybackPeriod,
      discountedPaybackPeriod,
    })
  }

  const handleReset = () => {
    setCashFlows([
      { period: 0, amount: -10000, frequency: 1 },
      { period: 1, amount: 4000, frequency: 1 },
      { period: 2, amount: 4000, frequency: 1 },
      { period: 3, amount: 5000, frequency: 1 },
    ])
    setDiscountRate("10")
    setReinvestRate("10")
    setResult(null)
  }

  // 计算现金流时间轴数据
  const expandedFlows = React.useMemo(() => expandCashFlows(cashFlows), [cashFlows])

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                现金流计算器
              </CardTitle>
              <CardDescription>
                计算 NPV、IRR、MIRR、回收期等投资指标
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
                <li><strong>NPV</strong> - 净现值，所有现金流的现值总和</li>
                <li><strong>NFV</strong> - 净终值，所有现金流的终值总和</li>
                <li><strong>IRR</strong> - 内部收益率，使NPV为0的折现率</li>
                <li><strong>MIRR</strong> - 修正内部收益率，考虑再投资率</li>
                <li><strong>回收期</strong> - 收回初始投资所需的时间</li>
                <li><strong>频率</strong> - 该现金流重复出现的次数</li>
              </ul>
              <p className="text-muted-foreground mt-2">
                <strong>约定：</strong>投资（流出）为负数，回报（流入）为正数
              </p>
            </div>
          )}

          {/* 折现率设置 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cf-discount-rate">折现率 (%)</Label>
              <Input
                id="cf-discount-rate"
                type="number"
                step="0.1"
                value={discountRate}
                onChange={(e) => setDiscountRate(e.target.value)}
                placeholder="用于NPV计算"
              />
              <p className="text-xs text-muted-foreground">用于净现值和折现回收期计算</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="cf-reinvest-rate">再投资率 (%)</Label>
              <Input
                id="cf-reinvest-rate"
                type="number"
                step="0.1"
                value={reinvestRate}
                onChange={(e) => setReinvestRate(e.target.value)}
                placeholder="用于MIRR计算"
              />
              <p className="text-xs text-muted-foreground">用于修正内部收益率计算</p>
            </div>
          </div>

          {/* 现金流输入 */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>现金流量</Label>
              <Button variant="outline" size="sm" onClick={addCashFlow}>
                <Plus className="h-4 w-4 mr-1" />
                添加
              </Button>
            </div>
            
            <div className="space-y-2 max-h-64 overflow-y-auto">
              <div className="grid grid-cols-12 gap-2 text-xs text-muted-foreground px-1">
                <div className="col-span-2">期间</div>
                <div className="col-span-5">金额</div>
                <div className="col-span-3">频率</div>
                <div className="col-span-2"></div>
              </div>
              {cashFlows.map((cf, index) => (
                <div key={index} className="grid grid-cols-12 gap-2 items-center">
                  <Input
                    type="number"
                    value={cf.period}
                    onChange={(e) => updateCashFlow(index, "period", parseInt(e.target.value) || 0)}
                    className="col-span-2 h-9"
                  />
                  <Input
                    type="number"
                    value={cf.amount}
                    onChange={(e) => updateCashFlow(index, "amount", parseFloat(e.target.value) || 0)}
                    className="col-span-5 h-9"
                  />
                  <Input
                    type="number"
                    min="1"
                    value={cf.frequency}
                    onChange={(e) => updateCashFlow(index, "frequency", Math.max(1, parseInt(e.target.value) || 1))}
                    className="col-span-3 h-9"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeCashFlow(index)}
                    disabled={cashFlows.length <= 1}
                    className="col-span-2 h-9"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* 操作按钮 */}
          <div className="flex gap-2">
            <Button onClick={handleCalculate} className="flex-1">
              <Calculator className="h-4 w-4 mr-2" />
              计算
            </Button>
            <Button variant="outline" onClick={handleReset}>
              <RotateCcw className="h-4 w-4 mr-2" />
              重置
            </Button>
          </div>

          {/* 结果显示 */}
          {result && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <ResultCard
                title="净现值 (NPV)"
                value={formatCurrency(result.npv)}
                description={result.npv > 0 ? "投资可行" : result.npv < 0 ? "投资不可行" : "盈亏平衡"}
                status={result.npv > 0 ? "positive" : result.npv < 0 ? "negative" : "neutral"}
              />
              <ResultCard
                title="内部收益率 (IRR)"
                value={result.irr !== null ? formatPercent(result.irr) : "N/A"}
                description={
                  result.irr !== null
                    ? result.irr > parseFloat(discountRate)
                      ? `高于门槛率 ${discountRate}%`
                      : `低于门槛率 ${discountRate}%`
                    : "无法计算"
                }
                status={result.irr !== null && result.irr > parseFloat(discountRate) ? "positive" : "negative"}
              />
              <ResultCard
                title="修正内部收益率 (MIRR)"
                value={result.mirr !== null ? formatPercent(result.mirr) : "N/A"}
                description={
                  result.mirr !== null
                    ? result.mirr > parseFloat(discountRate)
                      ? `高于门槛率 ${discountRate}%`
                      : `低于门槛率 ${discountRate}%`
                    : "无法计算"
                }
                status={result.mirr !== null && result.mirr > parseFloat(discountRate) ? "positive" : "negative"}
              />
              <ResultCard
                title="回收期"
                value={result.paybackPeriod !== null ? `${formatNumber(result.paybackPeriod)} 期` : "N/A"}
                description={result.paybackPeriod !== null ? "投资收回时间" : "投资永远无法收回"}
                status={result.paybackPeriod !== null ? "neutral" : "negative"}
              />
              <ResultCard
                title="折现回收期"
                value={result.discountedPaybackPeriod !== null ? `${formatNumber(result.discountedPaybackPeriod)} 期` : "N/A"}
                description={result.discountedPaybackPeriod !== null ? "考虑时间价值" : "折现后永远无法收回"}
                status={result.discountedPaybackPeriod !== null ? "neutral" : "negative"}
              />
              <ResultCard
                title="净终值 (NFV)"
                value={formatCurrency(result.nfv)}
                description="所有现金流的终值"
                status={result.nfv > 0 ? "positive" : result.nfv < 0 ? "negative" : "neutral"}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* 现金流时间轴 */}
      {expandedFlows.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">现金流时间轴</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative overflow-x-auto pb-4">
              <div className="flex items-end min-w-max gap-1">
                {expandedFlows.slice(0, 20).map((cf, index) => {
                  const maxAbs = Math.max(...expandedFlows.map(f => Math.abs(f)))
                  const height = maxAbs > 0 ? (Math.abs(cf) / maxAbs) * 80 : 0
                  const isPositive = cf >= 0
                  
                  return (
                    <div key={index} className="flex flex-col items-center w-12">
                      {/* 正向现金流 */}
                      <div className="h-20 flex items-end">
                        {isPositive && (
                          <div
                            className="w-8 bg-green-500 rounded-t transition-all"
                            style={{ height: `${height}px` }}
                          />
                        )}
                      </div>
                      {/* 时间轴 */}
                      <div className="w-full h-0.5 bg-border relative">
                        <div className="absolute left-1/2 -translate-x-1/2 -top-1 w-2 h-2 rounded-full bg-border"></div>
                      </div>
                      {/* 负向现金流 */}
                      <div className="h-20 flex items-start">
                        {!isPositive && (
                          <div
                            className="w-8 bg-red-500 rounded-b transition-all"
                            style={{ height: `${height}px` }}
                          />
                        )}
                      </div>
                      {/* 标签 */}
                      <div className="text-xs text-center mt-1">
                        <div className="font-medium">T{index}</div>
                        <div className={cf >= 0 ? "text-green-600" : "text-red-600"}>
                          {cf >= 0 ? "+" : ""}{cf.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  )
                })}
                {expandedFlows.length > 20 && (
                  <div className="flex items-center text-muted-foreground text-sm">
                    ... 还有 {expandedFlows.length - 20} 期
                  </div>
                )}
              </div>
            </div>
            <div className="flex justify-center gap-4 text-xs text-muted-foreground mt-4">
              <span className="flex items-center gap-1">
                <div className="w-3 h-3 rounded bg-green-500"></div> 流入 (正)
              </span>
              <span className="flex items-center gap-1">
                <div className="w-3 h-3 rounded bg-red-500"></div> 流出 (负)
              </span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function ResultCard({
  title,
  value,
  description,
  status,
}: {
  title: string
  value: string
  description: string
  status: "positive" | "negative" | "neutral"
}) {
  const statusColors = {
    positive: "bg-green-50 border-green-200 dark:bg-green-950/30 dark:border-green-800",
    negative: "bg-red-50 border-red-200 dark:bg-red-950/30 dark:border-red-800",
    neutral: "bg-muted border-border",
  }

  const valueColors = {
    positive: "text-green-600 dark:text-green-400",
    negative: "text-red-600 dark:text-red-400",
    neutral: "text-foreground",
  }

  return (
    <div className={`p-4 rounded-lg border ${statusColors[status]}`}>
      <div className="text-sm text-muted-foreground">{title}</div>
      <div className={`text-xl font-bold mt-1 ${valueColors[status]}`}>{value}</div>
      <div className="text-xs text-muted-foreground mt-1">{description}</div>
    </div>
  )
}
