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
import { UserAvatar } from "@/components/shared/UserAvatar";
import { EmptyState } from "@/components/shared/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { useAgentMonthlyTargets, useSaveAgentMonthlyTargets } from "@/hooks/useBooks";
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

const monthLabel = (year: number, month: number) =>
  new Date(year, month - 1, 1).toLocaleString(undefined, {
    month: "long",
    year: "numeric",
  });

export const AgentMonthlyTargets = ({
  year,
  month,
  canEdit,
  ownOnly,
}: {
  year: number;
  month: number;
  canEdit: boolean;
  ownOnly: boolean;
}) => {
  const targets = useAgentMonthlyTargets(year, month);
  const save = useSaveAgentMonthlyTargets();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const data = targets.data;
  const currency = data?.currency || "GHS";
  const agents = data?.agents ?? [];

  useEffect(() => {
    if (!open || !data) return;
    const next: Record<string, string> = {};
    for (let index = 0; index < data.agents.length; index += 1) {
      const agent = data.agents[index];
      next[agent.userId] = agent.target ? String(agent.target) : "";
    }
    setDraft(next);
  }, [data, open]);

  if (targets.isLoading) return <Skeleton className="h-48" />;

  return (
    <section className="overflow-hidden border bg-card">
      <div className="flex flex-col gap-2 border-b px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium">
            {ownOnly ? "Your monthly target" : "Agent monthly targets"}
          </p>
          <p className="text-xs text-muted-foreground">{monthLabel(year, month)}</p>
        </div>
        {canEdit ? (
          <Button type="button" variant="outline" onClick={() => setOpen(true)}>
            <Pencil />
            Edit monthly targets
          </Button>
        ) : null}
      </div>

      {agents.length === 0 ? (
        <EmptyState
          title={ownOnly ? "No monthly target yet" : "No agents yet"}
          message={
            ownOnly
              ? "Your monthly revenue target will appear here after an administrator sets it."
              : "Add an agent, then set that agent's monthly revenue target."
          }
        />
      ) : (
        <div className={cn("grid", agents.length > 1 ? "md:grid-cols-2" : "grid-cols-1")}>
          {agents.map((agent) => {
            const percent = progress(agent.collected, agent.target);
            return (
              <div key={agent.userId} className="border-b px-4 py-4 md:border-r">
                <div className="flex items-center gap-3">
                  <UserAvatar
                    id={agent.userId}
                    name={agent.name}
                    src={agent.profilePhotoUrl ?? undefined}
                    className="h-9 w-9"
                  />
                  <div>
                    <p className="font-medium">{agent.name}</p>
                    <p className="text-xs text-muted-foreground">{agent.role}</p>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Target</p>
                    <p className="text-sm font-semibold">{money(agent.target, currency)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Collected</p>
                    <p className="text-sm font-semibold">{money(agent.collected, currency)}</p>
                  </div>
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn(
                      "h-full rounded-full",
                      percent >= 100 ? "bg-emerald-600" : "bg-[#1C4B9A]",
                    )}
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {agent.target > 0 ? `${percent}% of monthly target` : "No target set"}
                </p>
              </div>
            );
          })}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit monthly targets</DialogTitle>
            <DialogDescription>
              Set each agent's revenue target for {monthLabel(year, month)}.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-3">
            {agents.map((agent) => (
              <div key={agent.userId} className="space-y-1.5">
                <Label htmlFor={`agent-target-${agent.userId}`}>{agent.name}</Label>
                <Input
                  id={`agent-target-${agent.userId}`}
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  value={draft[agent.userId] ?? ""}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      [agent.userId]: event.target.value,
                    }))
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
                const payload = [];
                for (let index = 0; index < agents.length; index += 1) {
                  const agent = agents[index];
                  const amount = Number(draft[agent.userId] || 0);
                  if (!Number.isFinite(amount) || amount < 0) return;
                  payload.push({ userId: agent.userId, amount });
                }
                save.mutate(
                  { year, month, targets: payload },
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
