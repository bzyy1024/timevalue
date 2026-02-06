"use client"

import * as React from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ThemeToggle } from "@/components/theme-toggle"
import {
  TVMCalculator,
  CashFlowCalculator,
  InterestRateConverter,
  AmortizationCalculator,
  DateCalculator,
  BondCalculator,
} from "@/components/calculator"
import { 
  Calculator, 
  TrendingUp, 
  Wallet, 
  ArrowRightLeft, 
  CalendarDays, 
  Landmark,
  FileText,
  HelpCircle,
  X,
  Keyboard
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"

export default function Home() {
  const [showGuide, setShowGuide] = React.useState(false)

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center justify-between px-4 mx-auto max-w-6xl">
          <div className="flex items-center gap-2">
            <Calculator className="h-6 w-6 text-primary" />
            <h1 className="text-lg font-semibold">金融计算器</h1>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/calculator">
              <Button variant="outline" size="sm" className="gap-2">
                <Keyboard className="h-4 w-4" />
                专业计算器
              </Button>
            </Link>
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => setShowGuide(!showGuide)}
              title="使用指南"
            >
              <HelpCircle className="h-5 w-5" />
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 max-w-6xl">
        <div className="mb-6 text-center">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            专业金融计算工具
          </h2>
          <p className="mt-2 text-muted-foreground">
            TVM货币时间价值 · 现金流分析 · 贷款摊销 · 债券计算
          </p>
        </div>

        {/* 使用指南 */}
        {showGuide && (
          <Card className="mb-6 border-primary/20 bg-primary/5">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  使用指南
                </CardTitle>
                <Button variant="ghost" size="icon" onClick={() => setShowGuide(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="text-sm space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <div className="font-semibold flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-primary" />
                    TVM 计算器
                  </div>
                  <p className="text-muted-foreground text-xs">
                    计算货币时间价值的五个核心变量：N（期数）、I/Y（利率）、PV（现值）、PMT（付款）、FV（终值）。
                    选择要计算的目标，输入其他四个已知值即可。
                  </p>
                </div>
                <div className="space-y-1">
                  <div className="font-semibold flex items-center gap-2">
                    <Wallet className="h-4 w-4 text-primary" />
                    现金流分析
                  </div>
                  <p className="text-muted-foreground text-xs">
                    分析投资项目的现金流，计算NPV（净现值）、IRR（内部收益率）、MIRR（修正IRR）、
                    回收期等关键投资指标。
                  </p>
                </div>
                <div className="space-y-1">
                  <div className="font-semibold flex items-center gap-2">
                    <ArrowRightLeft className="h-4 w-4 text-primary" />
                    利率转换
                  </div>
                  <p className="text-muted-foreground text-xs">
                    在名义利率（NOM）和实际利率（EFF）之间转换。
                    了解不同复利频率对实际收益的影响。
                  </p>
                </div>
                <div className="space-y-1">
                  <div className="font-semibold flex items-center gap-2">
                    <FileText className="h-4 w-4 text-primary" />
                    贷款摊销
                  </div>
                  <p className="text-muted-foreground text-xs">
                    生成完整的贷款还款计划表，查看每期的本金、利息分配，
                    以及任意期间的还款汇总信息。
                  </p>
                </div>
                <div className="space-y-1">
                  <div className="font-semibold flex items-center gap-2">
                    <Landmark className="h-4 w-4 text-primary" />
                    债券计算
                  </div>
                  <p className="text-muted-foreground text-xs">
                    计算债券价格或到期收益率（YTM），了解债券的溢价/折价状态。
                  </p>
                </div>
                <div className="space-y-1">
                  <div className="font-semibold flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 text-primary" />
                    日期计算
                  </div>
                  <p className="text-muted-foreground text-xs">
                    计算两个日期之间的天数（支持实际天数和360天模式），
                    或从一个日期推算另一个日期。
                  </p>
                </div>
              </div>
              <div className="pt-2 border-t text-muted-foreground text-xs">
                <strong>现金流符号约定：</strong>资金流出（投资/支出）为负数，资金流入（收入/回报）为正数。
              </div>
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="tvm" className="w-full">
          <TabsList className="w-full h-auto flex-wrap justify-start gap-1 p-1 mb-2">
            <TabsTrigger
              value="tvm"
              className="flex items-center gap-1.5 px-3 py-2 text-sm"
            >
              <TrendingUp className="h-4 w-4" />
              <span className="hidden sm:inline">TVM</span>
              <span className="sm:hidden">TVM</span>
            </TabsTrigger>
            <TabsTrigger
              value="cashflow"
              className="flex items-center gap-1.5 px-3 py-2 text-sm"
            >
              <Wallet className="h-4 w-4" />
              <span className="hidden sm:inline">现金流</span>
              <span className="sm:hidden">CF</span>
            </TabsTrigger>
            <TabsTrigger
              value="amortization"
              className="flex items-center gap-1.5 px-3 py-2 text-sm"
            >
              <FileText className="h-4 w-4" />
              <span className="hidden sm:inline">摊销</span>
              <span className="sm:hidden">摊销</span>
            </TabsTrigger>
            <TabsTrigger
              value="interest"
              className="flex items-center gap-1.5 px-3 py-2 text-sm"
            >
              <ArrowRightLeft className="h-4 w-4" />
              <span className="hidden sm:inline">利率转换</span>
              <span className="sm:hidden">利率</span>
            </TabsTrigger>
            <TabsTrigger
              value="bond"
              className="flex items-center gap-1.5 px-3 py-2 text-sm"
            >
              <Landmark className="h-4 w-4" />
              <span className="hidden sm:inline">债券</span>
              <span className="sm:hidden">债券</span>
            </TabsTrigger>
            <TabsTrigger
              value="date"
              className="flex items-center gap-1.5 px-3 py-2 text-sm"
            >
              <CalendarDays className="h-4 w-4" />
              <span className="hidden sm:inline">日期</span>
              <span className="sm:hidden">日期</span>
            </TabsTrigger>
          </TabsList>

          <div className="mt-4">
            <TabsContent value="tvm" className="mt-0">
              <TVMCalculator />
            </TabsContent>
            <TabsContent value="cashflow" className="mt-0">
              <CashFlowCalculator />
            </TabsContent>
            <TabsContent value="amortization" className="mt-0">
              <AmortizationCalculator />
            </TabsContent>
            <TabsContent value="interest" className="mt-0">
              <InterestRateConverter />
            </TabsContent>
            <TabsContent value="bond" className="mt-0">
              <BondCalculator />
            </TabsContent>
            <TabsContent value="date" className="mt-0">
              <DateCalculator />
            </TabsContent>
          </div>
        </Tabs>

        {/* Footer */}
        <footer className="mt-12 py-6 border-t text-center text-sm text-muted-foreground">
          <p>金融计算器 © {new Date().getFullYear()}</p>
          <p className="mt-1">
            本工具仅供教育和参考使用，计算结果可能因实际情况有所不同
          </p>
        </footer>
      </main>
    </div>
  )
}
