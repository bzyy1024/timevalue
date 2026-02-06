"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  nominalToEffective,
  effectiveToNominal,
  formatPercent,
} from "@/lib/calculations"
import { Calculator, RotateCcw, ArrowRightLeft, HelpCircle } from "lucide-react"

type ConversionType = "nom-to-eff" | "eff-to-nom"

export function InterestRateConverter() {
  const [conversionType, setConversionType] = React.useState<ConversionType>("nom-to-eff")
  const [inputRate, setInputRate] = React.useState<string>("12")
  const [compoundingPeriods, setCompoundingPeriods] = React.useState<string>("12")
  const [result, setResult] = React.useState<number | null>(null)
  const [showHelp, setShowHelp] = React.useState<boolean>(false)

  const handleCalculate = () => {
    const rate = parseFloat(inputRate) || 0
    const periods = parseInt(compoundingPeriods) || 12

    if (conversionType === "nom-to-eff") {
      setResult(nominalToEffective(rate, periods))
    } else {
      setResult(effectiveToNominal(rate, periods))
    }
  }

  const handleSwap = () => {
    if (result !== null) {
      setInputRate(result.toFixed(4))
    }
    setConversionType(conversionType === "nom-to-eff" ? "eff-to-nom" : "nom-to-eff")
    setResult(null)
  }

  const handleReset = () => {
    setInputRate("12")
    setCompoundingPeriods("12")
    setResult(null)
    setConversionType("nom-to-eff")
  }

  const inputLabel = conversionType === "nom-to-eff" ? "名义利率 (NOM)" : "实际利率 (EFF)"
  const outputLabel = conversionType === "nom-to-eff" ? "实际利率 (EFF)" : "名义利率 (NOM)"

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <ArrowRightLeft className="h-5 w-5" />
              利率转换器 (ICONV)
            </CardTitle>
            <CardDescription>
              名义利率与实际利率之间的转换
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
              <li><strong>名义利率 (NOM)</strong> - 年度报价利率，不考虑复利影响</li>
              <li><strong>实际利率 (EFF)</strong> - 考虑复利后的真实年利率</li>
              <li><strong>复利次数 (C/Y)</strong> - 每年的复利次数</li>
            </ul>
            <div className="mt-3 p-3 bg-background rounded border">
              <p className="font-medium mb-2">公式：</p>
              <p className="text-muted-foreground text-xs">
                EFF = (1 + NOM/C/Y)^(C/Y) - 1
              </p>
              <p className="text-muted-foreground text-xs mt-1">
                NOM = C/Y × ((1 + EFF)^(1/C/Y) - 1)
              </p>
            </div>
            <p className="text-muted-foreground mt-2">
              <strong>示例：</strong>12% 名义利率，月复利 → 12.68% 实际利率
            </p>
          </div>
        )}

        {/* 转换类型选择 */}
        <div className="space-y-2">
          <Label>转换方向</Label>
          <Select value={conversionType} onValueChange={(v) => {
            setConversionType(v as ConversionType)
            setResult(null)
          }}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="nom-to-eff">名义利率 → 实际利率</SelectItem>
              <SelectItem value="eff-to-nom">实际利率 → 名义利率</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* 输入字段 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="iconv-input">{inputLabel} (%)</Label>
            <Input
              id="iconv-input"
              type="number"
              step="0.01"
              value={inputRate}
              onChange={(e) => {
                setInputRate(e.target.value)
                setResult(null)
              }}
              placeholder="输入利率"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="iconv-cy">每年复利次数 (C/Y)</Label>
            <Select value={compoundingPeriods} onValueChange={(v) => {
              setCompoundingPeriods(v)
              setResult(null)
            }}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1 (每年)</SelectItem>
                <SelectItem value="2">2 (每半年)</SelectItem>
                <SelectItem value="4">4 (每季度)</SelectItem>
                <SelectItem value="12">12 (每月)</SelectItem>
                <SelectItem value="52">52 (每周)</SelectItem>
                <SelectItem value="365">365 (每日)</SelectItem>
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
          <Button variant="outline" onClick={handleSwap} disabled={result === null}>
            <ArrowRightLeft className="h-4 w-4 mr-2" />
            互换
          </Button>
          <Button variant="outline" onClick={handleReset}>
            <RotateCcw className="h-4 w-4 mr-2" />
            重置
          </Button>
        </div>

        {/* 结果显示 */}
        {result !== null && (
          <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="text-center p-3 bg-background rounded-lg">
                <div className="text-sm text-muted-foreground">{inputLabel}</div>
                <div className="text-xl font-bold mt-1">{formatPercent(parseFloat(inputRate) || 0)}</div>
              </div>
              <div className="text-center p-3 bg-background rounded-lg">
                <div className="text-sm text-muted-foreground">{outputLabel}</div>
                <div className="text-xl font-bold text-primary mt-1">{formatPercent(result)}</div>
              </div>
            </div>
            <div className="mt-4 text-center text-sm text-muted-foreground">
              复利频率：每年 {compoundingPeriods} 次
              {parseInt(compoundingPeriods) === 12 && "（每月复利）"}
              {parseInt(compoundingPeriods) === 4 && "（每季复利）"}
              {parseInt(compoundingPeriods) === 2 && "（每半年复利）"}
              {parseInt(compoundingPeriods) === 1 && "（每年复利）"}
              {parseInt(compoundingPeriods) === 365 && "（每日复利）"}
            </div>
          </div>
        )}

        {/* 比较表格 */}
        {result !== null && (
          <div className="mt-4">
            <Label className="mb-2 block">不同复利频率比较</Label>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 px-2">复利频率</th>
                    <th className="text-right py-2 px-2">名义利率</th>
                    <th className="text-right py-2 px-2">实际利率</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { label: "每年", periods: 1 },
                    { label: "每半年", periods: 2 },
                    { label: "每季度", periods: 4 },
                    { label: "每月", periods: 12 },
                    { label: "每周", periods: 52 },
                    { label: "每日", periods: 365 },
                  ].map(({ label, periods }) => {
                    const nomRate = conversionType === "nom-to-eff" 
                      ? parseFloat(inputRate) || 0
                      : effectiveToNominal(parseFloat(inputRate) || 0, periods)
                    const effRate = conversionType === "nom-to-eff"
                      ? nominalToEffective(parseFloat(inputRate) || 0, periods)
                      : parseFloat(inputRate) || 0
                    const isSelected = periods === parseInt(compoundingPeriods)
                    
                    return (
                      <tr 
                        key={periods} 
                        className={`border-b border-border/50 ${isSelected ? "bg-primary/10" : ""}`}
                      >
                        <td className="py-2 px-2">{label}</td>
                        <td className="text-right py-2 px-2">{formatPercent(nomRate)}</td>
                        <td className="text-right py-2 px-2 font-medium">{formatPercent(effRate)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
