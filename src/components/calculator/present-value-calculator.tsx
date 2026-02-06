"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { calculatePresentValue, formatCurrency } from "@/lib/calculations"
import { Calculator, Clock } from "lucide-react"

export function PresentValueCalculator() {
  const [futureValue, setFutureValue] = React.useState<string>("100000")
  const [rate, setRate] = React.useState<string>("5")
  const [years, setYears] = React.useState<string>("10")
  const [frequency, setFrequency] = React.useState<string>("1")
  const [result, setResult] = React.useState<{
    presentValue: number
    discount: number
  } | null>(null)

  const handleCalculate = () => {
    const fv = parseFloat(futureValue) || 0
    const r = parseFloat(rate) / 100 || 0
    const y = parseFloat(years) || 0
    const f = parseInt(frequency) || 1

    const pv = calculatePresentValue(fv, r, f, y)
    setResult({
      presentValue: pv,
      discount: fv - pv,
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          现值计算器
        </CardTitle>
        <CardDescription>计算未来金额的当前价值</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="future-value">终值 (¥)</Label>
            <Input
              id="future-value"
              type="number"
              placeholder="输入终值"
              value={futureValue}
              onChange={(e) => setFutureValue(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="pv-rate">折现率/年利率 (%)</Label>
            <Input
              id="pv-rate"
              type="number"
              step="0.01"
              placeholder="输入折现率"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="pv-years">年数</Label>
            <Input
              id="pv-years"
              type="number"
              placeholder="输入年数"
              value={years}
              onChange={(e) => setYears(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="pv-frequency">复利频率</Label>
            <Select value={frequency} onValueChange={setFrequency}>
              <SelectTrigger>
                <SelectValue placeholder="选择复利频率" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">每年</SelectItem>
                <SelectItem value="2">每半年</SelectItem>
                <SelectItem value="4">每季度</SelectItem>
                <SelectItem value="12">每月</SelectItem>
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
              <span className="text-muted-foreground">现值:</span>
              <span className="font-bold text-lg text-primary">
                {formatCurrency(result.presentValue)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">折现金额:</span>
              <span className="text-orange-600 dark:text-orange-400">
                {formatCurrency(result.discount)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">终值:</span>
              <span>{formatCurrency(parseFloat(futureValue) || 0)}</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
