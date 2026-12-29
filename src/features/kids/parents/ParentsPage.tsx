"use client";

import * as React from "react";
import { KidsPageShell } from "@/features/kids/shell/KidsPageShell";
import { ParentGate } from "./ParentGate";
import { ParentsArea } from "./ParentsArea";

/** Parents area behind the parent gate. The gate is asked again on every visit. */
export function ParentsPage() {
  const [unlocked, setUnlocked] = React.useState(false);

  return (
    <KidsPageShell showParentsButton={false}>
      {unlocked ? <ParentsArea /> : <ParentGate onPass={() => setUnlocked(true)} />}
    </KidsPageShell>
  );
}
