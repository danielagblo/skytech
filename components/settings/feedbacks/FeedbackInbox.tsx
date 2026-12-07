"use client";

import { useEffect, useMemo, useState } from "react";
import { MessageSquareText, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import api from "@/lib/axios";
import { usePermission } from "@/hooks/usePermission";

type FeedbackEntry = {
  id: string;
  siteName: string;
  pageUrl?: string | null;
  visitorName?: string | null;
  visitorEmail?: string | null;
  visitorPhone?: string | null;
  rating?: number | null;
  message: string;
  experience?: string | null;
  offerClear?: string | null;
  improvement?: string | null;
  createdAt?: string;
};

type SiteCount = { siteName: string; total: number };

const questions = [
  { key: "experience", label: "How's your experience on this site so far?" },
  { key: "offerClear", label: "Was it clear what we offer?" },
  { key: "improvement", label: "What can we do to improve the user experience?" },
] as const;

const FEEDBACK_API = "https://crm.skytechghana.com/api/v1/public/feedback";

const fields = `{
  "site": "Client website name",
  "page_url": "https://client.com/page",
  "email": "visitor@email.com",
  "experience": "How's your experience on this site so far?",
  "offer_clear": "Was it clear what we offer?",
  "improvement": "What can we do to improve the user experience?"
}`;

export function FeedbackInbox() {
  const { role } = usePermission();
  const [entries, setEntries] = useState<FeedbackEntry[]>([]);
  const [sites, setSites] = useState<SiteCount[]>([]);
  const [site, setSite] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async (nextSite = site) => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/feedback", {
        params: nextSite ? { site: nextSite } : undefined,
      });
      const data = response.data?.data || {};
      setEntries(data.entries || []);
      setSites(data.sites || []);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Could not load feedback.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const total = useMemo(
    () => sites.reduce((sum, item) => sum + item.total, 0),
    [sites],
  );

  const remove = async (id: string) => {
    await api.delete(`/feedback/${id}`);
    setEntries((current) => current.filter((entry) => entry.id !== id));
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Feedbacks"
        description="Visitor feedback sent from the popup on client websites."
      />

      <div className="surface space-y-3 p-5">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <MessageSquareText className="h-4 w-4 text-green-700" />
          API
        </div>
        <code className="block overflow-x-auto rounded-xl bg-neutral-950 px-3 py-2 text-xs text-white">
          POST {FEEDBACK_API}
        </code>
        <pre className="overflow-x-auto rounded-xl bg-neutral-100 px-3 py-2 text-xs text-neutral-800">{fields}</pre>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setSite("");
            void load("");
          }}
          className={`rounded-full px-3 py-1.5 text-sm ${site === "" ? "bg-[#161616] text-white" : "bg-white"}`}
        >
          All ({total})
        </button>
        {sites.map((item) => (
          <button
            key={item.siteName}
            type="button"
            onClick={() => {
              setSite(item.siteName);
              void load(item.siteName);
            }}
            className={`rounded-full px-3 py-1.5 text-sm ${site === item.siteName ? "bg-[#161616] text-white" : "bg-white"}`}
          >
            {item.siteName} ({item.total})
          </button>
        ))}
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      {loading ? <p className="text-sm text-muted-foreground">Loading feedback…</p> : null}
      {!loading && entries.length === 0 ? (
        <div className="surface p-6 text-sm text-muted-foreground">No feedback yet.</div>
      ) : null}

      <div className="space-y-3">
        {entries.map((entry) => (
          <article key={entry.id} className="surface p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold">{entry.siteName}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {entry.visitorEmail || "No email"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <time className="text-xs text-muted-foreground">
                  {entry.createdAt ? new Date(entry.createdAt).toLocaleString() : ""}
                </time>
                {role === "ADMIN" ? (
                  <Button type="button" variant="ghost" size="icon" onClick={() => void remove(entry.id)} aria-label="Remove feedback">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                ) : null}
              </div>
            </div>
            <div className="mt-4 space-y-3">
              {questions.map((question) => (
                <div key={question.key}>
                  <p className="text-xs font-medium text-muted-foreground">{question.label}</p>
                  <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed">
                    {entry[question.key] || "—"}
                  </p>
                </div>
              ))}
            </div>
            {entry.pageUrl ? (
              <a href={entry.pageUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs text-green-700">
                {entry.pageUrl}
              </a>
            ) : null}
          </article>
        ))}
      </div>
    </div>
  );
}
