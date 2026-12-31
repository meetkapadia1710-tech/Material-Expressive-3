"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ComponentPropsWithoutRef, type CSSProperties, type FormEvent } from "react";
import { Icon } from "@/components/icon";
import { MorphingShape } from "@/components/motion/morphing-shape";
import { playMotion } from "@/components/motion/motion-tokens";
import { FormNow } from "@/components/motion/picked-form";
import { LoadingIndicator } from "@/components/ui/loading-indicator";
import { TextField } from "@/components/ui/text-field";
import { contactCopy as copy, contactTopics, type ContactTopic } from "@/content/contact";
import { links } from "@/content/links";
import { sendForms } from "@/lib/contact-looks";
import { contactLimits, normalizeContact, validateContact, type ContactErrors, type ContactField, type ContactValues } from "@/lib/contact-validation";
import { cssOutline, shapeOutlines } from "@/lib/shapes/rounded-polygons";
import { triggerFeedback } from "@/lib/sound-engine";
import { TopicForm, useContactTopic } from "./contact-topic";
import styles from "./contact-form.module.css";

/** The blanks of the sentence, in its order. The message comes after them. */
const BLANKS = ["name", "subject", "email"] as const;
const FIELD_ORDER: readonly ContactField[] = [...BLANKS, "message"];
const EMPTY: ContactValues = { name: "", email: "", subject: "", message: "" };
const topicWithPhrase = (text: string) => contactTopics.find(({ phrase }) => phrase === text.trim());
/** The sentence says "an internship". The message is sent under the longer subject of that topic. */
const toSend = (values: ContactValues): ContactValues => ({ ...values, subject: topicWithPhrase(values.subject)?.subject ?? values.subject });

/** `sent` is only ever set by an answer of the server that says so. */
type Status = "idle" | "sending" | "failed" | "sent";

async function deliver(values: ContactValues, botcheck: string): Promise<keyof typeof copy.failures | null> {
  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      signal: AbortSignal.timeout(12_000),
      body: JSON.stringify({ ...normalizeContact(toSend(values)), botcheck: botcheck || undefined }),
    });
    const data = await response.json().catch(() => null);
    if (response.ok && data?.success === true) return null;
    return response.status === 503 ? "unavailable" : "rejected";
  } catch {
    return "offline";
  }
}

/** A blank of the sentence. It is as wide as its words, and they get smaller before they would need another line. */
function Blank({ label, error, empty, ...input }: { label: string; error?: string; empty: string; id: string; name: string; value: string } & ComponentPropsWithoutRef<"input">) {
  const shown = input.value || empty;
  return (
    <span className={styles.blank} data-error={error ? "" : undefined} style={{ "--chars": shown.length } as CSSProperties}>
      <label className="sr-only" htmlFor={input.id}>{label}</label>
      <span className={styles.mirror} data-empty={input.value ? undefined : ""} aria-hidden="true">{shown}</span>
      <input {...input} placeholder={empty} aria-invalid={Boolean(error)} aria-describedby={error ? `${input.id}-support` : undefined} />
    </span>
  );
}

