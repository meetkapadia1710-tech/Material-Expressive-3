"use client";

import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { Icon } from "@/components/icon";
import { MorphingShape } from "@/components/motion/morphing-shape";
import { playMotion } from "@/components/motion/motion-tokens";
import { LoadingIndicator } from "@/components/ui/loading-indicator";
import { TextField } from "@/components/ui/text-field";
import { contactCopy as copy, contactTopics, type ContactTopic } from "@/content/contact";
import { links } from "@/content/links";
import { contactLimits, normalizeContact, validateContact, type ContactErrors, type ContactField, type ContactValues } from "@/lib/contact-validation";
import { cssOutline, shapeOutlines } from "@/lib/shapes/rounded-polygons";
import { triggerFeedback } from "@/lib/sound-engine";
import { TopicForm, useContactTopic } from "./contact-topic";
import styles from "./contact-form.module.css";

const FIELD_ORDER: readonly ContactField[] = ["name", "email", "subject", "message"];
const EMPTY: ContactValues = { name: "", email: "", subject: "", message: "" };
const isTopicSubject = (subject: string) => contactTopics.some((topic) => topic.subject === subject);

/** `sent` is only ever set by an answer of the server that says so. */
type Status = "idle" | "sending" | "failed" | "sent";

async function deliver(values: ContactValues, botcheck: string): Promise<keyof typeof copy.failures | null> {
  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      signal: AbortSignal.timeout(12_000),
      body: JSON.stringify({ ...normalizeContact(values), botcheck: botcheck || undefined }),
    });
    const data = await response.json().catch(() => null);
    if (response.ok && data?.success === true) return null;
    return response.status === 503 ? "unavailable" : "rejected";
  } catch {
    return "offline";
  }
}

/** The button has become an indicator. The result starts as exactly that, where it is, and turns into its own shape on the way. */
function takeOver(result: HTMLElement, button: HTMLElement) {
  const [turning, still] = [button, result].map((element) => element.querySelector<HTMLElement>(".m3-loading")!);
  still.style.transform = getComputedStyle(turning).transform;
  (still.firstElementChild as HTMLElement).style.clipPath = getComputedStyle(turning.firstElementChild!).clipPath;
  const from = button.getBoundingClientRect();
  const to = result.getBoundingClientRect();
  const x = from.left + from.width / 2 - to.left - to.width / 2;
  const y = from.top + from.height / 2 - to.top - to.height / 2;
  playMotion(result, { translate: [`${x}px ${y}px`, "0 0"], scale: [from.height / to.height, 1] }, "--m3-spatial-slow");
  playMotion(result.firstElementChild!, { clipPath: [cssOutline(shapeOutlines.circle), cssOutline(shapeOutlines.cookie)] }, "--m3-spatial-slow");
}

