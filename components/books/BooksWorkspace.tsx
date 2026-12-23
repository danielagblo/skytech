"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertCircle,
  Eye,
  Landmark,
  Pencil,
  Plus,
  Receipt,
  ShieldAlert,
  Trash2,
  Wallet,
} from "lucide-react";
import { BookEntryDialog, type BookDraft } from "@/components/books/BookEntryDialog";
import { BookEntryView } from "@/components/books/BookEntryView";
import { RevenueTargetBand } from "@/components/books/RevenueTargetBand";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button, buttonVariants } from "@/components/ui/button";
import { useAuthStore } from "@/store/authStore";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  useBooks,
  useDeleteBookEntry,
  usePostRecurringEntry,
} from "@/hooks/useBooks";
import { cn } from "@/lib/utils";
import {
  categoryLabel,
  paymentModeLabel,
  recurrenceLabel,
  type BookEntry,
} from "@/types/book.types";

type BooksView =
  | "dashboard"
  | "banking"
  | "sales"
  | "expenses"
  | "accounts"
  | "reports";

const views: Array<{ id: BooksView; label: string }> = [
  { id: "dashboard", label: "Dashboard" },
  { id: "banking", label: "Banking" },
  { id: "sales", label: "Sales" },
  { id: "expenses", label: "Expenses" },
  { id: "accounts", label: "Chart of accounts" },
  { id: "reports", label: "Reports" },
];

const controlClass =
  "h-10 rounded-lg border border-input bg-background px-3 text-sm";

const currentMonth = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
};

const todayInput = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const monthBounds = (month: string) => {
  const [year, monthNumber] = month.split("-").map(Number);
  const last = new Date(year, monthNumber, 0).getDate();
  const padded = String(monthNumber).padStart(2, "0");
  return {
    from: `${year}-${padded}-01`,
    to: `${year}-${padded}-${String(last).padStart(2, "0")}`,
  };
};

const yearBounds = (month: string) => {
  const year = month.slice(0, 4);
  return { from: `${year}-01-01`, to: `${year}-12-31` };
};

const monthTitle = (month: string) => {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Date(year, monthNumber - 1, 1).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
};

