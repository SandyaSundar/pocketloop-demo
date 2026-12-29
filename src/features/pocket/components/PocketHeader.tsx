import { ProfileButton } from "@/features/account/components/ProfileButton";
import { MaterialIcon } from "@/components/common/MaterialIcon";

interface PocketHeaderProps {
  accountLabel: string;
  onBack: () => void;
  onEditCap: () => void;
}

export function PocketHeader({ accountLabel, onBack, onEditCap }: PocketHeaderProps) {
  return (
    <header className="sticky top-0 z-30 w-full border-b border-border/60 bg-background">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6 lg:max-w-6xl lg:px-8">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted"
          >
            <MaterialIcon name="arrow_back" className="text-[20px]" />
          </button>

          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-primary to-star shadow-xs">
            <MaterialIcon
              name="account_balance_wallet"
              className="text-[18px] text-primary-foreground"
            />
          </div>

          <div className="min-w-0">
            <h1 className="font-display text-[15px] leading-tight font-bold text-foreground">
              Pocket Wallet
            </h1>
            <p className="flex items-center gap-0.5 text-[10px] leading-tight whitespace-nowrap text-muted-foreground">
              <MaterialIcon name="location_on" className="shrink-0 text-[11px]" />
              <span className="truncate">{accountLabel}</span>
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onEditCap}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border bg-background px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-foreground transition-colors hover:border-primary"
          >
            Edit Cap
            <MaterialIcon name="settings" className="text-[13px] text-muted-foreground" />
          </button>
          <ProfileButton />
        </div>
      </div>
    </header>
  );
}
