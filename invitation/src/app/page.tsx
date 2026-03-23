"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

type EnvelopeStage = "idle" | "crack" | "flap" | "card" | "done";

function Countdown({ target }: { target: string }) {
  const [left, setLeft] = useState({ d: 0, h: 0, m: 0, s: 0 });

  useEffect(() => {
    if (!target) {
      setLeft({ d: 0, h: 0, m: 0, s: 0 });
      return;
    }

    const tick = () => {
      const distance = new Date(target).getTime() - Date.now();
      if (distance <= 0) {
        setLeft({ d: 0, h: 0, m: 0, s: 0 });
        return;
      }

      setLeft({
        d: Math.floor(distance / (1000 * 60 * 60 * 24)),
        h: Math.floor((distance / (1000 * 60 * 60)) % 24),
        m: Math.floor((distance / 1000 / 60) % 60),
        s: Math.floor((distance / 1000) % 60)
      });
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);

  const items = [
    { label: "Days", value: left.d },
    { label: "Hours", value: left.h },
    { label: "Minutes", value: left.m },
    { label: "Seconds", value: left.s }
  ];

  return (
    <div className="grid grid-cols-4 gap-2">
      {items.map((item) => (
        <div key={item.label} className="rounded-xl bg-white/70 px-2 py-3 text-center">
          <p className="text-lg font-bold">{String(item.value).padStart(2, "0")}</p>
          <p className="text-[10px] uppercase tracking-widest text-ink/60">{item.label}</p>
        </div>
      ))}
    </div>
  );
}

export default function HomePage() {
  const [stage, setStage] = useState<EnvelopeStage>("idle");

  const [sealDate, setSealDate] = useState("");
  const [backgroundImage, setBackgroundImage] = useState("");
  const [names, setNames] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventTime, setEventTime] = useState("");
  const [locationName, setLocationName] = useState("");
  const [googleMapsUrl, setGoogleMapsUrl] = useState("");

  const isOpened = stage === "done";

  const countdownTarget = useMemo(() => {
    if (!eventDate) return "";
    return eventTime ? `${eventDate}T${eventTime}` : `${eventDate}T00:00`;
  }, [eventDate, eventTime]);

  const runEnvelopeAnimation = async () => {
    if (stage !== "idle") return;

    setStage("crack");
    await new Promise((r) => setTimeout(r, 280));

    setStage("flap");
    await new Promise((r) => setTimeout(r, 620));

    setStage("card");
    await new Promise((r) => setTimeout(r, 700));

    setStage("done");
  };

  const onPickBackground = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const value = ev.target?.result;
      if (typeof value === "string") setBackgroundImage(value);
    };
    reader.readAsDataURL(file);
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#f9f3ea] to-[#e9ded2] p-4 pb-10">
      <AnimatePresence mode="wait">
        {!isOpened ? (
          <motion.section
            key="envelope"
            className="mx-auto flex min-h-[90vh] w-full max-w-md items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.button
              whileTap={{ scale: stage === "idle" ? 0.985 : 1 }}
              onClick={runEnvelopeAnimation}
              className="relative h-64 w-full rounded-xl border border-[#d8c9b2] bg-[#f5eada] shadow-soft"
            >
              {/* Card sliding from envelope */}
              <motion.div
                initial={{ y: 68, opacity: 0.45 }}
                animate={{
                  y: stage === "card" || stage === "done" ? -10 : 68,
                  opacity: stage === "card" || stage === "done" ? 1 : 0.45
                }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="absolute left-1/2 top-[34%] h-40 w-[86%] -translate-x-1/2 rounded-xl border border-white/70 bg-white/85 p-4 shadow-soft"
              >
                <p className="text-center text-[10px] uppercase tracking-[0.2em] text-ink/55">Invitation</p>
                <p className="mt-3 text-center text-xl font-semibold text-ink">
                  {names || "Enter the Names"}
                </p>
              </motion.div>

              {/* Flap */}
              <motion.div
                initial={{ rotateX: 0 }}
                animate={{ rotateX: stage === "flap" || stage === "card" ? -168 : 0 }}
                transition={{ duration: 0.62, ease: [0.25, 1, 0.5, 1] }}
                className="absolute left-0 top-0 z-20 h-1/2 w-full origin-top rounded-t-xl bg-[#f0e2cc]"
                style={{ clipPath: "polygon(0 100%, 50% 0, 100% 100%)" }}
              />

              {/* Seal */}
              <div className="absolute inset-0 flex items-center justify-center">
                <motion.div
                  animate={{
                    opacity: stage === "crack" || stage === "flap" || stage === "card" ? 0.22 : 1,
                    scale: stage === "crack" ? 0.86 : 1,
                    rotate: stage === "crack" ? 10 : 0
                  }}
                  transition={{ duration: 0.28, ease: "easeInOut" }}
                  className="relative rounded-full bg-[#bfa14a] px-4 py-4 shadow"
                  onClick={(e) => e.stopPropagation()}
                >
                  <input
                    type="date"
                    value={sealDate}
                    onChange={(e) => setSealDate(e.target.value)}
                    className="w-28 bg-transparent text-center text-xs font-semibold text-white outline-none"
                    aria-label="Seal date"
                  />
                  {!sealDate && <p className="text-center text-xs text-white">Enter Date</p>}

                  <motion.span
                    aria-hidden
                    animate={{
                      opacity: stage === "crack" ? 0.75 : 0,
                      scale: stage === "crack" ? 1 : 0.85,
                      rotate: stage === "crack" ? 22 : 0
                    }}
                    transition={{ duration: 0.25 }}
                    className="pointer-events-none absolute left-1/2 top-1/2 h-[2px] w-8 -translate-x-1/2 -translate-y-1/2 rounded bg-white/90"
                  />
                </motion.div>
              </div>

              <p className="absolute bottom-6 left-0 right-0 text-center text-[11px] uppercase tracking-[0.2em] text-ink/60">
                Tap Envelope to Open
              </p>
            </motion.button>
          </motion.section>
        ) : (
          <motion.section
            key="builder"
            className="mx-auto flex w-full max-w-md flex-col gap-4"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {/* Preview card */}
            <div
              className="panel relative overflow-hidden p-5"
              style={{
                backgroundImage: backgroundImage ? `url(${backgroundImage})` : undefined,
                backgroundSize: "cover",
                backgroundPosition: "center"
              }}
            >
              {backgroundImage && <div className="absolute inset-0 bg-black/35" />}
              <div className="relative z-10">
                <p className="text-center text-xs uppercase tracking-[0.25em] text-ink/70">Digital Invitation</p>
                <h1 className="mt-2 text-center text-4xl font-semibold text-white drop-shadow">
                  {names || "Enter the Names"}
                </h1>
                <p className="mt-3 text-center text-sm text-white/95">
                  A premium invitation experience.
                </p>
              </div>
            </div>

            {/* Builder inputs */}
            <section className="panel p-5">
              <label className="label">Background Image</label>
              <input type="file" accept="image/*" onChange={onPickBackground} className="input" />
            </section>

            <section className="panel p-5">
              <label className="label">Names</label>
              <input
                className="input"
                placeholder="Enter the Names"
                value={names}
                onChange={(e) => setNames(e.target.value)}
              />
            </section>

            <section className="panel p-5">
              <label className="label">Event Details</label>
              <div className="space-y-3">
                <input
                  type="date"
                  className="input"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                />
                <input
                  type="time"
                  className="input"
                  value={eventTime}
                  onChange={(e) => setEventTime(e.target.value)}
                />
                <input
                  className="input"
                  placeholder="Enter the Location Name"
                  value={locationName}
                  onChange={(e) => setLocationName(e.target.value)}
                />
              </div>
            </section>

            <section className="panel p-5">
              <label className="label">Live Countdown</label>
              <Countdown target={countdownTarget} />
            </section>

            <section className="panel p-5">
              <label className="label">Google Maps Link</label>
              <input
                className="input"
                placeholder="https://maps.google.com/..."
                value={googleMapsUrl}
                onChange={(e) => setGoogleMapsUrl(e.target.value)}
              />
              {googleMapsUrl && (
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 block rounded-xl bg-ink px-4 py-3 text-center text-sm text-white"
                >
                  Open Location
                </a>
              )}
            </section>

            <section className="panel p-5">
              <button
                type="button"
                className="w-full rounded-xl bg-[#7a4f44] px-4 py-3 text-sm font-medium text-white"
              >
                Generate Invitation Text with AI
              </button>
            </section>
          </motion.section>
        )}
      </AnimatePresence>
    </main>
  );
}