const prettyDate = (iso: string) => {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return iso;
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const money = (amount: number, currency = "GHS") =>
  `${currency} ${amount.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const accountName = (mode: string | null) =>
  paymentModeLabel(mode) || "Undeposited funds";

export const BooksWorkspace = () => {
  const pathname = usePathname();
  const root = pathname.startsWith("/crm") ? "/crm" : "";
  const hydrated = useAuthStore((state) => state.hydrated);
  const user = useAuthStore((state) => state.user);
  const allowed = user?.role === "ADMIN" || user?.booksAccess === true;
  const canEdit = user?.role === "ADMIN";
  const [view, setView] = useState<BooksView>("dashboard");
  const [month, setMonth] = useState(currentMonth);
  const [period, setPeriod] = useState<"month" | "year">("month");
  const [search, setSearch] = useState("");
  const [bankFilter, setBankFilter] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [viewing, setViewing] = useState<BookEntry | null>(null);
  const [editing, setEditing] = useState<BookEntry | null>(null);
  const [draft, setDraft] = useState<BookDraft | null>(null);
  const range = period === "year" ? yearBounds(month) : monthBounds(month);
  const books = useBooks(range, hydrated && allowed);
  const remove = useDeleteBookEntry();
  const post = usePostRecurringEntry();
  const data = books.data;
  const summary = data?.summary;
  const currency = summary?.currency || "GHS";

  const filtered = useMemo(() => {
    const entries = data?.entries ?? [];
    const query = search.trim().toLowerCase();
    return entries.filter((entry) => {
      if (view === "sales" && entry.entryType !== "REVENUE") return false;
      if (view === "expenses" && entry.entryType !== "EXPENSE") return false;
      if (view === "banking" && bankFilter) {
        const mode = entry.paymentMode || "UNASSIGNED";
        if (mode !== bankFilter) return false;
      }
      if (!query) return true;
      return [
        entry.description,
        entry.referenceNo,
        entry.dealTitle,
        entry.notes,
        categoryLabel(entry.category),
        paymentModeLabel(entry.paymentMode),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [bankFilter, data?.entries, search, view]);

  const openCreate = (next: BookDraft | null = null) => {
    setEditing(null);
    setDraft(next);
    setDialogOpen(true);
  };

  const openEdit = (entry: BookEntry) => {
    setDraft(null);
    setEditing(entry);
    setDialogOpen(true);
  };

  const onDelete = (entry: BookEntry) => {
    const message = entry.isTemplate
      ? "Remove this recurring schedule? Periods already posted stay in the books."
      : "Remove this transaction from the books?";
    if (!window.confirm(message)) return;
    remove.mutate(entry.id);
  };

  const postDate = todayInput().startsWith(month) ? todayInput() : range.from;
  const bankAccounts = data?.accounts.filter((item) => item.kind === "BANK") ?? [];
  const incomeAccounts = data?.accounts.filter((item) => item.kind === "INCOME") ?? [];
  const expenseAccounts = data?.accounts.filter((item) => item.kind === "EXPENSE") ?? [];
  const cashOnHand = bankAccounts.reduce((total, item) => total + item.balance, 0);
  const periodLabel = period === "year" ? month.slice(0, 4) : monthTitle(month);

  if (!hydrated) {
    return (
      <div className="space-y-4">
        <PageHeader title="Books" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (!allowed) {
    return (
      <div className="space-y-4">
        <PageHeader
          title="Books"
          description="Income, expenses, bank accounts, and reports."
        />
        <EmptyState
          icon={ShieldAlert}
          title="Books is not assigned to you"
          message="An administrator can assign or remove this page for your account."
          action={
            <Link href={`${root}/home`} className={buttonVariants()}>
              Return home
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Books"
        description="Record money received and money spent. Bank balances and reports come from those transactions."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                openCreate({ entryType: "REVENUE", category: "CLIENT_PAYMENT" })
              }
            >
              <Plus />
              Receive payment
            </Button>
            <Button
              type="button"
              onClick={() => openCreate({ entryType: "EXPENSE", category: "OTHER_EXPENSE" })}
            >
              <Plus />
              Record expense
            </Button>
          </div>
        }
      />

      <RevenueTargetBand year={Number(month.slice(0, 4))} canEdit={user?.role === "ADMIN"} />

      <div className="flex flex-col gap-3 border bg-card p-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1">
          {views.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              className={cn(
                "rounded-md px-3 py-2 text-sm",
                view === item.id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Period"
            className={controlClass}
            value={period}
            onChange={(event) => setPeriod(event.target.value as "month" | "year")}
          >
            <option value="month">This month</option>
            <option value="year">This year</option>
          </select>
          <input
            type="month"
            aria-label="Month"
            className={controlClass}
            value={month}
            onChange={(event) => {
              if (/^\d{4}-\d{2}$/.test(event.target.value)) {
                setMonth(event.target.value);
              }
            }}
          />
        </div>
      </div>

      {books.isLoading ? (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </div>
          <Skeleton className="h-96" />
        </div>
      ) : books.isError || !data || !summary ? (
        <EmptyState
          icon={AlertCircle}
          title="Books could not be loaded"
          message="Check your connection and refresh this page."
          action={
            <Button type="button" variant="outline" onClick={() => books.refetch()}>
              Try again
            </Button>
          }
        />
      ) : (
        <>
          {view === "dashboard" && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <Stat label="Income" value={money(summary.revenue, currency)} tone="good" />
                <Stat label="Expenses" value={money(summary.expenses, currency)} tone="bad" />
                <Stat
                  label="Net income"
                  value={money(summary.net, currency)}
                  tone={summary.net >= 0 ? "good" : "bad"}
                />
                <Stat label="Cash and bank" value={money(cashOnHand, currency)} />
              </div>
              <div className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.8fr)]">
                <section className="border bg-card">
                  <SectionHead title={`Profit and loss · ${periodLabel}`} />
                  <div className="grid gap-4 px-5 py-4 sm:grid-cols-2">
                    <AccountList title="Income" items={incomeAccounts} currency={currency} />
                    <AccountList title="Expenses" items={expenseAccounts} currency={currency} />
                  </div>
                  <div className="flex items-center justify-between border-t px-5 py-3 text-sm font-medium">
                    <span>Net income</span>
                    <span>{money(summary.net, currency)}</span>
                  </div>
                </section>
                <section className="border bg-card">
                  <SectionHead title="Bank accounts" />
                  <ul>
                    {bankAccounts.map((account) => (
                      <li
                        key={account.id}
                        className="flex items-center justify-between border-b px-5 py-3 text-sm last:border-0"
                      >
                        <span>{account.name}</span>
                        <span className="font-medium">{money(account.balance, currency)}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
              <Register
                title={`Recent transactions · ${periodLabel}`}
                entries={data.entries.slice(0, 8)}
                emptyTitle="No transactions yet"
                emptyMessage="Receive a payment or record an expense to start the books."
                currency={currency}
                canEdit={canEdit}
                root={root}
                onView={setViewing}
                onEdit={openEdit}
                onDelete={onDelete}
                onCreate={() => openCreate()}
              />
            </div>
          )}

          {view === "banking" && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                {bankAccounts.map((account) => (
                  <button
                    key={account.id}
                    type="button"
                    onClick={() =>
                      setBankFilter((current) => (current === account.id ? "" : account.id))
                    }
                    className={cn(
                      "border bg-card px-4 py-3 text-left",
                      bankFilter === account.id && "border-primary",
                    )}
                  >
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      {account.name}
                    </p>
                    <p className="mt-1 text-lg font-semibold">{money(account.balance, currency)}</p>
                  </button>
                ))}
              </div>
              <Register
                title={bankFilter ? `${accountName(bankFilter === "UNASSIGNED" ? null : bankFilter)} register` : "Bank register"}
                entries={filtered}
                emptyTitle="No bank transactions"
                emptyMessage="Payments and expenses appear here after you record them."
                currency={currency}
                canEdit={canEdit}
                root={root}
                search={search}
                onSearch={setSearch}
                onView={setViewing}
                onEdit={openEdit}
                onDelete={onDelete}
                onCreate={() => openCreate()}
              />
            </div>
          )}

          {(view === "sales" || view === "expenses") && (
            <Register
              title={view === "sales" ? `Sales · ${periodLabel}` : `Expenses · ${periodLabel}`}
              entries={filtered}
              emptyTitle={view === "sales" ? "No sales recorded" : "No expenses recorded"}
              emptyMessage={
                view === "sales"
                  ? "Receive a client payment to add income to the books."
                  : "Record a cost when money is spent."
              }
              currency={currency}
              canEdit={canEdit}
              root={root}
              search={search}
              onSearch={setSearch}
              onView={setViewing}
              onEdit={openEdit}
              onDelete={onDelete}
              onCreate={() =>
                openCreate(
                  view === "sales"
                    ? { entryType: "REVENUE", category: "CLIENT_PAYMENT" }
                    : { entryType: "EXPENSE", category: "OTHER_EXPENSE" },
                )
              }
            />
          )}

          {view === "expenses" && (
            <section className="border bg-card">
              <div className="flex h-9 items-center justify-between bg-muted px-4">
                <h2 className="text-sm font-medium">Recurring expenses</h2>
                <button
                  type="button"
                  className="text-xs font-medium text-primary"
                  onClick={() =>
                    openCreate({
                      entryType: "EXPENSE",
                      category: "SALARY",
                      isRecurring: true,
                      recurrence: "MONTHLY",
                    })
                  }
                >
                  Add schedule
                </button>
              </div>
              {data.templates.length === 0 ? (
                <p className="px-4 py-5 text-sm text-muted-foreground">
                  Keep salaries, rent, and hosting here. Post each one when the money moves.
                </p>
              ) : (
                <ul>
                  {data.templates.map((entry) => {
                    const postedThisMonth = Boolean(entry.postedInRange);
                    const blockAnother = entry.recurrence !== "WEEKLY" && postedThisMonth;
                    return (
                      <li key={entry.id} className="border-b px-4 py-3 last:border-0">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-medium">{entry.description}</p>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {categoryLabel(entry.category)} · {recurrenceLabel(entry.recurrence)} ·{" "}
                              {money(entry.amount, entry.currency)}
                            </p>
                          </div>
                          <span
                            className={cn(
                              "shrink-0 text-[11px] font-medium",
                              postedThisMonth ? "text-emerald-700" : "text-amber-700",
                            )}
                          >
                            {postedThisMonth ? "Posted" : "Not posted"}
                          </span>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-2">
                          <Button type="button" size="sm" variant="outline" onClick={() => setViewing(entry)}>
                            View
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={blockAnother || post.isPending}
                            onClick={() => post.mutate({ id: entry.id, entryDate: postDate })}
                          >
                            {entry.recurrence === "WEEKLY" ? "Add this week" : "Add to this month"}
                          </Button>
                          {canEdit && (
                            <>
                              <Button type="button" size="sm" variant="ghost" onClick={() => openEdit(entry)}>
                                Edit
                              </Button>
                              <Button type="button" size="sm" variant="ghost" onClick={() => onDelete(entry)}>
                                Remove
                              </Button>
                            </>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          )}

          {view === "accounts" && (
            <section className="border bg-card">
              <SectionHead title="Chart of accounts" />
              <AccountTable title="Bank" items={bankAccounts} currency={currency} />
              <AccountTable title="Income" items={incomeAccounts} currency={currency} />
              <AccountTable title="Expenses" items={expenseAccounts} currency={currency} />
            </section>
          )}

          {view === "reports" && (
            <div className="grid gap-4 xl:grid-cols-2">
              <section className="border bg-card">
                <SectionHead title={`Profit and loss · ${periodLabel}`} />
                <ReportBlock title="Income" items={incomeAccounts} total={summary.revenue} currency={currency} />
                <ReportBlock title="Expenses" items={expenseAccounts} total={summary.expenses} currency={currency} />
                <div className="flex items-center justify-between border-t px-5 py-3 text-sm font-semibold">
                  <span>Net income</span>
                  <span>{money(summary.net, currency)}</span>
                </div>
              </section>
              <section className="border bg-card">
                <SectionHead title="Balance sheet" />
                <div className="px-5 py-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Assets</p>
                  <ul className="mt-2 space-y-1">
                    {bankAccounts.map((account) => (
                      <li key={account.id} className="flex items-center justify-between text-sm">
                        <span>{account.name}</span>
                        <span className="font-medium">{money(account.balance, currency)}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 flex items-center justify-between border-t pt-3 text-sm font-medium">
                    <span>Total assets</span>
                    <span>{money(cashOnHand, currency)}</span>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-sm font-medium">
                    <span>Equity from recorded income and expenses</span>
                    <span>{money(cashOnHand, currency)}</span>
                  </div>
                </div>
              </section>
            </div>
          )}
        </>
      )}

      <BookEntryView
        entry={viewing}
        open={Boolean(viewing)}
        onOpenChange={(open) => {
          if (!open) setViewing(null);
        }}
        dealHref={viewing?.dealId ? `${root}/pipeline/${viewing.dealId}` : null}
      />
      <BookEntryDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        entry={editing}
        draft={draft}
      />
    </div>
  );
};

const Stat = ({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "good" | "bad";
}) => (
  <section className="border bg-card px-4 py-3">
    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
    <p
      className={cn(
        "mt-1 text-xl font-semibold tracking-tight",
        tone === "good" && "text-emerald-700",
        tone === "bad" && "text-rose-700",
      )}
    >
      {value}
    </p>
  </section>
);

const SectionHead = ({ title }: { title: string }) => (
  <div className="flex h-9 items-center bg-muted px-5 text-sm font-medium">{title}</div>
);

const AccountList = ({
  title,
  items,
  currency,
}: {
  title: string;
  items: Array<{ id: string; name: string; balance: number }>;
  currency: string;
}) => (
  <div>
    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{title}</p>
    <ul className="mt-2 space-y-1">
      {items.map((item) => (
        <li key={item.id} className="flex items-center justify-between gap-3 text-sm">
          <span>{item.name}</span>
          <span className="font-medium">{money(item.balance, currency)}</span>
        </li>
      ))}
    </ul>
  </div>
);

const AccountTable = ({
  title,
  items,
  currency,
}: {
  title: string;
  items: Array<{ id: string; name: string; balance: number }>;
  currency: string;
}) => (
  <div className="border-t">
    <p className="px-5 py-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">{title}</p>
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Account</TableHead>
          <TableHead className="text-right">Balance</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item) => (
          <TableRow key={item.id}>
            <TableCell>{item.name}</TableCell>
            <TableCell className="text-right font-medium">{money(item.balance, currency)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </div>
);

const ReportBlock = ({
  title,
  items,
  total,
  currency,
}: {
  title: string;
  items: Array<{ id: string; name: string; balance: number }>;
  total: number;
  currency: string;
}) => (
  <div className="px-5 py-4">
    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{title}</p>
    <ul className="mt-2 space-y-1">
      {items.map((item) => (
        <li key={item.id} className="flex items-center justify-between text-sm">
          <span>{item.name}</span>
          <span>{money(item.balance, currency)}</span>
        </li>
      ))}
    </ul>
    <div className="mt-2 flex items-center justify-between text-sm font-medium">
      <span>Total {title.toLowerCase()}</span>
      <span>{money(total, currency)}</span>
    </div>
  </div>
);

const Register = ({
  title,
  entries,
  emptyTitle,
  emptyMessage,
  currency,
  canEdit,
  root,
  search,
  onSearch,
  onView,
  onEdit,
  onDelete,
  onCreate,
}: {
  title: string;
  entries: BookEntry[];
  emptyTitle: string;
  emptyMessage: string;
  currency: string;
  canEdit: boolean;
  root: string;
  search?: string;
  onSearch?: (value: string) => void;
  onView: (entry: BookEntry) => void;
  onEdit: (entry: BookEntry) => void;
  onDelete: (entry: BookEntry) => void;
  onCreate: () => void;
}) => (
  <section className="min-w-0 border bg-card">
    <div className="flex flex-col gap-3 border-b px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h2 className="text-sm font-medium">{title}</h2>
        <p className="text-xs text-muted-foreground">{entries.length} transactions</p>
      </div>
      {onSearch && (
        <Input
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          placeholder="Search transactions"
          aria-label="Search transactions"
          className="sm:w-56"
        />
      )}
    </div>
    {entries.length === 0 ? (
      <div className="p-4">
        <EmptyState
          icon={title.startsWith("Sales") ? Receipt : title.startsWith("Bank") ? Landmark : Wallet}
          title={emptyTitle}
          message={emptyMessage}
          action={
            <Button type="button" onClick={onCreate}>
              <Plus />
              Add transaction
            </Button>
          }
        />
      </div>
    ) : (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Transaction</TableHead>
            <TableHead>Account</TableHead>
            <TableHead className="text-right">Amount</TableHead>
            <TableHead className="w-24">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {entries.map((entry) => (
            <TableRow key={entry.id}>
              <TableCell className="whitespace-nowrap text-muted-foreground">
                {prettyDate(entry.entryDate)}
              </TableCell>
              <TableCell>
                <p className="font-medium">{entry.description}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {[categoryLabel(entry.category), entry.referenceNo].filter(Boolean).join(" · ")}
                </p>
                {entry.dealId && (
                  <Link
                    href={`${root}/pipeline/${entry.dealId}`}
                    className="mt-1 inline-block text-xs text-primary underline-offset-2 hover:underline"
                  >
                    {entry.dealTitle || "Open deal"}
                  </Link>
                )}
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {accountName(entry.paymentMode)}
              </TableCell>
              <TableCell
                className={cn(
                  "whitespace-nowrap text-right font-medium",
                  entry.entryType === "REVENUE" ? "text-emerald-700" : "text-rose-700",
                )}
              >
                {entry.entryType === "EXPENSE" ? "−" : "+"}
                {money(entry.amount, entry.currency || currency)}
              </TableCell>
              <TableCell>
                <div className="flex justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`View ${entry.description}`}
                    onClick={() => onView(entry)}
                  >
                    <Eye />
                  </Button>
                  {canEdit && (
                    <>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Edit ${entry.description}`}
                        onClick={() => onEdit(entry)}
                      >
                        <Pencil />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove ${entry.description}`}
                        onClick={() => onDelete(entry)}
                      >
                        <Trash2 />
                      </Button>
                    </>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    )}
  </section>
);
