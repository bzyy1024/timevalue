"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  calculateBondPrice,
  calculateBondYTM,
  formatCurrency,
  formatPercent,
} from "@/lib/calculations"
import { Calculator, RotateCcw, HelpCircle, Landmark } from "lucide-react"

type SolveFor = "price" | "ytm"

export function BondCalculator() {
  const [solveFor, setSolveFor] = React.useState<SolveFor>("price")
  const [faceValue, setFaceValue] = React.useState<string>("1000")
  const [couponRate, setCouponRate] = React.useState<string>("5")
  const [yieldRate, setYieldRate] = React.useState<string>("6")
  const [currentPrice, setCurrentPrice] = React.useState<string>("950")
  const [yearsToMaturity, setYearsToMaturity] = React.useState<string>("10")
  const [paymentsPerYear, setPaymentsPerYear] = React.useState<string>("2")
  const [showHelp, setShowHelp] = React.useState<boolean>(false)

  const [result, setResult] = React.useState<{
    value: number
    label: string
    formatted: string
    premium?: number
    currentYield?: number
  } | null>(null)

  const handleCalculate = () => {
    const face = parseFloat(faceValue) || 0
    const coupon = parseFloat(couponRate) || 0
    const yield_ = parseFloat(yieldRate) || 0
    const price = parseFloat(currentPrice) || 0
    const years = parseFloat(yearsToMaturity) || 0
    const payments = parseInt(paymentsPerYear) || 2

    if (solveFor === "price") {
      const bondPrice = calculateBondPrice(face, coupon, yield_, years, payments)
      const premium = bondPrice - face
      const currentYield = (face * coupon / 100) / bondPrice * 100

      setResult({
        value: bondPrice,
        label: "债券价格",
        formatted: formatCurrency(bondPrice),
        premium,
        currentYield,
      })
      setCurrentPrice(bondPrice.toFixed(2))
    } else {
      const ytm = calculateBondYTM(face, coupon, price, years, payments)
      const premium = price - face
      const currentYield = (face * coupon / 100) / price * 100

      setResult({
        value: ytm,
        label: "到期收益率 (YTM)",
        formatted: formatPercent(ytm),
        premium,
        currentYield,
      })
      setYieldRate(ytm.toFixed(4))
    }
  }

  const handleReset = () => {
    setSolveFor("price")
    setFaceValue("1000")
    setCouponRate("5")
    setYieldRate("6")
    setCurrentPrice("950")
    setYearsToMaturity("10")
    setPaymentsPerYear("2")
    setResult(null)
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Landmark className="h-5 w-5" />
              债券计算器 (BOND)
            </CardTitle>
            <CardDescription>
              计算债券价格或到期收益率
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
              <li><strong>面值</strong> - 债券到期时偿还的金额（通常为1000）</li>
              <li><strong>票面利率</strong> - 每年支付的利息占面值的百分比</li>
              <li><strong>到期收益率 (YTM)</strong> - 持有债券到期的年化收益率</li>
              <li><strong>当前价格</strong> - 债券的市场价格</li>
              <li><strong>剩余期限</strong> - 距离债券到期的年数</li>
            </ul>
            <div className="mt-3 p-3 bg-background rounded border">
              <p className="font-medium mb-2">债券价格与收益率关系：</p>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>• 价格 &gt; 面值 = 溢价债券（YTM &lt; 票面利率）</li>
                <li>• 价格 = 面值 = 平价债券（YTM = 票面利率）</li>
                <li>• 价格 &lt; 面值 = 折价债券（YTM &gt; 票面利率）</li>
              </ul>
            </div>
          </div>
        )}

        {/* 计算目标 */}
        <div className="space-y-2">
          <Label>计算目标</Label>
          <Select value={solveFor} onValueChange={(v) => {
            setSolveFor(v as SolveFor)
            setResult(null)
          }}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="price">计算债券价格</SelectItem>
              <SelectItem value="ytm">计算到期收益率 (YTM)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* 输入字段 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="bond-face">面值</Label>
            <Input
              id="bond-face"
              type="number"
              value={faceValue}
              onChange={(e) => setFaceValue(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bond-coupon">票面利率 (%)</Label>
            <Input
              id="bond-coupon"
              type="number"
              step="0.01"
              value={couponRate}
              onChange={(e) => setCouponRate(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label 
              htmlFor="bond-yield"
              className={solveFor === "ytm" ? "text-primary font-semibold" : ""}
            >
              到期收益率 (%) {solveFor === "ytm" && "← 计算"}
            </Label>
            <Input
              id="bond-yield"
              type="number"
              step="0.01"
              value={yieldRate}
              onChange={(e) => setYieldRate(e.target.value)}
              disabled={solveFor === "ytm"}
              className={solveFor === "ytm" ? "border-primary bg-primary/5" : ""}
            />
          </div>
          <div className="space-y-2">
            <Label 
              htmlFor="bond-price"
              className={solveFor === "price" ? "text-primary font-semibold" : ""}
            >
              当前价格 {solveFor === "price" && "← 计算"}
            </Label>
            <Input
              id="bond-price"
              type="number"
              value={currentPrice}
              onChange={(e) => setCurrentPrice(e.target.value)}
              disabled={solveFor === "price"}
              className={solveFor === "price" ? "border-primary bg-primary/5" : ""}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bond-years">剩余期限（年）</Label>
            <Input
              id="bond-years"
              type="number"
              step="0.5"
              value={yearsToMaturity}
              onChange={(e) => setYearsToMaturity(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>付息频率</Label>
            <Select value={paymentsPerYear} onValueChange={setPaymentsPerYear}>
              <SelectTrigger>
                <SelectValue />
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
          <div className="space-y-4">
            <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
              <div className="text-center">
                <div className="text-sm text-muted-foreground">{result.label}</div>
                <div className="text-3xl font-bold text-primary mt-1">{result.formatted}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-3 bg-muted rounded-lg">
                <div className="text-xs text-muted-foreground">溢价/折价</div>
                <div className={`text-lg font-semibold ${result.premium && result.premium > 0 ? "text-green-600" : result.premium && result.premium < 0 ? "text-red-600" : ""}`}>
                  {result.premium !== undefined && (
                    <>
                      {result.premium > 0 ? "溢价 +" : result.premium < 0 ? "折价 " : "平价 "}
                      {formatCurrency(Math.abs(result.premium))}
                    </>
                  )}
                </div>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <div className="text-xs text-muted-foreground">当前收益率</div>
                <div className="text-lg font-semibold">
                  {result.currentYield !== undefined && formatPercent(result.currentYield)}
                </div>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <div className="text-xs text-muted-foreground">每期息票</div>
                <div className="text-lg font-semibold">
                  {formatCurrency(
                    (parseFloat(faceValue) || 0) * (parseFloat(couponRate) || 0) / 100 / (parseInt(paymentsPerYear) || 2)
                  )}
                </div>
              </div>
            </div>

            <div className="text-sm text-muted-foreground text-center">
              总息票支付：{parseInt(paymentsPerYear) || 2} × {parseFloat(yearsToMaturity) || 0} = {(parseInt(paymentsPerYear) || 2) * (parseFloat(yearsToMaturity) || 0)} 次
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
