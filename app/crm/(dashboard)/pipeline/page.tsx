import type { Metadata } from "next";
import { Suspense } from "react";
import { PipelineBoard } from "@/components/pipeline/PipelineBoard";
import { CreateDealButton } from "@/components/pipeline/CreateDealButton";
export const metadata: Metadata = { title: "Pipeline" };
export default function PipelinePage() {
  return (
    <div className="flex min-w-0 flex-col overflow-x-hidden lg:h-[calc(100dvh-8.625rem)] lg:overflow-hidden 2xl:h-[calc(100dvh-9.375rem)]">
      <Suspense fallback={null}>
        <PipelineBoard actions={<CreateDealButton />} />
      </Suspense>
    </div>
  );
}
