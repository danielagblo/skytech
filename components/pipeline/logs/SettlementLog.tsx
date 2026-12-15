"use client";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@/lib/zodResolver";
import { useQueryClient } from "@tanstack/react-query";
import type { Deal, DealLog } from "@/types/deal.types";
import type { User } from "@/types/user.types";
import { useAddDealLog } from "@/hooks/useDeals";
import { formatCurrency } from "@/lib/utils";
import { WEBSITE_OFFERS, websiteOfferById } from "@/lib/crm/website-offers";
import { DealInvoiceId } from "../DealInvoiceId";
import { LogFeed } from "../LogFeed";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const schema = z.object({
  conditions: z.string().min(5, "Add a short summary."),
  offerId: z.string().min(1, "Select an offer."),
  value: z.preprocess((val) => {
    if (val === null || val === undefined || val === "") return 0;
    if (typeof val === "number") return isNaN(val) ? 0 : Math.max(0, val);
    const clean = String(val).replace(/[^0-9.-]/g, "").trim();
    const parsed = parseFloat(clean);
    return isNaN(parsed) ? 0 : Math.max(0, parsed);
  }, z.number().min(0.01, "Enter a positive contract value.")),
});

type Values = z.infer<typeof schema>;

export const SettlementLog = ({
  deal,
  logs,
  users,
}: {
  deal: Deal;
  logs: DealLog[];
  users: User[];
}) => {
  const mutation = useAddDealLog();
  const queryClient = useQueryClient();
  const {
    register,
    reset,
    control,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    mode: "onBlur",
    defaultValues: { offerId: "", value: deal.contractValue || undefined },
  });
  const offerId = useWatch({ control, name: "offerId" });
  const agreedValue = useWatch({ control, name: "value" });
  const selectedOffer = websiteOfferById(offerId || "");
  const agreedAmount = (() => {
    if (typeof agreedValue === "number") return agreedValue;
    const parsed = parseFloat(String(agreedValue ?? "").replace(/[^0-9.-]/g, ""));
    return Number.isFinite(parsed) ? parsed : 0;
  })();
  const discount =
    selectedOffer && agreedAmount > 0 && agreedAmount + 0.009 < selectedOffer.total
      ? Math.round((selectedOffer.total - agreedAmount) * 100) / 100
      : 0;

  const submit = handleSubmit((data) =>
    mutation.mutate(
      {
        dealId: deal.id,
        data: {
          logType: "SETTLEMENT",
          specialConditions: data.conditions,
          settlementValue: Number(data.value),
          offerId: data.offerId,
          body: data.conditions,
        },
      },
      {
        onSuccess: () => {
          void Promise.all([
            queryClient.invalidateQueries({ queryKey: ["deals"] }),
            queryClient.invalidateQueries({ queryKey: ["pipeline"] }),
            queryClient.invalidateQueries({ queryKey: ["deal-logs", deal.id] }),
            queryClient.invalidateQueries({ queryKey: ["invoices"] }),
          ]);
          reset({ value: data.value, offerId: data.offerId, conditions: "" });
        },
      },
    ),
  );

  return (
    <div className="space-y-5">
      <form onSubmit={submit} className="space-y-3 border-b pb-4">
        <h4 className="font-semibold">Settlement details</h4>
        <DealInvoiceId dealId={deal.id} />
        <div>
          <Label>Special conditions</Label>
          <Textarea
            placeholder="Enter agreed conditions…"
            {...register("conditions")}
          />
          {errors.conditions && (
            <p className="text-xs text-danger">{errors.conditions.message}</p>
          )}
        </div>
        <div>
          <Label>Offer</Label>
          <Select
            value={offerId || undefined}
            onValueChange={(id) => setValue("offerId", id, { shouldValidate: true })}
          >
            <SelectTrigger className="mt-1">
              <SelectValue placeholder="Select an offer" />
            </SelectTrigger>
            <SelectContent>
              {WEBSITE_OFFERS.map((offer) => (
                <SelectItem key={offer.id} value={offer.id}>
                  {offer.name} · {offer.items.map((item) => item.description).join(", ")} ·{" "}
                  {formatCurrency(offer.total)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.offerId && (
            <p className="text-xs text-danger">{errors.offerId.message}</p>
          )}
          {selectedOffer ? (
            <p className="mt-1 text-xs text-muted-foreground">
              Offer total {formatCurrency(selectedOffer.total)}. Enter the agreed amount below.
            </p>
          ) : null}
        </div>
        <div>
          <Label>Agreed contract amount (GH¢)</Label>
          <div className="relative mt-1">
            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-xs font-semibold text-muted-foreground">
              GH¢
            </span>
            <Input
              type="text"
              inputMode="decimal"
              placeholder="0.00"
              className="pl-12"
              {...register("value")}
            />
          </div>
          {errors.value && (
            <p className="text-xs text-danger">{errors.value.message}</p>
          )}
          {discount > 0 ? (
            <p className="mt-1 text-xs text-muted-foreground">
              Discounted by {formatCurrency(discount)} on the invoice.
            </p>
          ) : null}
        </div>
        <Button type="submit" className="w-full" disabled={mutation.isPending}>
          {mutation.isPending ? "Saving…" : "Save log"}
        </Button>
      </form>
      <LogFeed dealId={deal.id} logs={logs} users={users} />
    </div>
  );
};
