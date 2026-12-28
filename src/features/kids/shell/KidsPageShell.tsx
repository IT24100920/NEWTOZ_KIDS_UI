"use client";

import * as React from "react";
import Link from "next/link";
import { House, Lock } from "lucide-react";
import { KidsLinkButton, KidsSoundToggle } from "@/shared/components/kids";

export interface KidsPageShellProps {
  children: React.ReactNode;
  /** True on the landing page: the Home button is marked as the current page. */
  isHome?: boolean;
  /** Hide the Parents button (e.g. inside the Parents area itself). */
  showParentsButton?: boolean;
}

/**
 * Same layout on every Kids page (research report, "Recommended design for
 * each page"): Home in the top left, a small Parents button in the top right,
 * content in the middle. Extra bottom padding keeps tap targets away from the
 * bottom edge, where children rest their wrists.
 */
export function KidsPageShell({ children, isHome = false, showParentsButton = true }: KidsPageShellProps) {
  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-clip bg-background text-foreground">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8 kids-short:py-2">
        <KidsLinkButton
          href="/"
          label="Home"
          iconOnly
          icon={<House />}
          aria-current={isHome ? "page" : undefined}
        />
        <div className="flex items-center gap-4">
          <KidsSoundToggle />
          {showParentsButton && (
            <Link
              href="/parents"
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-border-strong bg-surface px-4 text-sm font-bold text-muted transition-colors hover:border-secondary-hover hover:text-foreground"
            >
              <Lock aria-hidden="true" className="size-4" />
              Parents
            </Link>
          )}
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-2 sm:px-6 lg:px-8 kids-short:pb-10 kids-short:pt-0">{children}</main>
    </div>
  );
}
