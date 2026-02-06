"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  tvmCalculateFV,
  tvmCalculatePV,
  tvmCalculatePMT,
  tvmCalculateN,
  tvmCalculateIY,
  formatCurrency,
  formatPercent,
  formatNumber,
} from "@/lib/calculations"
import { Calculator, RotateCcw, HelpCircle, ArrowDown, ArrowUp } from "lucide-react"

type SolveFor = "PV" | "FV" | "PMT" | "N" | "IY"

interface TVMResult {
  value: number
  label: string
  formatted: string
}

export function TVMCalculator() {
  const [n, setN] = React.useState<string>("12")
  const [iy, setIY] = React.useState<string>("5")
  const [pv, setPV] = React.useState<string>("-10000")
  const [pmt, setPMT] = React.useState<string>("0")
  const [fv, setFV] = React.useState<string>("0")
  const [py, setPY] = React.useState<string>("12")
  const [cy, setCY] = React.useState<string>("12")
  const [pmtAtBeginning, setPmtAtBeginning] = React.useState<boolean>(false)
  const [solveFor, setSolveFor] = React.useState<SolveFor>("FV")
  const [result, setResult] = React.useState<TVMResult | null>(null)
  const [showHelp, setShowHelp] = React.useState<boolean>(false)

  // 生成付款计划
  const [paymentSchedule, setPaymentSchedule] = React.useState<Array<{
    period: number
    payment: number
    principal: number
    interest: number
    balance: number
  }>>([])

  const handleCalculate = () => {
    const nVal = parseFloat(n) || 0
    const iyVal = parseFloat(iy) || 0
    const pvVal = parseFloat(pv) || 0
    const pmtVal = parseFloat(pmt) || 0
    const fvVal = parseFloat(fv) || 0
    const pyVal = parseFloat(py) || 12
    const cyVal = parseFloat(cy) || 12

    // 调整利率为每期利率
    const periodRate = iyVal / pyVal

    let calculatedValue: number = 0
    let label = ""
    let formatted = ""

    switch (solveFor) {
      case "FV":
        calculatedValue = tvmCalculateFV(nVal, periodRate, pvVal, pmtVal, pmtAtBeginning)
        label = "终值 (FV)"
        formatted = formatCurrency(calculatedValue)
        setFV(calculatedValue.toFixed(2))
        break
      case "PV":
        calculatedValue = tvmCalculatePV(nVal, periodRate, pmtVal, fvVal, pmtAtBeginning)
        label = "现值 (PV)"
        formatted = formatCurrency(calculatedValue)
        setPV(calculatedValue.toFixed(2))
        break
      case "PMT":
        calculatedValue = tvmCalculatePMT(nVal, periodRate, pvVal, fvVal, pmtAtBeginning)
        label = "每期付款 (PMT)"
        formatted = formatCurrency(calculatedValue)
        setPMT(calculatedValue.toFixed(2))
        break
      case "N":
        calculatedValue = tvmCalculateN(periodRate, pvVal, pmtVal, fvVal, pmtAtBeginning)
        label = "期数 (N)"
        formatted = formatNumber(calculatedValue, 2)
        setN(calculatedValue.toFixed(2))
        break
      case "IY":
        calculatedValue = tvmCalculateIY(nVal, pvVal, pmtVal, fvVal, pmtAtBeginning) * pyVal
        label = "年利率 (I/Y)"
        formatted = formatPercent(calculatedValue)
        setIY(calculatedValue.toFixed(4))
        break
    }

    setResult({ value: calculatedValue, label, formatted })
    
    // 生成付款计划（如果有PMT且PV为负数表示贷款）
    generateSchedule(nVal, periodRate, pvVal, pmtVal, fvVal)
  }

  const generateSchedule = (nVal: number, periodRate: number, pvVal: number, pmtVal: number, fvVal: number) => {
    // 只有当PV为负（贷款）且PMT为正（还款）时才生成还款计划
    if (pmtVal === 0 || nVal <= 0 || pvVal >= 0) {
      setPaymentSchedule([])
      return
    }

    const schedule: typeof paymentSchedule = []
    const rate = periodRate / 100  // periodRate 已经是每期利率的百分比形式
    let balance = Math.abs(pvVal)  // 贷款余额为正数
    const payment = Math.abs(pmtVal)  // 每期还款额为正数

    for (let i = 1; i <= Math.min(nVal, 360); i++) {
      let interest: number
      let principal: number

      if (pmtAtBeginning && i === 1) {
        // 期初付款：第一期没有利息
        interest = 0
        principal = payment
      } else {
        interest = balance * rate
        principal = payment - interest
      }

      balance -= principal

      schedule.push({
        period: i,
        payment: payment,
        principal,
        interest,
        balance: Math.abs(balance) < 0.01 ? 0 : balance,
      })
    }

    setPaymentSchedule(schedule)
  }

  const handleReset = () => {
    setN("12")
    setIY("5")
    setPV("-10000")
    setPMT("0")
    setFV("0")
    setPY("12")
    setCY("12")
    setPmtAtBeginning(false)
    setSolveFor("FV")
    setResult(null)
    setPaymentSchedule([])
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                货币时间价值 (TVM) 计算器
              </CardTitle>
              <CardDescription>
                计算现值、终值、付款额、期数或利率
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
                <li><strong>N</strong> - 期数（付款总次数）</li>
                <li><strong>I/Y</strong> - 年利率（百分比形式）</li>
                <li><strong>PV</strong> - 现值（现在的金额，流出为负）</li>
                <li><strong>PMT</strong> - 每期付款（支出为负，收入为正）</li>
                <li><strong>FV</strong> - 终值（未来的金额）</li>
                <li><strong>P/Y</strong> - 每年付款次数</li>
                <li><strong>C/Y</strong> - 每年复利次数</li>
              </ul>
              <p className="text-muted-foreground mt-2">
                <strong>现金流符号约定：</strong>流出（支出/投资）为负，流入（收入）为正
              </p>
            </div>
          )}

          {/* 选择要计算的变量 */}
          <div className="space-y-2">
            <Label>计算目标</Label>
            <Select value={solveFor} onValueChange={(v) => setSolveFor(v as SolveFor)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PV">现值 (PV)</SelectItem>
                <SelectItem value="FV">终值 (FV)</SelectItem>
                <SelectItem value="PMT">每期付款 (PMT)</SelectItem>
                <SelectItem value="N">期数 (N)</SelectItem>
                <SelectItem value="IY">年利率 (I/Y)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* 输入字段 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="tvm-n" className={solveFor === "N" ? "text-primary font-semibold" : ""}>
                期数 (N) {solveFor === "N" && "← 计算"}
              </Label>
              <Input
                id="tvm-n"
                type="number"
                value={n}
                onChange={(e) => setN(e.target.value)}
                disabled={solveFor === "N"}
                className={solveFor === "N" ? "border-primary bg-primary/5" : ""}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tvm-iy" className={solveFor === "IY" ? "text-primary font-semibold" : ""}>
                年利率 I/Y (%) {solveFor === "IY" && "← 计算"}
              </Label>
              <Input
                id="tvm-iy"
                type="number"
                step="0.01"
                value={iy}
                onChange={(e) => setIY(e.target.value)}
                disabled={solveFor === "IY"}
                className={solveFor === "IY" ? "border-primary bg-primary/5" : ""}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tvm-pv" className={solveFor === "PV" ? "text-primary font-semibold" : ""}>
                现值 (PV) {solveFor === "PV" && "← 计算"}
              </Label>
              <Input
                id="tvm-pv"
                type="number"
                value={pv}
                onChange={(e) => setPV(e.target.value)}
                disabled={solveFor === "PV"}
                className={solveFor === "PV" ? "border-primary bg-primary/5" : ""}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tvm-pmt" className={solveFor === "PMT" ? "text-primary font-semibold" : ""}>
                每期付款 (PMT) {solveFor === "PMT" && "← 计算"}
              </Label>
              <Input
                id="tvm-pmt"
                type="number"
                value={pmt}
                onChange={(e) => setPMT(e.target.value)}
                disabled={solveFor === "PMT"}
                className={solveFor === "PMT" ? "border-primary bg-primary/5" : ""}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tvm-fv" className={solveFor === "FV" ? "text-primary font-semibold" : ""}>
                终值 (FV) {solveFor === "FV" && "← 计算"}
              </Label>
              <Input
                id="tvm-fv"
                type="number"
                value={fv}
                onChange={(e) => setFV(e.target.value)}
                disabled={solveFor === "FV"}
                className={solveFor === "FV" ? "border-primary bg-primary/5" : ""}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tvm-py">每年付款次数 (P/Y)</Label>
              <Select value={py} onValueChange={setPY}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 (每年)</SelectItem>
                  <SelectItem value="2">2 (每半年)</SelectItem>
                  <SelectItem value="4">4 (每季度)</SelectItem>
                  <SelectItem value="12">12 (每月)</SelectItem>
                  <SelectItem value="26">26 (每两周)</SelectItem>
                  <SelectItem value="52">52 (每周)</SelectItem>
                  <SelectItem value="365">365 (每日)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="tvm-cy">每年复利次数 (C/Y)</Label>
              <Select value={cy} onValueChange={setCY}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 (每年)</SelectItem>
                  <SelectItem value="2">2 (每半年)</SelectItem>
                  <SelectItem value="4">4 (每季度)</SelectItem>
                  <SelectItem value="12">12 (每月)</SelectItem>
                  <SelectItem value="365">365 (每日)</SelectItem>
                </SelectContent>
              </Select>
            </div>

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
            <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
              <div className="text-center">
                <div className="text-sm text-muted-foreground mb-1">{result.label}</div>
                <div className="text-3xl font-bold text-primary">{result.formatted}</div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 现金流时间轴 */}
      {result && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">现金流时间轴</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between overflow-x-auto pb-4">
              <div className="flex items-center min-w-max">
                {/* PV */}
                <div className="flex flex-col items-center">
                  <div className={`text-xs mb-1 ${parseFloat(pv) < 0 ? "text-red-500" : "text-green-500"}`}>
                    {parseFloat(pv) < 0 ? <ArrowDown className="h-4 w-4" /> : <ArrowUp className="h-4 w-4" />}
                  </div>
                  <div className="w-2 h-2 rounded-full bg-primary"></div>
                  <div className="text-xs mt-1">0</div>
                  <div className={`text-xs font-medium ${parseFloat(pv) < 0 ? "text-red-500" : "text-green-500"}`}>
                    {formatCurrency(parseFloat(pv) || 0)}
                  </div>
                </div>

                {/* 连接线 */}
                <div className="w-16 sm:w-24 h-0.5 bg-border"></div>

                {/* PMT区域 */}
                {parseFloat(pmt) !== 0 && (
                  <>
                    <div className="flex flex-col items-center">
                      <div className={`text-xs mb-1 ${parseFloat(pmt) < 0 ? "text-red-500" : "text-green-500"}`}>
                        {parseFloat(pmt) < 0 ? <ArrowDown className="h-4 w-4" /> : <ArrowUp className="h-4 w-4" />}
                      </div>
                      <div className="w-2 h-2 rounded-full bg-muted-foreground"></div>
                      <div className="text-xs mt-1">1...{n}</div>
                      <div className={`text-xs font-medium ${parseFloat(pmt) < 0 ? "text-red-500" : "text-green-500"}`}>
                        {formatCurrency(parseFloat(pmt) || 0)}
                      </div>
                    </div>
                    <div className="w-16 sm:w-24 h-0.5 bg-border"></div>
                  </>
                )}

                {/* FV */}
                <div className="flex flex-col items-center">
                  <div className={`text-xs mb-1 ${parseFloat(fv) < 0 ? "text-red-500" : "text-green-500"}`}>
                    {parseFloat(fv) < 0 ? <ArrowDown className="h-4 w-4" /> : <ArrowUp className="h-4 w-4" />}
                  </div>
                  <div className="w-2 h-2 rounded-full bg-primary"></div>
                  <div className="text-xs mt-1">{n}</div>
                  <div className={`text-xs font-medium ${parseFloat(fv) < 0 ? "text-red-500" : "text-green-500"}`}>
                    {formatCurrency(parseFloat(fv) || 0)}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex justify-center gap-4 text-xs text-muted-foreground mt-2">
              <span className="flex items-center gap-1">
                <ArrowUp className="h-3 w-3 text-green-500" /> 流入
              </span>
              <span className="flex items-center gap-1">
                <ArrowDown className="h-3 w-3 text-red-500" /> 流出
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 付款计划表 */}
      {paymentSchedule.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">付款计划</CardTitle>
            <CardDescription>
              显示前 {Math.min(paymentSchedule.length, 12)} 期（共 {paymentSchedule.length} 期）
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 px-2">期数</th>
                    <th className="text-right py-2 px-2">付款</th>
                    <th className="text-right py-2 px-2">本金</th>
                    <th className="text-right py-2 px-2">利息</th>
                    <th className="text-right py-2 px-2">余额</th>
                  </tr>
                </thead>
                <tbody>
                  {paymentSchedule.slice(0, 12).map((row) => (
                    <tr key={row.period} className="border-b border-border/50">
                      <td className="py-2 px-2">{row.period}</td>
                      <td className="text-right py-2 px-2">{formatCurrency(row.payment)}</td>
                      <td className="text-right py-2 px-2">{formatCurrency(row.principal)}</td>
                      <td className="text-right py-2 px-2">{formatCurrency(row.interest)}</td>
                      <td className="text-right py-2 px-2">{formatCurrency(row.balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
