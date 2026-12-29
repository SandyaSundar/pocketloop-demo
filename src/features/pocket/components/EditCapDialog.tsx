import { useEffect, useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatRupees } from "@/lib/format";

import { MAX_WEEKLY_CAP, clampCap } from "../budget";

interface EditCapDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cap: number;
  spent: number;
  onSave: (cap: number) => void;
}

export function EditCapDialog({ open, onOpenChange, cap, spent, onSave }: EditCapDialogProps) {
  const [value, setValue] = useState(String(cap));
  useEffect(() => {
    if (open) setValue(String(cap));
  }, [open, cap]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[340px] gap-3 rounded-xl border-pocket-border p-4 sm:rounded-xl">
        <form
          className="flex flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            onSave(clampCap(Number.parseInt(value, 10), spent, cap));
            onOpenChange(false);
          }}
        >
          <DialogHeader className="text-left">
            <DialogTitle className="font-display text-[15px] font-bold text-foreground">
              Edit Weekly Budget Cap
            </DialogTitle>
            <DialogDescription className="text-[11.5px] text-muted-foreground">
              Between {formatRupees(spent)} already spent and {formatRupees(MAX_WEEKLY_CAP)}.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="new-cap-input"
              className="text-[12px] font-semibold text-muted-foreground"
            >
              Weekly Cap (₹)
            </label>
            <input
              id="new-cap-input"
              type="number"
              inputMode="numeric"
              min={spent}
              max={MAX_WEEKLY_CAP}
              step={50}
              value={value}
              onChange={(event) => setValue(event.target.value)}
              className="w-full rounded-xl border border-border px-3 py-2 font-display text-[14px] font-bold text-foreground tabular-nums outline-hidden focus:border-primary focus:ring-3 focus:ring-primary/30"
            />
          </div>
          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="rounded-full px-3.5 py-1.5 text-[12px] font-semibold text-muted-foreground hover:bg-muted"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-primary px-4 py-1.5 text-[12px] font-semibold text-primary-foreground shadow-xs"
            >
              Save Cap
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
