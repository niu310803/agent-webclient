import React, { useEffect, useRef } from "react";
import type { TimelineNode } from "../lib/timelineState";
import { buildComputerUseStep } from "../lib/computerUseDisplay";
import { useI18n } from "@/shared/i18n";
import { ToolPill } from "./ToolPill";
import { useTimelineInteraction } from "./TimelineInteractionContext";
import styles from "./ComputerUseCard.module.css";

/** Desktop computer-control steps with the screenshot each step left behind. */
export function ComputerUseCard({ nodes }: { nodes: TimelineNode[] }) {
  const { t } = useI18n();
  const interaction = useTimelineInteraction();
  const steps = nodes.map(buildComputerUseStep);
  const shots = steps.filter((step) => step.screenshot);
  const stripRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const strip = stripRef.current;
    if (strip) strip.scrollLeft = strip.scrollWidth;
  }, [shots.length]);
  return (
    <section className={styles.root} aria-label={t("timeline.computer.title")}>
      <div>
        {nodes.map((node) => (
          <ToolPill key={node.id} node={node} />
        ))}
      </div>
      {shots.length > 0 && (
        <div ref={stripRef} className={styles.strip} tabIndex={0} role="region" aria-label={t("timeline.computer.screenshots")}>
          {shots.map((step, index) => (
            <div
              key={step.node.toolId || step.node.id}
              className={styles.shot}
              data-latest={index === shots.length - 1}
              data-tool-id={step.node.toolId || step.node.id}
            >
              {interaction?.renderAttachment?.({
                name: step.screenshot!.name, url: step.screenshot!.url,
                mimeType: step.screenshot!.mimeType, size: step.screenshot!.sizeBytes,
              }, { displayMode: "preview", generatedImage: step.screenshot })}
              {(step.app || step.action) && (
                <span className={styles.caption}>{[step.app, step.action].filter(Boolean).join(" · ")}</span>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
