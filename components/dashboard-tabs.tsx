"use client"

import { useSearchParams, useRouter } from "next/navigation"
import { useCallback } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs"
import { ActiveStakes } from "./active-stakes"
import { PendingResolution } from "./pending-resolution"
import { CompletedPredictions } from "./completed-predictions"
import { TransactionHistory } from "./transaction-history"
import { resetAllData } from "@/lib/mock-data"
import { RotateCcw } from "lucide-react"
import { Button } from "./ui/button"

const VALID_TABS = ["active", "pending", "completed", "transactions"] as const
type TabValue = (typeof VALID_TABS)[number]

const TAB_ITEMS: ReadonlyArray<{ value: TabValue; label: string }> = [
  { value: "active", label: "Active Stakes" },
  { value: "pending", label: "Pending Resolution" },
  { value: "completed", label: "Completed" },
  { value: "transactions", label: "Transactions" },
]

const TAB_TRIGGER_CLASS =
  "shrink-0 whitespace-nowrap data-[state=active]:bg-primary data-[state=active]:text-background font-bold uppercase text-xs sm:text-sm tracking-wider px-3.5 sm:px-6 h-full"

function isValidTab(value: string | null): value is TabValue {
  return VALID_TABS.includes(value as TabValue)
}

export function DashboardTabs() {
  const searchParams = useSearchParams()
  const router = useRouter()

  // Read the active tab from ?tab=; fall back to "active" for unknown/missing values
  const rawTab = searchParams.get("tab")
  const activeTab: TabValue = isValidTab(rawTab) ? rawTab : "active"

  const handleTabChange = useCallback(
    (value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      params.set("tab", value)
      // Replace so the back button doesn't cycle through every tab click
      router.replace(`/dashboard?${params.toString()}`)
    },
    [router, searchParams],
  )

  const handleReset = () => {
    if (
      typeof window !== "undefined" &&
      window.confirm("Reset all demo data (polls, stakes, votes, and wallet) to initial state?")
    ) {
      resetAllData()
      window.location.reload()
    }
  }

  return (
    <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full min-w-0">
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 mb-8 min-w-0">
        <div className="w-full sm:w-auto max-w-full overflow-x-auto">
          <TabsList className="bg-surface border-2 border-border h-14 p-1 w-max">
            {TAB_ITEMS.map(({ value, label }) => (
              <TabsTrigger key={value} value={value} className={TAB_TRIGGER_CLASS}>
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleReset}
          className="shrink-0 self-start sm:self-auto border-primary/40 text-muted-foreground hover:text-foreground hover:border-primary gap-2"
        >
          <RotateCcw className="h-4 w-4" />
          Reset Demo Data
        </Button>
      </div>

      <TabsContent value="active">
        <ActiveStakes />
      </TabsContent>

      <TabsContent value="pending">
        <PendingResolution />
      </TabsContent>

      <TabsContent value="completed">
        <CompletedPredictions />
      </TabsContent>

      <TabsContent value="transactions">
        <TransactionHistory />
      </TabsContent>
    </Tabs>
  )
}