"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { calculateROI, calculateCAGR, formatCurrency, formatPercent } from "@/lib/calculations"
import { Calculator, BarChart3 } from "lucide-react"

export function ROICalculator() {
  const [initialValue, setInitialValue] = React.useState<string>("10000")
  const [finalValue, setFinalValue] = React.useState<string>("15000")
  const [years, setYears] = React.useState<string>("3")
  const [result, setResult] = React.useState<{
    roi: number
    cagr: number
    totalGain: number
  } | null>(null)

  const handleCalculate = () => {
    const initial = parseFloat(initialValue) || 0
    const final = parseFloat(finalValue) || 0
    const y = parseFloat(years) || 1

    const roi = calculateROI(final, initial)
    const cagr = calculateCAGR(initial, final, y)

    setResult({
      roi,
      cagr,
      totalGain: final - initial,
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5" />
          收益率计算器
        </CardTitle>
        <CardDescription>计算投资回报率(ROI)和年化收益率(CAGR)</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="initial-value">初始投资 (¥)</Label>
            <Input
              id="initial-value"
              type="number"
              placeholder="输入初始金额"
              value={initialValue}
              onChange={(e) => setInitialValue(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="final-value">最终价值 (¥)</Label>
            <Input
              id="final-value"
              type="number"
              placeholder="输入最终金额"
              value={finalValue}
              onChange={(e) => setFinalValue(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="roi-years">投资年限</Label>
            <Input
              id="roi-years"
              type="number"
              step="0.5"
              placeholder="输入年数"
              value={years}
              onChange={(e) => setYears(e.target.value)}
            />
          </div>
        </div>

        <Button onClick={handleCalculate} className="w-full">
          <Calculator className="h-4 w-4 mr-2" />
          计算
        </Button>

        {result && (
          <div className="mt-4 p-4 bg-muted rounded-lg space-y-3">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-background rounded-lg">
                <div className="text-sm text-muted-foreground">总收益率 (ROI)</div>
                <div className={`text-2xl font-bold ${result.roi >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
                  {formatPercent(result.roi)}
                </div>
              </div>
              <div className="text-center p-3 bg-background rounded-lg">
                <div className="text-sm text-muted-foreground">年化收益率 (CAGR)</div>
                <div className={`text-2xl font-bold ${result.cagr >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
                  {formatPercent(result.cagr)}
                </div>
              </div>
            </div>
            <div className="border-t pt-3 space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">初始投资:</span>
                <span>{formatCurrency(parseFloat(initialValue) || 0)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">最终价值:</span>
                <span>{formatCurrency(parseFloat(finalValue) || 0)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">总收益:</span>
                <span className={result.totalGain >= 0 ? "text-green-600 dark:text-green-400 font-semibold" : "text-red-600 dark:text-red-400 font-semibold"}>
                  {result.totalGain >= 0 ? "+" : ""}{formatCurrency(result.totalGain)}
                </span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
