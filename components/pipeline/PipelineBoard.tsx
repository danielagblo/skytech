"use client";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQueries } from "@tanstack/react-query";
import { DragDropContext, type DropResult } from "@hello-pangea/dnd";
import { AlertCircle, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import type { Deal } from "@/types/deal.types";
import type { DealStage } from "@/types/api.types";
import { dealsService } from "@/services/deals.service";
import { useDeal, usePipeline, useUpdateDealStage, useDeleteDeal } from "@/hooks/useDeals";
import { useLeads } from "@/hooks/useLeads";
import { useUsers } from "@/hooks/useUsers";
import { usePermission } from "@/hooks/usePermission";
import { PipelineColumn } from "./PipelineColumn";
import { DealDetail } from "./DealDetail";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/EmptyState";
import { toast } from "sonner";

const stages: DealStage[] = [
  "PROSPECTING",
  "NEGOTIATION",
  "SETTLEMENT",
  "PAYMENT",
  "CLIENT_RETENTION",
];
export const PipelineBoard = ({ actions }: { actions?: ReactNode }) => {
  const pipeline = usePipeline();
  const leads = useLeads({ page: 0, size: 100 });
  const users = useUsers({ page: 0, size: 100 });
  const [stageOverrides, setStageOverrides] = useState<
    Record<string, DealStage>
  >({});
  const [selected, setSelected] = useState<Deal | null>(null);
  const [search, setSearch] = useState("");
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const offerId = searchParams.get("offer");
  const requested = useDeal(offerId ?? "");
  const openedOffer = useRef<string | null>(null);
  const updateStage = useUpdateDealStage();
  const removeDeal = useDeleteDeal();
  const { can } = usePermission();
  const canRemove = can("delete:deals");
  const sourceDeals = useMemo(
    () => stages.flatMap((stage) => pipeline.data?.[stage] ?? []),
    [pipeline.data],
  );
  const items = useMemo(
    () =>
      sourceDeals.map((deal) =>
        stageOverrides[deal.id]
          ? { ...deal, stage: stageOverrides[deal.id] }
          : deal,
      ),
    [sourceDeals, stageOverrides],
  );
  const visibleItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return items;
    const leadList = leads.data?.content ?? [];
    const userList = users.data?.content ?? [];
    return items.filter((deal) => {
      const lead = leadList.find((item) => item.id === deal.leadId);
      const assigneeIds = deal.assigneeIds?.length
        ? deal.assigneeIds
        : deal.assignedToId
          ? [deal.assignedToId]
          : [];
      const assigneeNames = userList
        .filter((user) => assigneeIds.includes(user.id))
        .map((user) => `${user.firstName} ${user.lastName}`);
      return [
        deal.title,
        deal.notes,
        deal.stage.replace("_", " "),
        lead?.firstName,
        lead?.lastName,
        lead?.companyName,
        lead?.email,
        lead?.phone1,
        lead?.phone2,
        lead?.whatsapp,
        lead?.role,
        lead?.service,
        ...assigneeNames,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [items, leads.data?.content, search, users.data?.content]);
  useEffect(() => {
    if (!offerId) {
      openedOffer.current = null;
      return;
    }
    if (openedOffer.current === offerId) return;
    const deal =
      items.find((item) => item.id === offerId) ??
      (requested.data?.id === offerId ? requested.data : null);
    if (!deal) return;
    openedOffer.current = offerId;
    setSelected(deal);
  }, [offerId, items, requested.data]);
  const closeOffer = () => {
    setSelected(null);
    if (!offerId) return;
    openedOffer.current = null;
    router.replace(pathname);
  };
  const logQueries = useQueries({
    queries: items.map((deal) => ({
      queryKey: ["deal-logs", deal.id],
      queryFn: () => dealsService.getLogs(deal.id),
      select: (response: Awaited<ReturnType<typeof dealsService.getLogs>>) =>
        response?.data?.data?.content ?? [],
      staleTime: 60_000,
    })),
  });
  const logs = Object.fromEntries(
    items.map((deal, index) => [deal.id, logQueries[index]?.data ?? []]),
  );

  const commitStage = (id: string, stage: DealStage) => {
    const source = sourceDeals.find((deal) => deal.id === id);
    if (stage === "CLIENT_RETENTION" && !source?.paidInFull) {
      toast.error(
        "Settle the agreed contract amount in full before moving this deal to retention.",
      );
      return;
    }
    const previous = stageOverrides[id];
    setStageOverrides((current) => ({
      ...current,
      [id]: stage,
    }));
    setSelected((current) =>
      current && current.id === id ? { ...current, stage } : current,
    );
    updateStage.mutate(
      { id, stage },
      {
        onError: () => {
          const original =
            previous ?? sourceDeals.find((deal) => deal.id === id)?.stage;
          setStageOverrides((current) => {
            const next = { ...current };
            if (previous) next[id] = previous;
            else delete next[id];
            return next;
          });
          setSelected((current) =>
            current && current.id === id
              ? { ...current, stage: original ?? stage }
              : current,
          );
        },
      },
    );
  };
  const drop = (result: DropResult) => {
    if (!result.destination) return;
    const stage = result.destination.droppableId as DealStage;
    if (
      result.source.droppableId === stage &&
      result.source.index === result.destination.index
    )
      return;
    commitStage(result.draggableId, stage);
  };
  const boardReady = !(pipeline.isLoading || leads.isLoading || users.isLoading);
  const dealCount = !boardReady
    ? ""
    : search.trim()
      ? `${visibleItems.length} of ${items.length} deals`
      : `${items.length} deals`;
  const toolbar = (
    <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
      <div className="flex items-center justify-between gap-3 sm:justify-start">
        <h1 className="text-lg font-semibold tracking-tight">Pipeline</h1>
        <p className="text-xs text-muted-foreground sm:hidden">{dealCount}</p>
        <div className="sm:hidden">{actions}</div>
      </div>
      <div className="relative min-w-0 flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search deals, clients, company, or phone"
          aria-label="Search pipeline"
          className="h-9 rounded-lg border-border/80 bg-card pl-9 pr-9 shadow-sm"
        />
        {search ? (
          <button
            type="button"
            onClick={() => setSearch("")}
            className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
            aria-label="Clear pipeline search"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>
      <p className="hidden shrink-0 text-xs text-muted-foreground sm:block">
        {dealCount}
      </p>
      <div className="hidden sm:block">{actions}</div>
    </div>
  );
  if (pipeline.isLoading || leads.isLoading || users.isLoading)
    return (
      <div className="flex min-h-0 flex-1 flex-col gap-2">
        {toolbar}
        <div className="flex gap-4 overflow-hidden">
          {stages.map((stage) => (
            <Skeleton key={stage} className="h-[600px] min-w-[285px] flex-1" />
          ))}
        </div>
      </div>
    );
  if (pipeline.isError)
    return (
      <div className="flex min-h-0 flex-1 flex-col gap-2">
        {toolbar}
        <EmptyState
          icon={AlertCircle}
          title="Pipeline could not be loaded"
          message="Check your connection and refresh this page to try again."
        />
      </div>
    );
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      {toolbar}
      <DragDropContext onDragEnd={drop}>
        <div className="dot-grid scrollbar-thin flex min-h-[620px] flex-1 snap-x snap-mandatory gap-4 overflow-x-auto overflow-y-hidden rounded-lg border p-2 sm:p-3 lg:h-full lg:min-h-0 2xl:gap-5 2xl:p-4">
          {stages.map((stage) => {
            const columnDeals = visibleItems.filter((deal) => deal.stage === stage);
            const sortedDeals =
              stage === "PROSPECTING"
                ? columnDeals.slice().sort((a, b) => {
                    const la = (leads.data?.content ?? []).find(
                      (l) => l.id === a.leadId,
                    );
                    const lb = (leads.data?.content ?? []).find(
                      (l) => l.id === b.leadId,
                    );
                    const ta = la ? new Date(la.createdAt).getTime() : 0;
                    const tb = lb ? new Date(lb.createdAt).getTime() : 0;
                    return tb - ta;
                  })
                : columnDeals;
            return (
              <PipelineColumn
                key={stage}
                stage={stage}
                deals={sortedDeals}
                leads={leads.data?.content ?? []}
                users={users.data?.content ?? []}
                logs={logs}
                onOpen={setSelected}
                onRemove={
                  canRemove
                    ? (deal) =>
                        removeDeal.mutate(deal.id, {
                          onSuccess: () =>
                            setSelected((current) =>
                              current?.id === deal.id ? null : current,
                            ),
                        })
                    : undefined
                }
                removing={removeDeal.isPending}
              />
            );
          })}
        </div>
      </DragDropContext>
      <DealDetail
        deal={selected ? items.find((d) => d.id === selected.id) ?? selected : null}
        lead={(leads.data?.content ?? []).find(
          (lead) => lead.id === selected?.leadId,
        )}
        users={users.data?.content ?? []}
        open={Boolean(selected)}
        onOpenChange={(value) => !value && closeOffer()}
      />
    </div>
  );
};