/** The form that sends. It turns under the mouse and with the keyboard focus, and is a circle while it sends. */
function SendButton({ busy, tried }: { busy: boolean; tried: boolean }) {
  const [touched, setTouched] = useState(false);
  return (
    <button
      className={styles.sendButton}
      type="submit"
      aria-disabled={busy || undefined}
      onPointerMove={({ pointerType, movementX, movementY }) => { if (pointerType === "mouse" && (movementX || movementY)) setTouched(true); }}
      onPointerLeave={() => setTouched(false)}
      onFocus={({ currentTarget }) => { if (currentTarget.matches(":focus-visible")) setTouched(true); }}
      onBlur={() => setTouched(false)}
    >
      <FormNow now={busy ? sendForms.busy : touched ? sendForms.hover : sendForms.rest} className={styles.sendForm} />
      <span className={styles.sendLabel} aria-hidden={busy || undefined}><Icon name={tried ? "refresh" : "send"} filled />{tried ? copy.retry : copy.send}</span>
      {busy ? <span className={styles.sending}>{copy.sending}</span> : null}
      <LoadingIndicator />
    </button>
  );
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
    setValues((current) => ({ ...current, subject: match.phrase }));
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
    if (!values.subject.trim() || topicWithPhrase(values.subject)) change("subject", next?.phrase ?? "");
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
    onChange: (event: { target: { value: string } }) => change(name, event.target.value),
  });
  const inputs: Record<(typeof BLANKS)[number], Omit<ComponentPropsWithoutRef<"input">, "value" | "name" | "id">> = {
    name: { autoComplete: "name", autoCapitalize: "words" },
    subject: { autoComplete: "off", autoCapitalize: "none" },
    email: { type: "email", inputMode: "email", autoComplete: "email", autoCapitalize: "none", spellCheck: false },
  };
  const wrong = BLANKS.filter((name) => errors[name]);
  const draft = links.email.value
    ? `mailto:${links.email.value}?subject=${encodeURIComponent(toSend(values).subject.trim() || copy.defaultSubject)}&body=${encodeURIComponent(`Name: ${values.name.trim()}\nEmail: ${values.email.trim()}\n\n${values.message.trim()}`)}`
    : null;

  return (
    <form ref={form} className={styles.form} data-status={status} aria-labelledby="contact-form-title" aria-busy={sending} onSubmit={submit} noValidate>
      <div className={styles.fields} inert={sent}>
        <h2 id="contact-form-title" className="sr-only">{copy.formTitle}</h2>

        {/* A trap for bots: people never see it. */}
        <input type="text" name="botcheck" value={botcheck} onChange={(event) => setBotcheck(event.target.value)} className={styles.trap} aria-hidden="true" tabIndex={-1} autoComplete="off" />

        <div role="group" aria-labelledby="contact-topic-title" aria-describedby="contact-topic-hint">
          <h3 id="contact-topic-title">{copy.topicTitle}</h3>
          <p id="contact-topic-hint" className="sr-only">{copy.topicHint}</p>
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

        <div className={styles.sentence}>
          {BLANKS.map((name) => {
            const [before, empty] = copy.sentence[name];
            return <div key={name} className={styles.line} data-line={name}><span>{before}</span><Blank {...inputs[name]} {...field(name)} empty={empty} enterKeyHint="next" /><span aria-hidden="true">.</span></div>;
          })}
          <div className={styles.support}>
            {/* Keeps the room for all of them, so nothing moves when they come. */}
            <p data-sizer aria-hidden="true">{copy.errors.nameRequired} {copy.errors.subjectRequired} {copy.errors.emailInvalid}</p>
            {wrong.length
              ? <p key="errors" className={styles.wrong}><Icon name="alert" /><span>{wrong.map((name) => <span key={name} id={`contact-${name}-support`}>{errors[name]} </span>)}</span></p>
              : <p key="note">{copy.allRequired}</p>}
          </div>
        </div>

        <div className={styles.last}>
          <TextField {...field("message")} multiline className={styles.message} rows={5} hint={messageHint} onFocus={() => setMessageHint(topic?.hint ?? copy.messageHint)} count />
          <div ref={send} className={styles.send}><SendButton busy={busy} tried={tried} /></div>
          <div className={styles.outcome}>
            <div className={styles.messages}>
              {/* Keeps the room for the longest answer, so nothing moves when it comes. */}
              <p className={styles.wrong} data-sizer aria-hidden="true"><Icon name="alert" />{copy.failures.unavailable}</p>
              {failure
                ? <p key="failure" className={styles.wrong} role="alert"><Icon name="alert" />{copy.failures[failure]}</p>
                : <p key="hint">{copy.emailAppHint}</p>}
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
          <button type="button" className={`button button-tonal button--medium m3-state ${styles.again}`} onClick={startAgain}>{copy.sendAnother}</button>
        </div>
      ) : null}
    </form>
  );
}
