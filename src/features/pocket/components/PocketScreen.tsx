import { useState, type ReactNode } from "react";

import { notifyComingSoon } from "@/lib/coming-soon";

import type { CoinTab } from "../budget";
import type { PocketWallet } from "../types";
import { CoinBalanceCard } from "./CoinBalanceCard";
import { CoinHistory } from "./CoinHistory";
import { EditCapDialog } from "./EditCapDialog";
import { FoodieStickers } from "./FoodieStickers";
import { GreetingBanner } from "./GreetingBanner";
import { PocketHeader } from "./PocketHeader";
import { SavingsSummary } from "./SavingsSummary";
import { WeeklyBudgetCard } from "./WeeklyBudgetCard";

interface PocketScreenProps {
  wallet: PocketWallet;
  tab: CoinTab;
  onTabChange: (tab: CoinTab) => void;
  onBack: () => void;
  /** Saves a new weekly cap. */
  onSaveCap: (cap: number) => void;
  /** Shown above the cards, e.g. a sign-in prompt. */
  notice?: ReactNode;
}

export function PocketScreen({
  wallet,
  tab,
  onTabChange,
  onBack,
  onSaveCap,
  notice,
}: PocketScreenProps) {
  const cap = wallet.budget.cap;
  const [editingCap, setEditingCap] = useState(false);
  const budget = wallet.budget;
  const column = "contents lg:flex lg:flex-col lg:gap-3.5";

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-linear-to-b from-background via-pocket/50 to-pocket text-foreground">
      <PocketHeader
        accountLabel={wallet.accountLabel}
        onBack={onBack}
        onEditCap={() => setEditingCap(true)}
      />

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-3.5 px-3.5 py-3.5 sm:px-6 lg:grid lg:max-w-6xl lg:grid-cols-2 lg:items-start lg:gap-6 lg:px-8">
        <div className={column}>
          {notice}
          <GreetingBanner firstName={wallet.firstName} monthSaved={wallet.monthSavings.total} />
          <WeeklyBudgetCard budget={budget} />
          <SavingsSummary week={wallet.weekSavings} month={wallet.monthSavings} />
        </div>
        <div className={column}>
          <CoinBalanceCard
            balance={wallet.coinBalance}
            perk={wallet.perk}
            onExplorePerks={() => notifyComingSoon("Dineout perks")}
          />
          <FoodieStickers stickers={wallet.stickers} />
          <CoinHistory entries={wallet.history} tab={tab} onTabChange={onTabChange} />
        </div>
      </main>

      <EditCapDialog
        open={editingCap}
        onOpenChange={setEditingCap}
        cap={cap}
        spent={wallet.budget.spent}
        onSave={onSaveCap}
      />
    </div>
  );
}
