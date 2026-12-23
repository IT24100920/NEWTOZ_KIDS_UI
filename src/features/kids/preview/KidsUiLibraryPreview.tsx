"use client";

import * as React from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Eraser, House, Pause, Play, Undo2 } from "lucide-react";
import {
  KIDS_SECTION_ORDER,
  KIDS_SECTIONS,
  KIDS_TOUCH_TARGET_PX,
  KidsActivityCard,
  KidsAgeBandNav,
  KidsAudioProvider,
  KidsButton,
  KidsCardGrid,
  KidsIconButton,
  KidsReplayButton,
  KidsSoundToggle,
  type KidsAgeBand,
  type KidsPreviewState,
  type KidsSectionId,
} from "@/shared/components/kids";

/**
 * SAMPLE DATA ONLY. These are the age groups from the research report's
 * "How young children use screens" table. The report lists the exact
 * navigation age groups as an open question, and the 2–3 group is the
 * author's own estimate, so they must be replaced with the LT012-approved
 * bands before the component is used on a production page.
 */
const SAMPLE_AGE_BANDS: KidsAgeBand[] = [
  { id: "2-3", label: "2–3", caption: "years", spokenLabel: "Ages 2 to 3" },
  { id: "3-5", label: "3–5", caption: "years", spokenLabel: "Ages 3 to 5" },
  { id: "6-8", label: "6–8", caption: "years", spokenLabel: "Ages 6 to 8" },
];

const BUTTON_VARIANTS = ["primary", "secondary", "outline", "accent"] as const;

const STATES: Array<{ label: string; state?: KidsPreviewState; disabled?: boolean }> = [
  { label: "Default" },
  { label: "Hover", state: "hover" },
  { label: "Pressed", state: "pressed" },
  { label: "Keyboard focus", state: "focus" },
  { label: "Disabled", disabled: true },
];

const TOKEN_SWATCHES = [
  { name: "primary", className: "bg-primary" },
  { name: "secondary", className: "bg-secondary" },
  { name: "secondary-hover", className: "bg-secondary-hover" },
  { name: "accent", className: "bg-accent" },
  { name: "primary-soft", className: "bg-primary-soft" },
  { name: "surface", className: "bg-surface" },
  { name: "border-strong", className: "bg-border-strong" },
  { name: "success", className: "bg-success" },
];

function Section({
  id,
  title,
  intro,
  children,
}: {
  id: string;
  title: string;
  intro?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={`${id}-title`} id={id} className="scroll-mt-6 space-y-6">
      <div className="space-y-2">
        <h2 id={`${id}-title`} className="text-2xl font-extrabold text-foreground sm:text-3xl">
          {title}
        </h2>
        {intro && <p className="max-w-3xl text-base leading-relaxed text-muted">{intro}</p>}
      </div>
      {children}
    </section>
  );
}

function Specimen({ title, children, note }: { title: string; children: React.ReactNode; note?: string }) {
  return (
    <div className="min-w-0 rounded-3xl border border-border bg-surface p-4 sm:p-6">
      <h3 className="text-sm font-bold uppercase tracking-wide text-muted">{title}</h3>
      {note && <p className="mt-1 text-sm text-muted">{note}</p>}
      <div className="mt-4">{children}</div>
    </div>
  );
}

function StateLabel({ children }: { children: React.ReactNode }) {
  return <span className="text-xs font-bold uppercase tracking-wide text-muted">{children}</span>;
}

