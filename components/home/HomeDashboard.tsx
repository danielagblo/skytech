"use client";

import { useState } from "react";
import { AgentMonthlyTargets } from "./AgentMonthlyTargets";
import { UpcomingActivity } from "./UpcomingActivity";
import { RevenueTargetBand } from "@/components/books/RevenueTargetBand";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuthStore } from "@/store/authStore";

const currentMonthValue = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
};

export const HomeDashboard = () => {
  const user = useAuthStore((state) => state.user);
  const [monthValue, setMonthValue] = useState(currentMonthValue);
  const year = Number(monthValue.slice(0, 4)) || new Date().getFullYear();
  const month = Number(monthValue.slice(5, 7)) || new Date().getMonth() + 1;
  const isAdmin = user?.role === "ADMIN";
  const ownOnly = user?.role === "AGENT";

  return (
    <div className="mx-auto w-full max-w-[90rem] space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold">Home</h1>
          <p className="text-sm text-muted-foreground">
            Overall revenue target and monthly agent targets.
          </p>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="home-target-month">Month</Label>
          <Input
            id="home-target-month"
            type="month"
            value={monthValue}
            onChange={(event) => setMonthValue(event.target.value)}
            className="w-44"
          />
        </div>
      </div>

      <RevenueTargetBand year={year} canEdit={isAdmin} />
      <AgentMonthlyTargets
        year={year}
        month={month}
        canEdit={isAdmin}
        ownOnly={ownOnly}
      />
      <UpcomingActivity />
    </div>
  );
};
