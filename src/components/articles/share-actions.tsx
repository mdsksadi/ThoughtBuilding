"use client";

import { useState } from "react";
import { Check, Copy, Facebook, Linkedin, Mail, Send, Share2, Twitter } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = {
  title: string;
  url: string;
};

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M20.52 3.48A11.94 11.94 0 0 0 12.02 0C5.4 0 .02 5.38.02 12c0 2.12.55 4.19 1.6 6.02L0 24l6.15-1.61A11.95 11.95 0 0 0 12.02 24C18.64 24 24 18.62 24 12c0-3.2-1.25-6.21-3.48-8.52ZM12.02 21.8c-1.86 0-3.68-.5-5.27-1.44l-.38-.23-3.65.96.98-3.56-.25-.37A9.77 9.77 0 0 1 2.22 12c0-5.4 4.4-9.8 9.8-9.8 2.62 0 5.08 1.02 6.93 2.87A9.73 9.73 0 0 1 21.82 12c0 5.4-4.4 9.8-9.8 9.8Zm5.37-7.34c-.29-.15-1.73-.85-2-.95-.27-.1-.46-.15-.66.15-.2.29-.76.95-.93 1.14-.17.2-.34.22-.63.07-.29-.15-1.24-.46-2.36-1.46-.87-.78-1.46-1.74-1.63-2.03-.17-.29-.02-.45.13-.6.13-.13.29-.34.44-.51.15-.17.2-.29.29-.49.1-.2.05-.37-.02-.52-.07-.15-.66-1.59-.91-2.18-.24-.58-.49-.5-.66-.5h-.56c-.2 0-.52.07-.79.37-.27.29-1.04 1.02-1.04 2.48 0 1.46 1.06 2.87 1.21 3.07.15.2 2.09 3.19 5.06 4.47.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.73-.71 1.97-1.39.24-.68.24-1.27.17-1.39-.07-.12-.27-.2-.56-.34Z" />
    </svg>
  );
}

export function ShareActions({ title, url }: Props) {
  const [copied, setCopied] = useState(false);
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  const encodedText = encodeURIComponent(`${title} — ThoughtBuilding`);

  const links = [
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`, icon: Facebook },
    { label: "X", href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`, icon: Twitter },
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`, icon: Linkedin },
    { label: "WhatsApp", href: `https://wa.me/?text=${encodedText}%20${encodedUrl}`, icon: WhatsAppIcon },
    { label: "Telegram", href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`, icon: Send },
    { label: "Email", href: `mailto:?subject=${encodedTitle}&body=${encodedText}%0A%0A${encodedUrl}`, icon: Mail },
  ] as const;

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // no-op
    }
  }

  async function onNativeShare() {
    if (navigator.share) {
      try {
        await navigator.share({ title, url, text: title });
      } catch {
        // user cancelled
      }
      return;
    }
    await onCopy();
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-2 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Share</span>
      {links.map((l) => {
        const Icon = l.icon;
        return (
          <Button key={l.label} variant="outline" size="sm" asChild className="h-9 px-3">
            <a href={l.href} target="_blank" rel="noreferrer noopener" aria-label={`Share on ${l.label}`}>
              <Icon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{l.label}</span>
            </a>
          </Button>
        );
      })}
      <Button variant="outline" size="sm" className="h-9 px-3" onClick={onCopy} type="button">
        {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
        <span className="hidden sm:inline">{copied ? "Copied" : "Copy link"}</span>
      </Button>
      <Button variant="ghost" size="sm" className="h-9 px-3" onClick={onNativeShare} type="button">
        <Share2 className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Share</span>
      </Button>
    </div>
  );
}
