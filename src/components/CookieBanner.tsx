"use client";

import React, { useEffect, useState } from "react";
import { Cookie, X } from "lucide-react";

const CONSENT_KEY = "pawhaus_cookie_consent_v1";

interface CookieConsentState {
  essential: true;
  analytics: boolean;
  preferences: boolean;
  updatedAt: string;
}

export function openCookieSettings() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("pawhaus:open-cookie-banner"));
  }
}

export function CookieBanner() {
  const [visible, setVisible] = useState(false);
  const [managing, setManaging] = useState(false);
  const [analytics, setAnalytics] = useState(true);
  const [preferences, setPreferences] = useState(true);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CONSENT_KEY);
      if (!saved) {
        setVisible(true);
      } else {
        const parsed = JSON.parse(saved) as Partial<CookieConsentState>;
        if (typeof parsed.analytics === "boolean") setAnalytics(parsed.analytics);
        if (typeof parsed.preferences === "boolean") {
          setPreferences(parsed.preferences);
        }
      }
    } catch {
      setVisible(true);
    }

    function handleReopen() {
      setManaging(true);
      setVisible(true);
    }

    window.addEventListener("pawhaus:open-cookie-banner", handleReopen);
    return () => {
      window.removeEventListener("pawhaus:open-cookie-banner", handleReopen);
    };
  }, []);

  function persist(next: CookieConsentState) {
    try {
      window.localStorage.setItem(CONSENT_KEY, JSON.stringify(next));
      document.cookie = `${CONSENT_KEY}=${encodeURIComponent(
        JSON.stringify({ analytics: next.analytics, preferences: next.preferences })
      )}; path=/; max-age=${60 * 60 * 24 * 180}; SameSite=Lax`;
    } catch {
      // Ignore storage failures
    }
    setVisible(false);
    setManaging(false);
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie consent preferences"
      className="fixed right-4 bottom-4 left-4 z-50 mx-auto max-w-2xl sm:right-6 sm:bottom-6 sm:left-6"
    >
      <div className="rounded-[28px] border border-neutral-200 bg-white/95 p-6 shadow-2xl shadow-neutral-950/10 backdrop-blur-xl sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-950">
              <Cookie className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-serif text-base font-semibold text-neutral-950">
                Your privacy &amp; cookies
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-neutral-600 sm:text-sm">
                We use essential cookies to keep your sign-in session and shopping bag working. With your consent, we also remember your preferences.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              persist({
                essential: true,
                analytics: false,
                preferences: false,
                updatedAt: new Date().toISOString(),
              })
            }
            aria-label="Close and keep essential cookies only"
            className="rounded-full p-1.5 text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-950"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {managing && (
          <div className="mt-5 space-y-3 border-t border-neutral-200 pt-5">
            <div className="flex items-center justify-between gap-4 rounded-2xl bg-neutral-50 px-4 py-3">
              <div>
                <p className="text-xs font-semibold text-neutral-950">
                  Essential Cookies
                </p>
                <p className="text-[11px] text-neutral-500">
                  Required for login sessions, cart, and UPI checkout.
                </p>
              </div>
              <span className="rounded-full bg-neutral-200 px-3 py-1 text-[11px] font-medium text-neutral-700">
                Always on
              </span>
            </div>

            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl bg-neutral-50 px-4 py-3">
              <div>
                <p className="text-xs font-semibold text-neutral-950">
                  Preferences
                </p>
                <p className="text-[11px] text-neutral-500">
                  Remembers category filters and pet care browsing defaults.
                </p>
              </div>
              <input
                type="checkbox"
                checked={preferences}
                onChange={(e) => setPreferences(e.target.checked)}
                className="h-4 w-4 accent-neutral-950"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl bg-neutral-50 px-4 py-3">
              <div>
                <p className="text-xs font-semibold text-neutral-950">
                  Analytics
                </p>
                <p className="text-[11px] text-neutral-500">
                  Helps us improve Pawhaus India&apos;s storefront speed and layout.
                </p>
              </div>
              <input
                type="checkbox"
                checked={analytics}
                onChange={(e) => setAnalytics(e.target.checked)}
                className="h-4 w-4 accent-neutral-950"
              />
            </label>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5">
          {managing ? (
            <button
              type="button"
              onClick={() =>
                persist({
                  essential: true,
                  analytics,
                  preferences,
                  updatedAt: new Date().toISOString(),
                })
              }
              className="rounded-full bg-neutral-950 px-5 py-2.5 text-xs font-medium text-white transition hover:bg-neutral-800"
            >
              Save Preferences
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setManaging(true)}
                className="rounded-full px-4 py-2.5 text-xs font-medium text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-950"
              >
                Manage
              </button>
              <button
                type="button"
                onClick={() =>
                  persist({
                    essential: true,
                    analytics: false,
                    preferences: false,
                    updatedAt: new Date().toISOString(),
                  })
                }
                className="rounded-full border border-neutral-300 bg-white px-5 py-2.5 text-xs font-medium text-neutral-900 transition hover:bg-neutral-100"
              >
                Essential Only
              </button>
              <button
                type="button"
                onClick={() =>
                  persist({
                    essential: true,
                    analytics: true,
                    preferences: true,
                    updatedAt: new Date().toISOString(),
                  })
                }
                className="rounded-full bg-neutral-950 px-5 py-2.5 text-xs font-medium text-white transition hover:bg-neutral-800"
              >
                Accept All
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