export function ContactForm() {
  const [values, setValues] = useState<ContactValues>(EMPTY);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [failure, setFailure] = useState<keyof typeof copy.failures | null>(null);
  /** The button offers another try. It keeps saying so while its words fade. */
  const [tried, setTried] = useState(false);
  const [topicId, setTopicId] = useContactTopic();
  const [messageHint, setMessageHint] = useState<string>(copy.messageHint);
  const [botcheck, setBotcheck] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const send = useRef<HTMLDivElement>(null);
  const sentShape = useRef<HTMLSpanElement>(null);
  const sentTitle = useRef<HTMLHeadingElement>(null);
  const previous = useRef<Status>("idle");
  const sending = status === "sending";
  const sent = status === "sent";
  // The button stays an indicator until the result has taken its place.
  const busy = sending || sent;
  const topic = contactTopics.find(({ id }) => id === topicId);

  // A link such as /contact?topic=internship or ?project=meetos opens with its topic picked.
  // Its longer hint waits until somebody gets to the message, so the page does not move by itself.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const project = params.get("project")?.toLowerCase();
    const wanted = params.get("topic")?.toLowerCase() || (project === "repograde" || project === "meetos" ? project : null);
    const match = contactTopics.find(({ id }) => id === wanted);
    if (!match) return;
    setTopicId(match.id);
    setValues((current) => ({ ...current, subject: match.subject }));
  }, [setTopicId]);

  useLayoutEffect(() => {
    if (sent) {
      if (send.current && sentShape.current && !matchMedia("(prefers-reduced-motion: reduce)").matches) takeOver(sentShape.current, send.current);
      sentTitle.current?.focus({ preventScroll: true });
    } else if (previous.current === "sent") {
      (form.current?.elements.namedItem("name") as HTMLInputElement | null)?.focus();
    }
    previous.current = status;
  }, [sent, status]);

  function change(name: ContactField, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  /** A half-typed address is not an error yet. It is one when the field is left. */
  function checkOnLeave(name: ContactField) {
    if (values[name].trim()) setErrors((current) => ({ ...current, [name]: validateContact(values)[name] }));
  }

  function pickTopic(picked: ContactTopic) {
    const next = topicId === picked.id ? undefined : picked;
    triggerFeedback("toggle");
    setTopicId(next?.id ?? null);
    setMessageHint(next?.hint ?? copy.messageHint);
    // Never replace a subject that somebody typed.
    if (!values.subject.trim() || isTopicSubject(values.subject)) change("subject", next?.subject ?? "");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const nextErrors = validateContact(values);
    setErrors(nextErrors);
    const firstInvalid = FIELD_ORDER.find((name) => nextErrors[name]);
    if (firstInvalid) {
      (event.currentTarget.elements.namedItem(firstInvalid) as HTMLInputElement | HTMLTextAreaElement | null)?.focus();
      return;
    }
    setFailure(null);
    setStatus("sending");
    const problem = await deliver(values, botcheck);
    setFailure(problem);
    setTried(Boolean(problem));
    setStatus(problem ? "failed" : "sent");
  }

  /** Clears the form only now: it still holds the height of the page while the result is shown. */
  function startAgain() {
    setValues(EMPTY);
    setTopicId(null);
    setMessageHint(copy.messageHint);
    setStatus("idle");
  }

  const field = (name: ContactField) => ({
    id: `contact-${name}`,
    name,
    label: copy[name],
    value: values[name],
    error: errors[name],
    maxLength: contactLimits[name],
    required: true,
    onBlur: () => checkOnLeave(name),
  });
  const draft = links.email.value
    ? `mailto:${links.email.value}?subject=${encodeURIComponent(values.subject.trim() || copy.defaultSubject)}&body=${encodeURIComponent(`Name: ${values.name.trim()}\nEmail: ${values.email.trim()}\n\n${values.message.trim()}`)}`
    : null;

  return (
    <form ref={form} className={styles.form} data-status={status} aria-labelledby="contact-form-title" aria-busy={sending} onSubmit={submit} noValidate>
      <div className={styles.fields} inert={sent}>
        <div>
          <h2 id="contact-form-title">{copy.formTitle}</h2>
          <p className={styles.note}>{copy.allRequired}</p>
        </div>

        {/* A trap for bots: people never see it. */}
        <input type="text" name="botcheck" value={botcheck} onChange={(event) => setBotcheck(event.target.value)} className={styles.trap} aria-hidden="true" tabIndex={-1} autoComplete="off" />

        <div role="group" aria-labelledby="contact-topic-title" aria-describedby="contact-topic-hint">
          <h3 id="contact-topic-title">{copy.topicTitle}</h3>
          <p id="contact-topic-hint" className={styles.note}>{copy.topicHint}</p>
          <div className={styles.topics}>
            {contactTopics.map((item) => {
              const picked = topicId === item.id;
              return (
                <button key={item.id} type="button" className={styles.topic} aria-pressed={picked} aria-label={item.label} onClick={() => pickTopic(item)}>
                  <TopicForm id={item.id} icon={item.icon} picked={picked} className={styles.topicForm} />
                  <span>{item.short}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className={styles.controls}>
          <TextField {...field("name")} autoComplete="name" autoCapitalize="words" enterKeyHint="next" onChange={(event) => change("name", event.target.value)} />
          <TextField {...field("email")} type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} enterKeyHint="next" placeholder={copy.emailPlaceholder} onChange={(event) => change("email", event.target.value)} />
          <TextField {...field("subject")} className={styles.wide} autoComplete="off" enterKeyHint="next" onChange={(event) => change("subject", event.target.value)} />
          <TextField {...field("message")} multiline className={styles.wide} rows={6} hint={messageHint} onFocus={() => setMessageHint(topic?.hint ?? copy.messageHint)} count onChange={(event) => change("message", event.target.value)} />
        </div>

        <div>
          <div ref={send} className={styles.send}>
            <button className="button button-primary button--large m3-state" type="submit" aria-disabled={busy || undefined}>
              <span className={styles.sendLabel} aria-hidden={busy || undefined}>{tried ? copy.retry : copy.send}<Icon name={tried ? "refresh" : "send"} /></span>
              {busy ? <span className={styles.sending}>{copy.sending}</span> : null}
              <LoadingIndicator />
            </button>
          </div>
          <div className={styles.outcome}>
            <div className={styles.messages}>
              {/* Keeps the room for the longest answer, so nothing moves when it comes. */}
              <p className={styles.failure} data-sizer aria-hidden="true"><Icon name="alert" />{copy.failures.unavailable}</p>
              {failure
                ? <p key="failure" className={styles.failure} role="alert"><Icon name="alert" />{copy.failures[failure]}</p>
                : <p key="hint" className={styles.note}>{copy.emailAppHint}</p>}
            </div>
            {draft ? <a href={draft} className="button button-text button--small m3-state">{copy.emailApp}<Icon name="arrow-up-right" /></a> : null}
          </div>
          <span className="sr-only" role="status">{sending ? copy.sending : ""}</span>
        </div>
      </div>

      {sent ? (
        <div className={styles.sent}>
          <span ref={sentShape} className={styles.sentArt} aria-hidden="true">
            <MorphingShape className={styles.sentShape} shape="cookie"><LoadingIndicator /><Icon name="check" /></MorphingShape>
          </span>
          <h2 ref={sentTitle} tabIndex={-1}>{copy.sentTitle}</h2>
          <p>{copy.sentText}</p>
          <button type="button" className="button button-tonal button--medium m3-state" onClick={startAgain}>{copy.sendAnother}</button>
        </div>
      ) : null}
    </form>
  );
}
