"use client";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@/lib/zodResolver";
import { useQueryClient } from "@tanstack/react-query";
import type { Deal, DealLog } from "@/types/deal.types";
import type { User } from "@/types/user.types";
import type { ServiceType } from "@/types/api.types";
import { Calendar, Globe, Server, Settings2 } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useAddDealLog } from "@/hooks/useDeals";
import { useInvoices } from "@/hooks/useInvoices";
import { LogFeed } from "../LogFeed";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const icon = { DOMAIN: Globe, HOSTING: Server, MAINTENANCE: Settings2 };
const schema = z.object({
  invoice: z.string().optional(),
  receipt: z.string().min(1, "Enter a receipt number."),
  amount: z
    .union([z.number(), z.string()])
    .transform((val) => {
      if (typeof val === "number") return Math.max(0, val);
      const clean = String(val).replace(/[^0-9.-]/g, "").trim();
      const parsed = parseFloat(clean);
      return isNaN(parsed) ? 0 : Math.max(0, parsed);
    })
    .refine((v) => v > 0, "Enter a positive amount."),
  expiry: z.string().min(1, "Choose an expiry date."),
  service: z.enum(["DOMAIN", "HOSTING", "MAINTENANCE"]),
});

type Values = z.infer<typeof schema>;

export const ClientRetentionLog = ({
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
  const latestRetentionLog = (serviceType: ServiceType) =>
    logs
      .filter(
        (log) =>
          log.logType === "CLIENT_RETENTION" &&
          log.serviceType === serviceType,
      )
      .sort(
        (left, right) =>
          new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime(),
      )[0];
  const services = [
    {
      type: "DOMAIN" as const,
      expiry: latestRetentionLog("DOMAIN")?.expiryDate ?? deal.domainExpiry,
      cost: latestRetentionLog("DOMAIN")?.retentionAmount ?? deal.domainCost,
    },
    {
      type: "HOSTING" as const,
      expiry: latestRetentionLog("HOSTING")?.expiryDate ?? deal.hostingExpiry,
      cost: latestRetentionLog("HOSTING")?.retentionAmount ?? deal.hostingCost,
    },
    {
      type: "MAINTENANCE" as const,
      expiry:
        latestRetentionLog("MAINTENANCE")?.expiryDate ?? deal.maintenanceExpiry,
      cost:
        latestRetentionLog("MAINTENANCE")?.retentionAmount ??
        deal.maintenanceCost,
    },
  ];
  const {
    register,
    control,
    setValue,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    mode: "onBlur",
    defaultValues: { service: "DOMAIN" },
  });
  const values = useWatch({ control });
  const dealInvoices = useInvoices({ dealId: deal.id, size: 5 });
  const carriedInvoice =
    dealInvoices.data?.content?.find((item) => item.invoiceNumber)?.invoiceNumber ?? "";
  useEffect(() => {
    setValue("invoice", carriedInvoice);
  }, [carriedInvoice, setValue]);

  const submit = handleSubmit((data) =>
    mutation.mutate(
      {
        dealId: deal.id,
        data: {
          logType: "CLIENT_RETENTION",
          retentionInvoice: carriedInvoice || data.invoice,
          retentionReceipt: data.receipt,
          retentionAmount: data.amount,
          expiryDate: data.expiry,
          serviceType: data.service as ServiceType,
          body: `${data.service.toLowerCase()} service renewed.`,
        },
      },
      {
        onSuccess: () => {
          void Promise.all([
            queryClient.invalidateQueries({ queryKey: ["deals"] }),
            queryClient.invalidateQueries({ queryKey: ["pipeline"] }),
            queryClient.invalidateQueries({ queryKey: ["deal-logs", deal.id] }),
          ]);
          reset({ service: "DOMAIN", invoice: carriedInvoice });
        },
      },
    ),
  );

  return (
    <div className="space-y-5">
      <div className="grid gap-2">
        {services.map((service) => {
          const Icon = icon[service.type];
          return (
            <div
              key={service.type}
              className="flex items-center gap-3 rounded-xl border p-3"
            >
              <Icon className="h-5 w-5 text-green-600" />
              <div className="flex-1">
                <p className="text-sm font-semibold capitalize">
                  {service.type.toLowerCase()}
                </p>
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  {service.expiry
                    ? `Expires ${formatDate(service.expiry)}`
                    : "Expiry not set"}
                </p>
              </div>
              <strong className="text-sm">
                {formatCurrency(service.cost)}
              </strong>
            </div>
          );
        })}
      </div>
      <form
        onSubmit={submit}
        className="grid gap-4 rounded-2xl border border-primary/25 bg-primary/5 p-4 dark:bg-primary/10"
      >
        <div>
          <p className="text-sm font-semibold text-foreground">
            Set up or renew a service
          </p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            Choose the service, then enter its cost and expiry date. Saving
            updates the matching service card above and adds a retention log.
          </p>
        </div>
        <div>
          <Label>Service to configure</Label>
          <Select
            value={values.service}
            onValueChange={(value: ServiceType) => setValue("service", value)}
          >
            <SelectTrigger className="bg-background">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="DOMAIN">Domain</SelectItem>
              <SelectItem value="HOSTING">Hosting</SelectItem>
              <SelectItem value="MAINTENANCE">Maintenance</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Invoice number</Label>
            <Input
              readOnly
              disabled
              tabIndex={-1}
              aria-readonly="true"
              className="disabled:opacity-100"
              {...register("invoice")}
            />
          </div>
          <div>
            <Label>Receipt</Label>
            <Input {...register("receipt")} />
          </div>
          <div>
            <Label>Service cost (GH¢)</Label>
            <div className="relative mt-1">
              <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-xs font-semibold text-muted-foreground">
                GH¢
              </span>
              <Input
                type="text"
                inputMode="decimal"
                placeholder="0.00"
                className="pl-12"
                {...register("amount")}
              />
            </div>
          </div>
          <div>
            <Label>Expiry date</Label>
            <Input type="date" {...register("expiry")} />
          </div>
        </div>
        {Object.keys(errors).length > 0 && (
          <p className="text-xs text-danger">
            Complete all retention fields before saving.
          </p>
        )}
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Saving…" : "Save service details"}
        </Button>
      </form>
      <LogFeed dealId={deal.id} logs={logs} users={users} />
    </div>
  );
};
