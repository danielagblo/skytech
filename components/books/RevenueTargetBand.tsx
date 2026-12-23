"use client";

import { useEffect, useState } from "react";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useBookTargets, useSaveBookTargets } from "@/hooks/useBooks";
import { cn } from "@/lib/utils";

const money = (amount: number, currency = "GHS") =>
  `${currency} ${amount.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const progress = (collected: number, target: number) => {
  if (!(target > 0)) return 0;
  return Math.min(100, Math.round((collected / target) * 100));
};

export const RevenueTargetBand = ({
  year,
  canEdit,
}: {
  year: number;
  canEdit: boolean;
}) => {
  const targets = useBookTargets(year);
  const save = useSaveBookTargets();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(["", "", "", ""]);
  const data = targets.data;
  const currency = data?.currency || "GHS";

  useEffect(() => {
    if (!open || !data) return;
    setDraft(data.quarters.map((item) => String(item.target || "")));
  }, [data, open]);

  return (
    <section className="overflow-hidden border bg-card">
      <div className="flex flex-col gap-2 border-b bg-[#000364] px-4 py-3 text-white sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#D6DCF2]">
            Revenue target · {year}
          </p>
          <p className="mt-1 text-sm">
            {data
              ? `${money(data.annualCollected, currency)} collected of ${money(data.annualTarget, currency)}`
              : "Loading quarterly targets"}
          </p>
        </div>
        {canEdit ? (
          <Button
            type="button"
            variant="outline"
            className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white"
            onClick={() => setOpen(true)}
          >
            <Pencil />
            Edit targets
          </Button>
        ) : null}
      </div>
      <div className="grid sm:grid-cols-2 xl:grid-cols-4">
        {(data?.quarters ?? []).map((item) => {
          const percent = progress(item.collected, item.target);
          return (
            <div key={item.quarter} className="border-b px-4 py-3 sm:border-r xl:border-b-0">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium">Q{item.quarter}</p>
                <p className="text-xs text-muted-foreground">{item.label}</p>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">Target</p>
              <p className="text-sm font-semibold">{money(item.target, currency)}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Collected {money(item.collected, currency)}
              </p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                <div
                  className={cn(
                    "h-full rounded-full",
                    percent >= 100 ? "bg-emerald-600" : "bg-[#1C4B9A]",
                  )}
                  style={{ width: `${percent}%` }}
                />
              </div>
              <p className="mt-1 text-[11px] text-muted-foreground">
                {item.target > 0 ? `${percent}% of target` : "No target set"}
              </p>
            </div>
          );
        })}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit {year} revenue targets</DialogTitle>
            <DialogDescription>
              Set the revenue target for each quarter. The yearly target is the sum of the four quarters.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            {["Q1 · Jan–Mar", "Q2 · Apr–Jun", "Q3 · Jul–Sep", "Q4 · Oct–Dec"].map((label, index) => (
              <div key={label} className="space-y-1.5">
                <Label htmlFor={`target-q${index + 1}`}>{label}</Label>
                <Input
                  id={`target-q${index + 1}`}
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  value={draft[index]}
                  onChange={(event) =>
                    setDraft((current) =>
                      current.map((value, itemIndex) =>
                        itemIndex === index ? event.target.value : value,
                      ),
                    )
                  }
                />
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              disabled={save.isPending}
              onClick={() => {
                const quarters = draft.map((value) => Number(value || 0)) as [
                  number,
                  number,
                  number,
                  number,
                ];
                if (quarters.some((amount) => !Number.isFinite(amount) || amount < 0)) return;
                save.mutate(
                  { year, quarters },
                  { onSuccess: () => setOpen(false) },
                );
              }}
            >
              Save targets
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
};
