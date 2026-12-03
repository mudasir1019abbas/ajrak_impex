"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Share } from "@/components/Icons";

async function copyTextToClipboard(text) {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  if (typeof document === "undefined") {
    throw new Error("Clipboard unavailable");
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand("copy");
  document.body.removeChild(textarea);

  if (!copied) {
    throw new Error("Copy command failed");
  }
}

export default function ShareButton({
  path,
  title,
  description = "",
  variant = "card",
  className = "",
  labels,
}) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const showCopiedNotice = () => {
    setCopied(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), 2500);
  };

  const handleShare = async (event) => {
    event.preventDefault();
    event.stopPropagation();

    const shareUrl =
      typeof window !== "undefined"
        ? new URL(path, window.location.origin).toString()
        : path;
    const shareText = description ? `${title} — ${description}` : title;

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title,
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch (error) {
        if (error?.name === "AbortError") return;
      }
    }

    try {
      await copyTextToClipboard(shareUrl);
      showCopiedNotice();
    } catch {
      // Ignore if browser restricts clipboard access
    }
  };

  const sizeClasses =
    variant === "detail"
      ? "gap-2 px-4 py-2 text-sm"
      : "gap-1.5 px-3 py-1.5 text-xs";

  const stateClasses = copied
    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
    : "border-slate-200 bg-white text-navy-800 hover:border-maroon-200 hover:bg-maroon-50 hover:text-maroon-700";

  return (
    <span className={`inline-flex items-center ${className}`}>
      <button
        type="button"
        onClick={handleShare}
        aria-label={
          copied
            ? `${labels?.copied || "Link copied!"} ${title}`
            : `${labels?.share || "Share"} ${title}`
        }
        className={`inline-flex cursor-pointer items-center rounded-full border font-semibold transition ${sizeClasses} ${stateClasses}`}
      >
        {copied ? (
          <Check className={variant === "detail" ? "h-4 w-4" : "h-3.5 w-3.5"} />
        ) : (
          <Share className={variant === "detail" ? "h-4 w-4" : "h-3.5 w-3.5"} />
        )}
        <span>{copied ? labels?.copied || "Link copied!" : labels?.share || "Share"}</span>
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? labels?.status || "Article link copied to clipboard." : ""}
      </span>
    </span>
  );
}
