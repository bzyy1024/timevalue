"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  daysBetweenActual,
  daysBetween360,
  addDays,
  formatNumber,
} from "@/lib/calculations"
import { Calculator, RotateCcw, HelpCircle, Calendar } from "lucide-react"

type CalculationMode = "days-between" | "date-from-days"
type DayCountMethod = "actual" | "360"

export function DateCalculator() {
  const [mode, setMode] = React.useState<CalculationMode>("days-between")
  const [dayCountMethod, setDayCountMethod] = React.useState<DayCountMethod>("actual")
  const [date1, setDate1] = React.useState<string>(new Date().toISOString().split('T')[0])
  const [date2, setDate2] = React.useState<string>(
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  )
  const [days, setDays] = React.useState<string>("30")
  const [showHelp, setShowHelp] = React.useState<boolean>(false)

  const [result, setResult] = React.useState<{
    days?: number
    days360?: number
    resultDate?: string
  } | null>(null)

  const handleCalculate = () => {
    if (mode === "days-between") {
      const d1 = new Date(date1)
      const d2 = new Date(date2)
      
      if (isNaN(d1.getTime()) || isNaN(d2.getTime())) return

      const actualDays = daysBetweenActual(d1, d2)
      const days360Result = daysBetween360(d1, d2)

      setResult({
        days: actualDays,
        days360: days360Result,
      })
    } else {
      const d1 = new Date(date1)
      const daysNum = parseInt(days) || 0
      
      if (isNaN(d1.getTime())) return

      const resultDate = addDays(d1, daysNum)
      setResult({
        days: daysNum,
        resultDate: resultDate.toISOString().split('T')[0],
      })
    }
  }

  const handleReset = () => {
    setMode("days-between")
    setDayCountMethod("actual")
    setDate1(new Date().toISOString().split('T')[0])
    setDate2(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0])
    setDays("30")
    setResult(null)
  }

  const formatDateDisplay = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long',
    })
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              日期计算器 (DATE)
            </CardTitle>
            <CardDescription>
              计算日期之间的天数或从日期推算天数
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
              <li><strong>实际天数 (ACT)</strong> - 按日历实际天数计算</li>
              <li><strong>360天模式</strong> - 假设每月30天，每年360天（银行常用）</li>
              <li><strong>DT1</strong> - 起始日期</li>
              <li><strong>DT2</strong> - 结束日期</li>
              <li><strong>DBD</strong> - 两个日期之间的天数</li>
            </ul>
            <p className="text-muted-foreground mt-2">
              <strong>360天模式：</strong>常用于计算利息时使用，假设每个月都是30天
            </p>
          </div>
        )}

        {/* 计算模式选择 */}
        <div className="space-y-2">
          <Label>计算模式</Label>
          <Select value={mode} onValueChange={(v) => {
            setMode(v as CalculationMode)
            setResult(null)
          }}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="days-between">计算两个日期之间的天数</SelectItem>
              <SelectItem value="date-from-days">从日期加/减天数</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {mode === "days-between" ? (
          <>
            {/* 两日期之间的天数 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="date-dt1">起始日期 (DT1)</Label>
                <Input
                  id="date-dt1"
                  type="date"
                  value={date1}
                  onChange={(e) => setDate1(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="date-dt2">结束日期 (DT2)</Label>
                <Input
                  id="date-dt2"
                  type="date"
                  value={date2}
                  onChange={(e) => setDate2(e.target.value)}
                />
              </div>
            </div>

            {/* 天数计算方法 */}
            <div className="space-y-2">
              <Label>计算方法</Label>
              <Select value={dayCountMethod} onValueChange={(v) => setDayCountMethod(v as DayCountMethod)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="actual">实际天数 (ACT/365)</SelectItem>
                  <SelectItem value="360">360天模式 (30/360)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </>
        ) : (
          <>
            {/* 从日期加天数 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="date-start">起始日期</Label>
                <Input
                  id="date-start"
                  type="date"
                  value={date1}
                  onChange={(e) => setDate1(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="date-days">天数（正数为加，负数为减）</Label>
                <Input
                  id="date-days"
                  type="number"
                  value={days}
                  onChange={(e) => setDays(e.target.value)}
                />
              </div>
            </div>
          </>
        )}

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
          <div className="p-4 bg-primary/10 rounded-lg border border-primary/20 space-y-4">
            {mode === "days-between" ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-3 bg-background rounded-lg">
                    <div className="text-sm text-muted-foreground">实际天数 (DBD)</div>
                    <div className="text-2xl font-bold text-primary">{result.days} 天</div>
                  </div>
                  <div className="p-3 bg-background rounded-lg">
                    <div className="text-sm text-muted-foreground">360天模式</div>
                    <div className="text-2xl font-bold">{result.days360} 天</div>
                  </div>
                </div>
                <div className="text-sm text-muted-foreground space-y-1">
                  <div>从: {formatDateDisplay(date1)}</div>
                  <div>到: {formatDateDisplay(date2)}</div>
                </div>
              </>
            ) : (
              <>
                <div className="p-3 bg-background rounded-lg text-center">
                  <div className="text-sm text-muted-foreground">计算结果日期</div>
                  <div className="text-2xl font-bold text-primary mt-1">
                    {result.resultDate && formatDateDisplay(result.resultDate)}
                  </div>
                </div>
                <div className="text-sm text-muted-foreground text-center">
                  {formatDateDisplay(date1)} {parseInt(days) >= 0 ? "+" : ""} {days} 天
                </div>
              </>
            )}
          </div>
        )}

        {/* 常用天数快捷按钮 */}
        {mode === "date-from-days" && (
          <div className="space-y-2">
            <Label>常用天数</Label>
            <div className="flex flex-wrap gap-2">
              {[7, 14, 30, 60, 90, 180, 365, -7, -30, -365].map((d) => (
                <Button
                  key={d}
                  variant="outline"
                  size="sm"
                  onClick={() => setDays(d.toString())}
                >
                  {d > 0 ? `+${d}` : d} 天
                </Button>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
