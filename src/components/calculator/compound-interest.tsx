"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { calculateFutureValue, formatCurrency } from "@/lib/calculations"
import { Calculator, TrendingUp } from "lucide-react"

export function CompoundInterestCalculator() {
  const [principal, setPrincipal] = React.useState<string>("10000")
  const [rate, setRate] = React.useState<string>("5")
  const [years, setYears] = React.useState<string>("10")
  const [frequency, setFrequency] = React.useState<string>("12")
  const [result, setResult] = React.useState<{
    futureValue: number
    totalInterest: number
  } | null>(null)

  const handleCalculate = () => {
    const p = parseFloat(principal) || 0
    const r = parseFloat(rate) / 100 || 0
    const y = parseFloat(years) || 0
    const f = parseInt(frequency) || 12

    const fv = calculateFutureValue(p, r, f, y)
    setResult({
      futureValue: fv,
      totalInterest: fv - p,
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5" />
          复利计算器
        </CardTitle>
        <CardDescription>计算本金在复利条件下的终值</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="principal">本金 (¥)</Label>
            <Input
              id="principal"
              type="number"
              placeholder="输入本金"
              value={principal}
              onChange={(e) => setPrincipal(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="rate">年利率 (%)</Label>
            <Input
              id="rate"
              type="number"
              step="0.01"
              placeholder="输入年利率"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="years">投资年限</Label>
            <Input
              id="years"
              type="number"
              placeholder="输入年数"
              value={years}
              onChange={(e) => setYears(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="frequency">复利频率</Label>
            <Select value={frequency} onValueChange={setFrequency}>
              <SelectTrigger>
                <SelectValue placeholder="选择复利频率" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">每年</SelectItem>
                <SelectItem value="2">每半年</SelectItem>
                <SelectItem value="4">每季度</SelectItem>
                <SelectItem value="12">每月</SelectItem>
                <SelectItem value="365">每日</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button onClick={handleCalculate} className="w-full">
          <Calculator className="h-4 w-4 mr-2" />
          计算
        </Button>

        {result && (
          <div className="mt-4 p-4 bg-muted rounded-lg space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">终值:</span>
              <span className="font-bold text-lg text-primary">
                {formatCurrency(result.futureValue)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">利息收益:</span>
              <span className="font-semibold text-green-600 dark:text-green-400">
                {formatCurrency(result.totalInterest)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">本金:</span>
              <span>{formatCurrency(parseFloat(principal) || 0)}</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
