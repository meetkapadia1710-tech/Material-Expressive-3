"use client";

import { createContext, use, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/icon";
import { PickedForm } from "@/components/motion/picked-form";
import { StageForm } from "@/components/ui/stage-form";
import { contactTopics } from "@/content/contact";
import { contactForm, TOPIC_REST, topicLooks } from "@/lib/contact-looks";

const Topic = createContext<readonly [string | null, (id: string | null) => void]>([null, () => {}]);

/** The topic that is picked in the form. The whole panel around the form shows it. */
export const useContactTopic = () => use(Topic);

export function ContactTopic({ children }: { children: ReactNode }) {
  return <Topic value={useState<string | null>(null)}>{children}</Topic>;
}

/** What the button of a topic stands on. */
export function TopicForm({ id, ...look }: { id: string; icon: IconName; picked: boolean; className: string }) {
  return <PickedForm rest={TOPIC_REST} form={topicLooks[id].form} {...look} />;
}

/** The large form of the page and its icon. A topic gives both another look, and the panel other colors (contact-page.module.css). */
export function TopicArt() {
  const [topic] = useContactTopic();
  const mark = useRef<HTMLSpanElement>(null);
  const { form, change } = (topic && topicLooks[topic]) || contactForm;

  // The panel comes from the server and stays as it is. Only its colors follow the topic.
  useLayoutEffect(() => {
    const stage = mark.current?.closest<HTMLElement>(".stage");
    if (!stage || !topic && stage.dataset.topic === undefined) return;
    stage.dataset.topic = topic ?? "";
  }, [topic]);

  return (
    <>
      <StageForm form={form} change={change} />
      <span ref={mark} className="stage-mark" data-lean-still>
        <span className="stage-topic" data-on={!topic || undefined}><Icon name="chat" filled /></span>
        {contactTopics.map(({ id, icon }) => <span key={id} className="stage-topic" data-on={topic === id || undefined}><Icon name={icon} filled /></span>)}
      </span>
    </>
  );
}
