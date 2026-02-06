"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { calculateLoanPayment, calculateTotalInterest, formatCurrency } from "@/lib/calculations"
import { Calculator, Home } from "lucide-react"

export function LoanCalculator() {
  const [principal, setPrincipal] = React.useState<string>("1000000")
  const [rate, setRate] = React.useState<string>("4.2")
  const [years, setYears] = React.useState<string>("30")
  const [result, setResult] = React.useState<{
    monthlyPayment: number
    totalPayment: number
    totalInterest: number
  } | null>(null)

  const handleCalculate = () => {
    const p = parseFloat(principal) || 0
    const r = parseFloat(rate) / 100 || 0
    const months = (parseFloat(years) || 0) * 12

    const monthlyPayment = calculateLoanPayment(p, r, months)
    const totalInterest = calculateTotalInterest(p, r, months)

    setResult({
      monthlyPayment,
      totalPayment: monthlyPayment * months,
      totalInterest,
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Home className="h-5 w-5" />
          贷款计算器
        </CardTitle>
        <CardDescription>计算等额本息贷款的月供和利息</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="loan-principal">贷款金额 (¥)</Label>
            <Input
              id="loan-principal"
              type="number"
              placeholder="输入贷款金额"
              value={principal}
              onChange={(e) => setPrincipal(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="loan-rate">年利率 (%)</Label>
            <Input
              id="loan-rate"
              type="number"
              step="0.01"
              placeholder="输入年利率"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="loan-years">贷款年限</Label>
            <Input
              id="loan-years"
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
              <span className="text-muted-foreground">每月还款:</span>
              <span className="font-bold text-2xl text-primary">
                {formatCurrency(result.monthlyPayment)}
              </span>
            </div>
            <div className="border-t pt-3 space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">贷款本金:</span>
                <span>{formatCurrency(parseFloat(principal) || 0)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">利息总额:</span>
                <span className="text-orange-600 dark:text-orange-400">
                  {formatCurrency(result.totalInterest)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">还款总额:</span>
                <span className="font-semibold">{formatCurrency(result.totalPayment)}</span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
