"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { calculateAnnuityFV, formatCurrency } from "@/lib/calculations"
import { Calculator, PiggyBank } from "lucide-react"

export function InvestmentCalculator() {
  const [monthlyInvestment, setMonthlyInvestment] = React.useState<string>("1000")
  const [rate, setRate] = React.useState<string>("8")
  const [years, setYears] = React.useState<string>("20")
  const [result, setResult] = React.useState<{
    futureValue: number
    totalInvested: number
    totalGain: number
  } | null>(null)

  const handleCalculate = () => {
    const pmt = parseFloat(monthlyInvestment) || 0
    const annualRate = parseFloat(rate) / 100 || 0
    const monthlyRate = annualRate / 12
    const months = (parseFloat(years) || 0) * 12

    const fv = calculateAnnuityFV(pmt, monthlyRate, months)
    const totalInvested = pmt * months

    setResult({
      futureValue: fv,
      totalInvested,
      totalGain: fv - totalInvested,
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <PiggyBank className="h-5 w-5" />
          定投计算器
        </CardTitle>
        <CardDescription>计算定期定额投资的终值</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="monthly-investment">每月投资 (¥)</Label>
            <Input
              id="monthly-investment"
              type="number"
              placeholder="输入每月投资金额"
              value={monthlyInvestment}
              onChange={(e) => setMonthlyInvestment(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="investment-rate">预期年化收益率 (%)</Label>
            <Input
              id="investment-rate"
              type="number"
              step="0.01"
              placeholder="输入预期收益率"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="investment-years">投资年限</Label>
            <Input
              id="investment-years"
              type="number"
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
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">最终资产:</span>
              <span className="font-bold text-2xl text-primary">
                {formatCurrency(result.futureValue)}
              </span>
            </div>
            <div className="border-t pt-3 space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">投入本金:</span>
                <span>{formatCurrency(result.totalInvested)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">投资收益:</span>
                <span className="text-green-600 dark:text-green-400 font-semibold">
                  {formatCurrency(result.totalGain)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">收益倍数:</span>
                <span className="font-semibold">
                  {(result.futureValue / result.totalInvested).toFixed(2)}x
                </span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
