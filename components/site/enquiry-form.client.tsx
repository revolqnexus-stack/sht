"use client";

import { useId, useState, type FormEvent } from "react";

import {
  enquiryMessage,
  validateEnquiry,
  type Enquiry,
  type EnquiryErrors,
  type EnquiryLabels,
} from "@/lib/whatsapp/enquiry";
import { buildWhatsAppLink } from "@/lib/whatsapp/link";

import { WhatsAppIcon } from "./icons";

export type EnquiryFormText = {
  who: Record<Enquiry["who"], string>;
  whoLegend: string;
  name: string;
  phone: string;
  phoneHint: string;
  school: string;
  classes: string;
  need: string;
  needHint: string;
  submit: string;
  required: string;
  invalidPhone: string;
  privacy: string;
  sent: string;
  message: EnquiryLabels;
};

/**
 * Enquiry form (CTA). Validates on the client, then opens WhatsApp with a
 * prefilled message. Nothing is stored or sent to our servers.
 */
export function EnquiryForm({
  phone,
  text,
  defaultWho = "parent",
  tone = "dark",
}: {
  phone: string;
  text: EnquiryFormText;
  defaultWho?: Enquiry["who"];
  tone?: "dark" | "light";
}) {
  const id = useId();
  const [form, setForm] = useState<Enquiry>({
    who: defaultWho,
    name: "",
    phone: "",
    school: "",
    classes: "",
    need: "",
  });
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [sent, setSent] = useState(false);

  const set = (k: keyof Enquiry) => (v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k as keyof EnquiryErrors])
      setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = validateEnquiry(form);
    setErrors(found);
    const first = (["name", "phone", "need"] as const).find((k) => found[k]);
    if (first) {
      document.getElementById(`${id}-${first}`)?.focus();
      return;
    }
    const url = buildWhatsAppLink({
      phone,
      message: enquiryMessage(form, text.message),
    });
    window.open(url, "_blank", "noopener,noreferrer");
    setSent(true);
  };

  const dark = tone === "dark";
  const field = `field w-full rounded-xl border px-4 py-3 text-base outline-none transition-colors duration-300 ${
    dark
      ? "border-ivory/20 bg-ivory/[0.06] text-ivory placeholder:text-ivory/45 focus:border-brass"
      : "border-charcoal/20 bg-[#fbf8f1] text-charcoal placeholder:text-muted focus:border-forest"
  }`;
  const label = `annot mb-2 block ${dark ? "text-mist" : "text-muted"}`;
  const err = (k: keyof EnquiryErrors) =>
    errors[k] ? (
      <p
        id={`${id}-${k}-err`}
        className={`mt-2 text-sm ${dark ? "text-[#f0b8a8]" : "text-oxblood"}`}
      >
        {errors[k] === "invalid" ? text.invalidPhone : text.required}
      </p>
    ) : null;
  const aria = (k: keyof EnquiryErrors) => ({
    "aria-invalid": Boolean(errors[k]),
    "aria-describedby": errors[k] ? `${id}-${k}-err` : undefined,
  });

  return (
    <form onSubmit={submit} noValidate className="grid gap-5 sm:grid-cols-2">
      <fieldset className="sm:col-span-2">
        <legend className={label}>{text.whoLegend}</legend>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(text.who) as Enquiry["who"][]).map((w) => (
            <label key={w} className="cursor-pointer">
              <input
                type="radio"
                name={`${id}-who`}
                value={w}
                checked={form.who === w}
                onChange={() => set("who")(w)}
                className="peer sr-only"
              />
              <span
                className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium transition-colors duration-300 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 ${
                  dark
                    ? "border-ivory/25 text-ivory/80 peer-checked:border-brass peer-checked:bg-brass peer-checked:text-charcoal"
                    : "border-charcoal/25 text-charcoal peer-checked:border-forest peer-checked:bg-forest peer-checked:text-ivory"
                }`}
              >
                {text.who[w]}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor={`${id}-name`} className={label}>
          {text.name} *
        </label>
        <input
          id={`${id}-name`}
          autoComplete="name"
          value={form.name}
          onChange={(e) => set("name")(e.target.value)}
          className={field}
          {...aria("name")}
        />
        {err("name")}
      </div>
      <div>
        <label htmlFor={`${id}-phone`} className={label}>
          {text.phone} *
        </label>
        <input
          id={`${id}-phone`}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder={text.phoneHint}
          value={form.phone}
          onChange={(e) => set("phone")(e.target.value)}
          className={field}
          {...aria("phone")}
        />
        {err("phone")}
      </div>
      <div>
        <label htmlFor={`${id}-school`} className={label}>
          {text.school}
        </label>
        <input
          id={`${id}-school`}
          value={form.school}
          onChange={(e) => set("school")(e.target.value)}
          className={field}
        />
      </div>
      <div>
        <label htmlFor={`${id}-classes`} className={label}>
          {text.classes}
        </label>
        <input
          id={`${id}-classes`}
          value={form.classes}
          onChange={(e) => set("classes")(e.target.value)}
          className={field}
        />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor={`${id}-need`} className={label}>
          {text.need} *
        </label>
        <textarea
          id={`${id}-need`}
          rows={3}
          placeholder={text.needHint}
          value={form.need}
          onChange={(e) => set("need")(e.target.value)}
          className={`${field} resize-y`}
          {...aria("need")}
        />
        {err("need")}
      </div>

      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button
          type="submit"
          className={`btn button-md ${dark ? "btn-ivory" : "btn-forest"}`}
        >
          <WhatsAppIcon width={18} height={18} />
          {text.submit}
        </button>
        <p
          className={`text-sm ${dark ? "text-mist" : "text-muted"}`}
          role="status"
        >
          {sent ? text.sent : text.privacy}
        </p>
      </div>
    </form>
  );
}
