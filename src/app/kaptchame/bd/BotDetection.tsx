/**
 * NextJS Fast Refresh
 *
 * Directive telling NextJS to remount on every edit
 * Do this to restart the motion animation from the beginning (and reset react state)
 */

/**
 * Start
 */

// @refresh reset

/**
 * End
 */

"use client";
import "client-only";

// react
import { useEffect, useState, useRef } from "react";
import ThemedBGContainer from "@/components/ThemedBGContainer";
import KaptchaMeForm from "@/app/kaptchame/bd/KaptchaMeForm";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import type { MotionValue } from "framer-motion";

import type { Challenges, Renderings } from "@/actions/customFunction";

export interface BotDetectionProps {
  imgs: string[];
  dur: string | number;
  numChoices: number;
  challenges?: Challenges;
}

export interface MotionValuesObj {
  [key: string]: MotionValue;
}

export interface IContainerSize {
  width: number;
  height: number;
}

const IMAGE_TIMEOUT_MS = 15_000;
const TIMINGS_KEY = "kaptcha:image-load-timings";

type LoadOutcome = "ready" | "error" | "timeout";

export default function BotDetection({
  imgSize,
  themeSrc,
  vertical,
}: {
  imgSize: number;
  themeSrc: string;
  vertical: boolean;
}) {
  const [renderings, setRenderings] = useState<Renderings>();
  const [missing, setMissing] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    try {
      const stored = JSON.parse(
        sessionStorage.getItem("renderings") ?? "null",
      ) as Renderings | null;
      if (
        stored &&
        Object.values(stored).length &&
        Object.values(stored).every((option) => option?.img)
      ) {
        setRenderings(stored);
        return;
      }
    } catch {
      // An unreadable session needs a new challenge.
    }
    setMissing(true);
  }, []);

  if (missing) return <Button href="/">Start a new challenge</Button>;
  if (!renderings)
    return <Typography role="status">Preparing challenge…</Typography>;

  return (
    <ImageLoadAttempt
      key={attempt}
      imgSize={imgSize}
      themeSrc={themeSrc}
      vertical={vertical}
      renderings={renderings}
      retry={() => setAttempt((previous) => previous + 1)}
    />
  );
}

function ImageLoadAttempt({
  imgSize,
  themeSrc,
  vertical,
  renderings,
  retry,
}: {
  imgSize: number;
  themeSrc: string;
  vertical: boolean;
  renderings: Renderings;
  retry: () => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [containerSize, setContainerSize] = useState<IContainerSize>({
    width: 1920,
    height: 1080,
  });
  const [startedAt] = useState(() => performance.now());
  const [outcome, setOutcome] = useState<LoadOutcome>();
  const finished = useRef(false);
  const loaded = useRef(new Map<string, number>());
  const imageCount = Object.keys(renderings).length + 1;

  const finish = (status: LoadOutcome) => {
    if (finished.current) return;
    finished.current = true;
    setOutcome(status);

    const durations = [...loaded.current.values()];
    const entry = {
      timestamp: new Date().toISOString(),
      status,
      totalMs: Math.round(performance.now() - startedAt),
      imageCount,
      loadedCount: durations.length,
      averageImageMs: durations.length
        ? Math.round(
            durations.reduce((sum, ms) => sum + ms, 0) / durations.length,
          )
        : null,
      minImageMs: durations.length ? Math.min(...durations) : null,
      maxImageMs: durations.length ? Math.max(...durations) : null,
    };

    try {
      const previous = JSON.parse(localStorage.getItem(TIMINGS_KEY) ?? "[]");
      const history = Array.isArray(previous) ? previous : [];
      localStorage.setItem(
        TIMINGS_KEY,
        JSON.stringify([...history, entry].slice(-50)),
      );
    } catch {
      // Timing storage can be unavailable in restricted browser contexts.
    }
  };

  const onLoad = (image: string) => {
    if (finished.current || loaded.current.has(image)) return;
    loaded.current.set(image, Math.round(performance.now() - startedAt));
    if (loaded.current.size === imageCount) finish("ready");
  };

  useEffect(() => {
    if (outcome) return;
    const timer = window.setTimeout(() => finish("timeout"), IMAGE_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [startedAt, imageCount, outcome]);

  useEffect(() => {
    if (!containerRef.current) return;

    const observer = new ResizeObserver(([entry]) => {
      const box = entry.borderBoxSize?.[0];

      setContainerSize({
        width: box?.inlineSize ?? entry.contentRect.width,
        height: box?.blockSize ?? entry.contentRect.height,
      });
    });

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  if (outcome === "error" || outcome === "timeout") {
    return (
      <Stack alignItems="center" spacing={2} sx={{ p: 4 }}>
        <Typography role="alert">
          {outcome === "timeout"
            ? "The challenge images took too long to load."
            : "A challenge image couldn’t load."}
        </Typography>
        <Button variant="contained" onClick={retry}>
          Retry images
        </Button>
        <Button href="/">Start a new challenge</Button>
      </Stack>
    );
  }

  const ready = outcome === "ready";
  return (
    <ThemedBGContainer
      themeSrc={themeSrc}
      ref={containerRef}
      ready={ready}
      onImageLoad={() => onLoad("background")}
      onImageError={() => finish("error")}
    >
      {!ready && (
        <Typography role="status" sx={{ position: "absolute", p: 3 }}>
          Loading challenge images…
        </Typography>
      )}
      <KaptchaMeForm
        formID="formWrapperForBtns"
        renderings={renderings}
        imgSize={imgSize}
        vertical={vertical}
        containerSize={containerSize}
        ready={ready}
        onImageLoad={(index) => onLoad(`option:${index}`)}
        onImageError={() => finish("error")}
      />
    </ThemedBGContainer>
  );
}