export function KidsUiLibraryPreview() {
  const [lastAction, setLastAction] = React.useState("Nothing yet. Tap a button or card.");
  const [selectedSection, setSelectedSection] = React.useState<KidsSectionId | null>("read");
  const [ageBand, setAgeBand] = React.useState<string | null>("3-5");
  const [isPlaying, setIsPlaying] = React.useState(false);

  return (
    <KidsAudioProvider>
      <div className="min-h-screen w-full overflow-x-clip bg-background text-foreground">
        <header className="border-b border-border bg-surface">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-6 sm:px-6 lg:px-8">
            <Image
              src="/images/tozy_peek_mascot.png"
              alt="Tozy, the Newtoz mascot"
              width={512}
              height={366}
              priority
              className="h-auto w-24 shrink-0 sm:w-28"
            />
            <div className="min-w-0 flex-1 basis-64">
              <p className="text-sm font-bold uppercase tracking-wide text-muted">
                LT008-D03 · Development preview
              </p>
              <h1 className="text-3xl font-extrabold leading-tight sm:text-4xl">
                NEWTOZ Kids UI Component Library
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <KidsReplayButton />
              <KidsSoundToggle />
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-6xl space-y-16 px-4 py-10 sm:px-6 lg:px-8">
          <div
            role="note"
            className="rounded-3xl border-2 border-accent bg-accent-soft p-4 text-base leading-relaxed text-foreground sm:p-6"
          >
            <p className="font-extrabold">Draft: pending LT012 design-system sign-off</p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Colours, radius and shadows come from the existing tokens in globals.css. No new brand colours were added.</li>
              <li>Per-section colours, the rounded Kids font and the final age groups are still open, so every section uses the shared tokens.</li>
              <li>Spoken prompts use the browser&apos;s speech voice until Tozy&apos;s recordings are ready. Sound only plays after a tap.</li>
            </ul>
          </div>

          <nav aria-label="Preview sections" className="flex flex-wrap gap-3">
            {[
              ["foundations", "Foundations"],
              ["buttons", "Buttons"],
              ["cards", "Cards"],
              ["age-bands", "Age bands"],
              ["responsive", "Responsive"],
            ].map(([id, label]) => (
              <a
                key={id}
                href={`#${id}`}
                className="inline-flex min-h-11 items-center rounded-full border border-border-strong bg-surface px-4 text-sm font-bold text-foreground hover:border-secondary-hover hover:bg-primary-soft"
              >
                {label}
              </a>
            ))}
          </nav>

          <p role="status" aria-live="polite" className="rounded-2xl bg-primary-soft px-4 py-3 text-base font-semibold">
            Last action: <span className="font-extrabold">{lastAction}</span>
          </p>

          {/* Foundations */}
          <Section
            id="foundations"
            title="Foundations"
            intro="The Kids components only use existing semantic tokens. Main controls are at least 76 px (about 2 cm) square, as the research report recommends."
          >
            <div className="grid gap-6 md:grid-cols-2">
              <Specimen title="Colour tokens in use">
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {TOKEN_SWATCHES.map((swatch) => (
                    <li key={swatch.name} className="min-w-0">
                      <span className={`block h-12 rounded-xl border border-border ${swatch.className}`} />
                      <span className="mt-1 block truncate text-xs font-bold text-muted">{swatch.name}</span>
                    </li>
                  ))}
                </ul>
              </Specimen>
              <Specimen title="Touch target and spacing">
                <div className="flex flex-wrap items-end gap-4">
                  <div
                    className="flex items-center justify-center rounded-2xl border-2 border-dashed border-secondary-hover bg-primary-soft text-sm font-extrabold"
                    style={{ width: KIDS_TOUCH_TARGET_PX, height: KIDS_TOUCH_TARGET_PX }}
                  >
                    76 px
                  </div>
                  <p className="min-w-0 flex-1 basis-48 text-sm leading-relaxed text-muted">
                    Minimum main-button size. At least 16 px between tap targets. Focus ring is 4 px. Selection always uses a tick
                    and a border as well as colour.
                  </p>
                </div>
              </Specimen>
            </div>
          </Section>

          {/* Buttons */}
          <Section
            id="buttons"
            title="Buttons"
            intro="Four variants that match the shared Button component, scaled up for children. Each label has a picture, and a tap gives a sound, a spoken prompt and a press-down movement."
          >
            <Specimen title="Variants (interactive)" note="With sound on, each button says its action out loud.">
              <div className="flex flex-wrap gap-4">
                <KidsButton icon={<Play />} voicePrompt="Let's play!" onClick={() => setLastAction("Primary: Play")}>
                  Play
                </KidsButton>
                <KidsButton
                  variant="secondary"
                  icon={<ArrowLeft />}
                  voicePrompt="Go back"
                  onClick={() => setLastAction("Secondary: Back")}
                >
                  Back
                </KidsButton>
                <KidsButton
                  variant="outline"
                  icon={<ArrowRight />}
                  iconPosition="end"
                  voicePrompt="Next"
                  onClick={() => setLastAction("Outline: Next")}
                >
                  Next
                </KidsButton>
                <KidsButton
                  variant="accent"
                  icon={<Play />}
                  voicePrompt="Let's go!"
                  onClick={() => setLastAction("Accent: Let's go")}
                >
                  Let&apos;s go!
                </KidsButton>
              </div>
            </Specimen>

            <Specimen
              title="States"
              note="Hover, pressed and focus are shown statically here. Try them for real with a mouse, a finger or the Tab key."
            >
              <div className="space-y-6">
                {BUTTON_VARIANTS.map((variant) => (
                  <div key={variant} className="space-y-3">
                    <p className="text-base font-extrabold capitalize">{variant}</p>
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] gap-x-4 gap-y-5">
                      {STATES.map(({ label, state, disabled }) => (
                        <div key={label} className="flex min-w-0 flex-col items-start gap-2">
                          <StateLabel>{label}</StateLabel>
                          <KidsButton
                            variant={variant}
                            icon={<Play />}
                            previewState={state}
                            disabled={disabled}
                            tabIndex={state ? -1 : undefined}
                            onClick={() => setLastAction(`${variant} (${label})`)}
                          >
                            Play
                          </KidsButton>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </Specimen>

            <div className="grid gap-6 lg:grid-cols-2">
              <Specimen title="Sizes and full width">
                <div className="flex flex-wrap items-center gap-4">
                  <KidsButton icon={<Play />} onClick={() => setLastAction("Default size")}>
                    Default
                  </KidsButton>
                  <KidsButton size="lg" icon={<Play />} onClick={() => setLastAction("Large size")}>
                    Large
                  </KidsButton>
                  <KidsButton
                    fullWidth
                    variant="accent"
                    icon={<Play />}
                    onClick={() => setLastAction("Full-width button")}
                  >
                    Full width
                  </KidsButton>
                  <KidsButton variant="outline" icon={<Play />} onClick={() => setLastAction("Long label")}>
                    A much longer translated label wraps safely
                  </KidsButton>
                </div>
              </Specimen>

              <Specimen title="Icon buttons" note="Icon-only buttons need a label: it is read by screen readers and spoken on tap.">
                <div className="flex flex-wrap gap-4">
                  <KidsIconButton label="Home" onClick={() => setLastAction("Icon: Home")}>
                    <House />
                  </KidsIconButton>
                  <KidsIconButton
                    label={isPlaying ? "Pause" : "Play"}
                    variant="accent"
                    shape="circle"
                    aria-pressed={isPlaying}
                    onClick={() => {
                      setIsPlaying((p) => !p);
                      setLastAction(isPlaying ? "Icon: Pause" : "Icon: Play");
                    }}
                  >
                    {isPlaying ? <Pause /> : <Play />}
                  </KidsIconButton>
                  <KidsIconButton label="Undo" variant="secondary" onClick={() => setLastAction("Icon: Undo")}>
                    <Undo2 />
                  </KidsIconButton>
                  <KidsIconButton label="Eraser" variant="outline" onClick={() => setLastAction("Icon: Eraser")}>
                    <Eraser />
                  </KidsIconButton>
                  <KidsIconButton label="Eraser (disabled)" variant="outline" disabled>
                    <Eraser />
                  </KidsIconButton>
                  <KidsIconButton label="Home (focus sample)" previewState="focus" tabIndex={-1}>
                    <House />
                  </KidsIconButton>
                </div>
              </Specimen>
            </div>
          </Section>

          {/* Cards */}
          <Section
            id="cards"
            title="Cards"
            intro="Big picture cards for Watch, Read, Play, Sing and Colour. The whole card is one tap target. Tap a card to select it."
          >
            <Specimen title="Section cards (interactive)">
              <KidsCardGrid label="Sections">
                {KIDS_SECTION_ORDER.map((id) => (
                  <KidsActivityCard
                    key={id}
                    section={id}
                    title={KIDS_SECTIONS[id].label}
                    selected={selectedSection === id}
                    onSelect={() => {
                      setSelectedSection(id);
                      setLastAction(`Card: ${KIDS_SECTIONS[id].label}`);
                    }}
                  />
                ))}
              </KidsCardGrid>
            </Specimen>

            <Specimen title="Card states" note="Hover, pressed and focus are shown statically.">
              <KidsCardGrid label="Card states" maxColumns={3}>
                <KidsActivityCard section="watch" title="Default" voicePrompt="" />
                <KidsActivityCard section="watch" title="Hover" previewState="hover" voicePrompt="" />
                <KidsActivityCard section="watch" title="Pressed" previewState="pressed" voicePrompt="" />
                <KidsActivityCard section="watch" title="Focus" previewState="focus" voicePrompt="" />
                <KidsActivityCard section="watch" title="Selected" selected voicePrompt="" />
                <KidsActivityCard section="watch" title="Disabled" disabled />
              </KidsCardGrid>
            </Specimen>

            <Specimen
              title="With picture and description"
              note="Sample content. Pictures sit above the title; the section icon stays visible, so the card is never identified by the picture alone."
            >
              <KidsCardGrid label="Sample content cards" maxColumns={3}>
                <KidsActivityCard
                  section="read"
                  title="Tozy's day"
                  description="Read along with Tozy"
                  imageSrc="/images/tozy_peek_mascot.png"
                  imageFit="contain"
                  onSelect={() => setLastAction("Card: Tozy's day")}
                />
                <KidsActivityCard
                  section="sing"
                  title="Sing along"
                  description="Songs with words on screen"
                  onSelect={() => setLastAction("Card: Sing along")}
                />
                <KidsActivityCard
                  section="colour"
                  title="Colour"
                  description="Tap a colour, then tap a shape"
                  onSelect={() => setLastAction("Card: Colour")}
                />
              </KidsCardGrid>
            </Specimen>
          </Section>

          {/* Age bands */}
          <Section
            id="age-bands"
            title="Age-band navigation"
            intro="The component does not define any age groups: they are passed in as data. Use the arrow keys to move between bands."
          >
            <div
              role="note"
              className="rounded-2xl border-2 border-warning bg-accent-soft p-4 text-base leading-relaxed text-foreground"
            >
              <span className="font-extrabold">Sample data, not approved for navigation.</span> These groups come from the research
              report&apos;s age table (2–3 is the author&apos;s estimate; 3 appears in two groups). The report lists &quot;What are the
              exact age groups for the navigation?&quot; as an open question.
            </div>

            <Specimen title="Interactive">
              <KidsAgeBandNav
                label="Choose your age"
                bands={SAMPLE_AGE_BANDS}
                value={ageBand}
                onChange={(id) => {
                  setAgeBand(id);
                  setLastAction(`Age band: ${id}`);
                }}
              />
            </Specimen>

            <div className="grid gap-6 lg:grid-cols-2">
              <Specimen title="Selected (2–3) and hover (3–5)">
                <KidsAgeBandNav
                  label="Age band states sample: selected and hover"
                  bands={SAMPLE_AGE_BANDS}
                  value="2-3"
                  previewState={{ id: "3-5", state: "hover" }}
                />
              </Specimen>
              <Specimen title="Default and keyboard focus (6–8)">
                <KidsAgeBandNav
                  label="Age band states sample: focus"
                  bands={SAMPLE_AGE_BANDS}
                  value={null}
                  previewState={{ id: "6-8", state: "focus" }}
                />
              </Specimen>
            </div>
          </Section>

          {/* Responsive */}
          <Section
            id="responsive"
            title="Responsive examples"
            intro="The card grid uses container queries, so the same component lays itself out for the space it is given. The frames below are capped at phone and tablet widths."
          >
            <div className="space-y-6">
              {[
                { name: "Phone (375 px)", max: "max-w-[375px]" },
                { name: "Tablet portrait (768 px)", max: "max-w-[768px]" },
              ].map((frame) => (
                <div key={frame.name} className={`mx-auto w-full ${frame.max}`}>
                  <p className="mb-2 text-sm font-bold text-muted">{frame.name}</p>
                  <div className="space-y-5 rounded-[2rem] border-4 border-border-strong bg-background p-4">
                    <div className="flex items-center justify-between gap-4">
                      <KidsIconButton label="Home" onClick={() => setLastAction(`${frame.name}: Home`)}>
                        <House />
                      </KidsIconButton>
                      <KidsSoundToggle />
                    </div>
                    <KidsAgeBandNav
                      label={`Choose your age (${frame.name})`}
                      bands={SAMPLE_AGE_BANDS}
                      value={ageBand}
                      onChange={setAgeBand}
                    />
                    <KidsCardGrid label={`Sections (${frame.name})`}>
                      {KIDS_SECTION_ORDER.map((id) => (
                        <KidsActivityCard
                          key={id}
                          section={id}
                          title={KIDS_SECTIONS[id].label}
                          selected={selectedSection === id}
                          onSelect={() => setSelectedSection(id)}
                        />
                      ))}
                    </KidsCardGrid>
                  </div>
                </div>
              ))}
            </div>
          </Section>
        </main>
      </div>
    </KidsAudioProvider>
  );
}
