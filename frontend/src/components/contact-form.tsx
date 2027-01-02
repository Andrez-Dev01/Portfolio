"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { site } from "@/data/site";
import { publicApiUrl } from "@/lib/api";

type FieldErrors = { name?: string; email?: string; message?: string };

/** The form is always in exactly one of these states. */
type FormState =
  | { step: "editing" }
  | { step: "sending" }
  | { step: "sent" }
  | { step: "failed"; error: string; fields: FieldErrors };

export function ContactForm() {
  const [state, setState] = useState<FormState>({ step: "editing" });
  const formRef = useRef<HTMLFormElement>(null);
  const sentRef = useRef<HTMLParagraphElement>(null);

  // Move keyboard and screen reader users to what changed.
  useEffect(() => {
    if (state.step === "sent") sentRef.current?.focus();
    if (state.step === "failed") {
      formRef.current
        ?.querySelector<HTMLElement>('[aria-invalid="true"]')
        ?.focus();
    }
  }, [state]);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state.step === "sending") return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setState({ step: "sending" });

    try {
      const response = await fetch(`${publicApiUrl}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
        // A sleeping server on the free plan needs about a minute to wake up.
        signal: AbortSignal.timeout(90_000),
      });
      if (response.ok) {
        setState({ step: "sent" });
        return;
      }
      const reply = await response.json();
      setState({
        step: "failed",
        error: reply.error ?? "The message was not sent.",
        fields: reply.fields ?? {},
      });
    } catch {
      // No usable reply, so the message may or may not have arrived.
      setState({
        step: "failed",
        error: "The server did not confirm your message.",
        fields: {},
      });
    }
  }

  if (state.step === "sent") {
    return (
      <p
        ref={sentRef}
        tabIndex={-1}
        className="mt-6 max-w-[50ch] text-xl leading-snug font-semibold text-accent"
      >
        Message sent. I will reply to the email address you entered.
      </p>
    );
  }

  const isSending = state.step === "sending";
  const fieldErrors = state.step === "failed" ? state.fields : {};
  const hasFieldErrors = Object.keys(fieldErrors).length > 0;

  return (
    <form
      ref={formRef}
      method="post"
      onSubmit={sendMessage}
      className="mt-6 grid max-w-[44rem] gap-5 @2xl/panel:grid-cols-2"
    >
      <Field name="name" label="Name" error={fieldErrors.name}>
        {(shared) => (
          <input {...shared} type="text" autoComplete="name" maxLength={100} />
        )}
      </Field>
      <Field name="email" label="Email" error={fieldErrors.email}>
        {(shared) => (
          <input {...shared} type="email" autoComplete="email" maxLength={254} />
        )}
      </Field>
      <Field
        name="message"
        label="Message"
        error={fieldErrors.message}
        className="@2xl/panel:col-span-2"
      >
        {(shared) => <textarea {...shared} rows={6} maxLength={5000} />}
      </Field>

      {/* Spam trap: hidden from people, but many bots fill in every field. */}
      <div hidden>
        <label htmlFor="contact-website">Leave this empty</label>
        <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="@2xl/panel:col-span-2">
        {/* Always on the page, so screen readers announce the text when it changes. */}
        <div role="alert">
          {state.step === "failed" && (
            <p className="mb-4 font-semibold text-danger">
              {state.error}
              {!hasFieldErrors && (
                <>
                  {" "}
                  You can email me at{" "}
                  <a href={`mailto:${site.email}`} className="underline">
                    {site.email}
                  </a>{" "}
                  instead.
                </>
              )}
            </p>
          )}
        </div>
        <button
          type="submit"
          // Stays focusable while sending, so keyboard users keep their place.
          aria-disabled={isSending}
          className="button button-primary aria-disabled:cursor-progress aria-disabled:opacity-70"
        >
          <Icon name="mail" className="size-4.5" />
          {isSending ? "Sending message…" : "Send message"}
        </button>
      </div>
    </form>
  );
}

type FieldProps = {
  name: keyof FieldErrors;
  label: string;
  error?: string;
  className?: string;
  /** Receives the attributes that every input shares. */
  children: (shared: {
    id: string;
    name: string;
    required: true;
    className: string;
    "aria-invalid": boolean;
    "aria-describedby": string | undefined;
  }) => React.ReactNode;
};

/** A label, its input, and the error that belongs to them. */
function Field({ name, label, error, className = "", children }: FieldProps) {
  const id = `contact-${name}`;
  const errorId = `${id}-error`;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block font-semibold">
        {label}
      </label>
      {children({
        id,
        name,
        required: true,
        className: "field",
        "aria-invalid": Boolean(error),
        "aria-describedby": error ? errorId : undefined,
      })}
      {error && (
        <p id={errorId} className="mt-2 text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
