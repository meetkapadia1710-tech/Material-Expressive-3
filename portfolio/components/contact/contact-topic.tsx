"use client";

import { createContext, use, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/icon";
import { MaterialForm } from "@/components/motion/material-form";
import { StageForm } from "@/components/ui/stage-form";
import { contactTopics } from "@/content/contact";
import { contactForm, TOPIC_REST, topicLooks } from "@/lib/contact-looks";
import { turnBack } from "@/lib/shapes/change-form";

const Topic = createContext<readonly [string | null, (id: string | null) => void]>([null, () => {}]);

/** The topic that is picked in the form. The whole panel around the form shows it. */
export const useContactTopic = () => use(Topic);

export function ContactTopic({ children }: { children: ReactNode }) {
  return <Topic value={useState<string | null>(null)}>{children}</Topic>;
}

/** What the button of a topic stands on: a circle that becomes the form of the topic when it is picked. */
export function TopicForm({ id, icon, picked, className }: { id: string; icon: IconName; picked: boolean; className: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const form = picked ? topicLooks[id].form : TOPIC_REST;
  const last = useRef(form);
  useLayoutEffect(() => {
    if (last.current !== form) turnBack(ref.current!, form, last.current);
    last.current = form;
  }, [form]);
  return <MaterialForm ref={ref} name={form} className={className}><Icon name={icon} filled={picked} /></MaterialForm>;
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
