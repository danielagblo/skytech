import type { Metadata } from "next";
import { FeedbackInbox } from "@/components/settings/feedbacks/FeedbackInbox";

export const metadata: Metadata = { title: "Feedbacks" };

export default function FeedbackSettingsPage() {
  return <FeedbackInbox />;
}
