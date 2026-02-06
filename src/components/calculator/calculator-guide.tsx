"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ChevronDown, ChevronRight, Calculator, BookOpen, Lightbulb } from "lucide-react"
import { cn } from "@/lib/utils"

interface CollapsibleSectionProps {
  title: string
  children: React.ReactNode
  defaultOpen?: boolean
  icon?: React.ReactNode
}

function CollapsibleSection({ title, children, defaultOpen = false, icon }: CollapsibleSectionProps) {
  const [isOpen, setIsOpen] = React.useState(defaultOpen)

  return (
    <div className="border rounded-lg overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center gap-2 p-3 bg-muted/50 hover:bg-muted transition-colors text-left font-medium text-sm"
      >
        {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        {icon}
        {title}
      </button>
      {isOpen && (
        <div className="p-3 text-sm space-y-2 bg-background">
          {children}
        </div>
      )}
    </div>
  )
}

function StepList({ steps }: { steps: string[] }) {
  return (
    <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
      {steps.map((step, index) => (
        <li key={index} className="leading-relaxed">{step}</li>
      ))}
    </ol>
  )
}

function KeyBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 font-mono text-xs mx-0.5">
      {children}
    </span>
  )
}

export function CalculatorGuide() {
  return (
    <div className="space-y-4">
      {/* 按钮说明 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Calculator className="h-4 w-4" />
            按钮说明
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {/* TVM 按钮 */}
          <CollapsibleSection title="TVM 货币时间价值键" defaultOpen={true}>
            <div className="space-y-2 text-muted-foreground">
              <div><KeyBadge>N</KeyBadge> - 期数（Number of periods）</div>
              <div><KeyBadge>I/Y</KeyBadge> - 年利率（Interest rate per Year）</div>
              <div><KeyBadge>PV</KeyBadge> - 现值（Present Value）</div>
              <div><KeyBadge>PMT</KeyBadge> - 每期付款（Payment）</div>
              <div><KeyBadge>FV</KeyBadge> - 终值（Future Value）</div>
              <div className="pt-2 border-t text-xs">
                <strong>使用方法：</strong>输入数值后按对应键存储；按<KeyBadge>CPT</KeyBadge>后按变量键计算该变量
              </div>
            </div>
          </CollapsibleSection>

          {/* 功能键 */}
          <CollapsibleSection title="功能键">
            <div className="space-y-2 text-muted-foreground">
              <div><KeyBadge>CPT</KeyBadge> - 计算（Compute），按下后再按TVM键计算该变量</div>
              <div><KeyBadge>2ND</KeyBadge> - 第二功能，按下后可使用按键上方的黄色功能</div>
              <div><KeyBadge>ENTER</KeyBadge> - 确认输入</div>
              <div><KeyBadge>CE/C</KeyBadge> - 清除当前输入（按一次清除输入，按两次清除显示）</div>
              <div><KeyBadge>↻</KeyBadge> - 重置计算器到初始状态</div>
              <div><KeyBadge>→</KeyBadge> - 退格删除最后一位数字</div>
            </div>
          </CollapsibleSection>

          {/* 第二功能键 */}
          <CollapsibleSection title="第二功能（2ND + 按键）">
            <div className="space-y-2 text-muted-foreground">
              <div><KeyBadge>2ND</KeyBadge> + <KeyBadge>IRR</KeyBadge> = <strong>BGN</strong> - 切换期初/期末付款模式</div>
              <div><KeyBadge>2ND</KeyBadge> + <KeyBadge>→</KeyBadge> = <strong>CLR TVM</strong> - 清除所有TVM变量</div>
              <div><KeyBadge>2ND</KeyBadge> + <KeyBadge>CF</KeyBadge> = <strong>P/Y</strong> - 设置每年付款次数</div>
              <div><KeyBadge>2ND</KeyBadge> + <KeyBadge>CPT</KeyBadge> = <strong>QUIT</strong> - 退出当前模式</div>
              <div><KeyBadge>2ND</KeyBadge> + <KeyBadge>3</KeyBadge> = <strong>RESET</strong> - 完全重置计算器</div>
              <div><KeyBadge>2ND</KeyBadge> + <KeyBadge>LN</KeyBadge> = <strong>eˣ</strong> - 计算e的x次幂</div>
            </div>
          </CollapsibleSection>

          {/* 数学运算 */}
          <CollapsibleSection title="数学运算键">
            <div className="space-y-2 text-muted-foreground">
              <div><KeyBadge>+</KeyBadge> <KeyBadge>−</KeyBadge> <KeyBadge>×</KeyBadge> <KeyBadge>÷</KeyBadge> - 四则运算</div>
              <div><KeyBadge>√x</KeyBadge> - 平方根</div>
              <div><KeyBadge>x²</KeyBadge> - 平方</div>
              <div><KeyBadge>1/x</KeyBadge> - 倒数</div>
              <div><KeyBadge>yˣ</KeyBadge> - y的x次幂（输入y，按yˣ，输入x，按=）</div>
              <div><KeyBadge>LN</KeyBadge> - 自然对数</div>
              <div><KeyBadge>%</KeyBadge> - 百分比（将数字除以100）</div>
              <div><KeyBadge>+/−</KeyBadge> - 正负号切换</div>
            </div>
          </CollapsibleSection>

          {/* 现金流键 */}
          <CollapsibleSection title="现金流分析键">
            <div className="space-y-2 text-muted-foreground">
              <div><KeyBadge>CF</KeyBadge> - 进入现金流模式</div>
              <div><KeyBadge>NPV</KeyBadge> - 计算净现值（需先输入I/Y）</div>
              <div><KeyBadge>IRR</KeyBadge> - 计算内部收益率</div>
              <div className="pt-2 border-t text-xs">
                在CF模式中，用↑↓键浏览现金流，ENTER确认输入
              </div>
            </div>
          </CollapsibleSection>
        </CardContent>
      </Card>

      {/* 实用案例 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            实用计算案例
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {/* 案例1：计算贷款月供 */}
          <CollapsibleSection 
            title="案例1：计算贷款月供" 
            icon={<Lightbulb className="h-4 w-4 text-yellow-500" />}
            defaultOpen={true}
          >
            <div className="space-y-3">
              <div className="p-2 bg-blue-50 dark:bg-blue-950/30 rounded text-xs">
                <strong>题目：</strong>贷款100万元，年利率4.9%，期限30年（按月还款），计算每月还款金额？
              </div>
              <StepList steps={[
                "按 2ND + → 清除TVM变量（CLR TVM）",
                "输入 360，按 N（30年×12月=360期）",
                "输入 4.9，按 I/Y（年利率4.9%）",
                "输入 1000000，然后按 +/− 变为负数，按 PV（贷款为现金流入，对银行为负）",
                "输入 0，按 FV（贷款结束时余额为0）",
                "按 CPT，然后按 PMT",
              ]} />
              <div className="p-2 bg-green-50 dark:bg-green-950/30 rounded text-xs">
                <strong>结果：</strong>PMT ≈ 5,307.27（每月还款约5,307.27元）
              </div>
            </div>
          </CollapsibleSection>

          {/* 案例2：计算投资终值 */}
          <CollapsibleSection 
            title="案例2：计算投资终值" 
            icon={<Lightbulb className="h-4 w-4 text-yellow-500" />}
          >
            <div className="space-y-3">
              <div className="p-2 bg-blue-50 dark:bg-blue-950/30 rounded text-xs">
                <strong>题目：</strong>每月定投1000元，年化收益率8%，20年后能积累多少钱？
              </div>
              <StepList steps={[
                "按 2ND + → 清除TVM变量",
                "输入 240，按 N（20年×12月=240期）",
                "输入 8，按 I/Y（年利率8%）",
                "输入 0，按 PV（初始投资为0）",
                "输入 1000，然后按 +/− 变为负数，按 PMT（每月投入为支出）",
                "按 CPT，然后按 FV",
              ]} />
              <div className="p-2 bg-green-50 dark:bg-green-950/30 rounded text-xs">
                <strong>结果：</strong>FV ≈ 589,020.41（20年后约有58.9万元）
              </div>
            </div>
          </CollapsibleSection>

          {/* 案例3：计算贷款利率 */}
          <CollapsibleSection 
            title="案例3：反推贷款实际利率" 
            icon={<Lightbulb className="h-4 w-4 text-yellow-500" />}
          >
            <div className="space-y-3">
              <div className="p-2 bg-blue-50 dark:bg-blue-950/30 rounded text-xs">
                <strong>题目：</strong>贷款50万，分36期还清，每月还款15,000元，实际年利率是多少？
              </div>
              <StepList steps={[
                "按 2ND + → 清除TVM变量",
                "输入 36，按 N（36期）",
                "输入 500000，然后按 +/− 变为负数，按 PV",
                "输入 15000，按 PMT",
                "输入 0，按 FV",
                "按 CPT，然后按 I/Y",
              ]} />
              <div className="p-2 bg-green-50 dark:bg-green-950/30 rounded text-xs">
                <strong>结果：</strong>I/Y ≈ 7.42%（实际年利率约7.42%）
              </div>
            </div>
          </CollapsibleSection>

          {/* 案例4：计算还款期限 */}
          <CollapsibleSection 
            title="案例4：计算提前还款期限" 
            icon={<Lightbulb className="h-4 w-4 text-yellow-500" />}
          >
            <div className="space-y-3">
              <div className="p-2 bg-blue-50 dark:bg-blue-950/30 rounded text-xs">
                <strong>题目：</strong>贷款80万，年利率5%，每月还款6000元，需要多少个月还清？
              </div>
              <StepList steps={[
                "按 2ND + → 清除TVM变量",
                "输入 5，按 I/Y（年利率5%）",
                "输入 800000，然后按 +/− 变为负数，按 PV",
                "输入 6000，按 PMT",
                "输入 0，按 FV",
                "按 CPT，然后按 N",
              ]} />
              <div className="p-2 bg-green-50 dark:bg-green-950/30 rounded text-xs">
                <strong>结果：</strong>N ≈ 180.31（约需180个月，即15年还清）
              </div>
            </div>
          </CollapsibleSection>

          {/* 案例5：计算现值 */}
          <CollapsibleSection 
            title="案例5：计算退休金现值" 
            icon={<Lightbulb className="h-4 w-4 text-yellow-500" />}
          >
            <div className="space-y-3">
              <div className="p-2 bg-blue-50 dark:bg-blue-950/30 rounded text-xs">
                <strong>题目：</strong>希望退休后每月领取5000元，领取20年，假设年化收益率6%，退休时需要多少本金？
              </div>
              <StepList steps={[
                "按 2ND + → 清除TVM变量",
                "输入 240，按 N（20年×12月=240期）",
                "输入 6，按 I/Y（年利率6%）",
                "输入 5000，按 PMT（每月领取为正，收入）",
                "输入 0，按 FV（领完后余额为0）",
                "按 CPT，然后按 PV",
              ]} />
              <div className="p-2 bg-green-50 dark:bg-green-950/30 rounded text-xs">
                <strong>结果：</strong>PV ≈ -697,903.86（需要约69.8万元本金，负号表示支出/投入）
              </div>
            </div>
          </CollapsibleSection>

          {/* 案例6：期初付款模式 */}
          <CollapsibleSection 
            title="案例6：期初付款（租赁）计算" 
            icon={<Lightbulb className="h-4 w-4 text-yellow-500" />}
          >
            <div className="space-y-3">
              <div className="p-2 bg-blue-50 dark:bg-blue-950/30 rounded text-xs">
                <strong>题目：</strong>租赁设备，每月初付租金2000元，租期3年，年利率10%，设备现值是多少？
              </div>
              <StepList steps={[
                "按 2ND + IRR 切换到 BGN 模式（显示屏显示BGN）",
                "按 2ND + → 清除TVM变量",
                "输入 36，按 N（3年×12月=36期）",
                "输入 10，按 I/Y（年利率10%）",
                "输入 2000，然后按 +/− 变为负数，按 PMT",
                "输入 0，按 FV",
                "按 CPT，然后按 PV",
              ]} />
              <div className="p-2 bg-green-50 dark:bg-green-950/30 rounded text-xs">
                <strong>结果：</strong>PV ≈ 62,171.55（设备现值约62,171.55元）
              </div>
              <div className="text-xs text-muted-foreground">
                注意：完成后按 2ND + IRR 切回 END 模式
              </div>
            </div>
          </CollapsibleSection>
        </CardContent>
      </Card>

      {/* 重要提示 */}
      <Card className="border-orange-200 dark:border-orange-800 bg-orange-50/50 dark:bg-orange-950/20">
        <CardContent className="pt-4">
          <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
            <span className="text-orange-500">⚠️</span>
            现金流符号约定
          </h4>
          <ul className="text-xs text-muted-foreground space-y-1">
            <li>• <strong>流出（支出）为负数</strong>：贷款本金（对借款人）、投资、付款</li>
            <li>• <strong>流入（收入）为正数</strong>：贷款本金（对银行）、收益、收款</li>
            <li>• <strong>P/Y 默认为12</strong>：即默认按月计算，I/Y 输入年利率会自动转换</li>
            <li>• <strong>END模式</strong>：期末付款（默认）；<strong>BGN模式</strong>：期初付款（租赁常用）</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
