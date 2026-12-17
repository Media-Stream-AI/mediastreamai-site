"use client";
// MSAI policies (published once in MOTHER SENTINEL, shown on every MSAI site)
// and the legal, data-protection and EU AI Act request form.
import Script from "next/script";
import { createElement } from "react";

const SENTINEL = process.env.NEXT_PUBLIC_SENTINEL_ORIGIN || "https://sentinel.motherai.uk";

export default function SentinelCompliance({ site }: { site: string }) {
  return (
    <>
      <Script src={`${SENTINEL}/msai-compliance.js`} strategy="afterInteractive" />
      {createElement("msai-compliance", { site, theme: "dark" })}
    </>
  );
}
