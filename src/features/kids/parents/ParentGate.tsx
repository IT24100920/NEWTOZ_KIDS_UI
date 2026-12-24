"use client";

import * as React from "react";
import Image from "next/image";
import { House, Volume2 } from "lucide-react";
import { KidsIconButton, KidsLinkButton, useKidsAudio } from "@/shared/components/kids";

type Question = { a: number; b: number };

function makeQuestion(): Question {
  const pick = () => 3 + Math.floor(Math.random() * 7); // 3–9
  return { a: pick(), b: pick() };
}

const subscribeNothing = () => () => {};

/**
 * Parent gate (research report: settings, purchases and outside links sit
 * behind a parent gate). A friendly child-facing prompt first ("ask a
 * grown-up"), then a simple question that needs reading and times tables.
 * The question is created in the browser only, so it never mismatches the
 * server-rendered HTML.
 */
export function ParentGate({ onPass }: { onPass: () => void }) {
  const isClient = React.useSyncExternalStore(subscribeNothing, () => true, () => false);
  const [question, setQuestion] = React.useState<Question>(makeQuestion);
  const [answer, setAnswer] = React.useState("");
  const [wrong, setWrong] = React.useState(false);
  const { speak, playTapCue } = useKidsAudio();
  const inputId = React.useId();
  const errorId = React.useId();

  const childPrompt = "This part is for grown-ups. Please ask a grown-up to help.";

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (Number(answer.trim()) === question.a * question.b) {
      onPass();
      return;
    }
    setWrong(true);
    setAnswer("");
    setQuestion(makeQuestion());
  };

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-8 pt-2">
      {/* Child-facing part: picture, big short text, voice, and a big way home. */}
      <section aria-label="For children" className="flex flex-col items-center gap-5 text-center">
        <Image src="/images/tozy_peek_mascot.png" alt="" width={512} height={366} className="h-auto w-32 sm:w-40" />
        <div className="flex items-center gap-4">
          <p className="text-2xl font-extrabold leading-tight sm:text-3xl">Ask a grown-up!</p>
          <KidsIconButton
            label="Hear Tozy"
            variant="secondary"
            shape="circle"
            tapSound={false}
            voicePrompt=""
            onClick={() => {
              playTapCue();
              speak(childPrompt);
            }}
          >
            <Volume2 />
          </KidsIconButton>
        </div>
        <KidsLinkButton href="/" label="Back home" icon={<House />} variant="accent" />
      </section>

      {/* Adult part: plain, small, text-based. */}
      <section aria-labelledby="parent-gate-title" className="rounded-2xl border border-border bg-surface p-6 text-left">
        <h1 id="parent-gate-title" className="text-xl font-bold">
          For parents and carers
        </h1>
        <p className="mt-1 text-sm text-muted">Answer this question to open the Parents area.</p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          <label htmlFor={inputId} className="block text-base font-semibold">
            {isClient ? `What is ${question.a} × ${question.b}?` : "Loading question…"}
          </label>
          <div className="flex flex-wrap gap-3">
            <input
              id={inputId}
              name="answer"
              inputMode="numeric"
              autoComplete="off"
              pattern="[0-9]*"
              required
              disabled={!isClient}
              value={answer}
              aria-invalid={wrong || undefined}
              aria-describedby={wrong ? errorId : undefined}
              onChange={(event) => setAnswer(event.target.value)}
              className="h-11 w-32 rounded-lg border border-border-strong bg-surface px-3 text-base text-foreground focus-visible:border-secondary-hover focus-visible:outline-2 focus-visible:outline-secondary-hover"
            />
            <button
              type="submit"
              disabled={!isClient}
              className="h-11 cursor-pointer rounded-lg bg-primary px-5 text-sm font-bold text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              Continue
            </button>
          </div>
          {wrong && (
            <p id={errorId} role="alert" className="text-sm font-semibold text-danger">
              That answer was not right. Here is a new question.
            </p>
          )}
        </form>
      </section>
    </div>
  );
}
