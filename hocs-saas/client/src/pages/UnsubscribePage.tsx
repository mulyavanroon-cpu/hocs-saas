/**
 * UnsubscribePage.tsx
 *
 * One-click unsubscribe landing page for the HOCS Regulatory Intelligence Digest.
 * Accessed via a tokenised link embedded in every digest email footer.
 * No authentication required — the token acts as the credential.
 *
 * On success: confirms the opt-out and offers a link back to profile settings
 * to re-enable if the user changes their mind.
 */

import { useEffect, useState } from "react";
import { Link, useSearch } from "wouter";
import { trpc } from "@/lib/trpc";
import { BRAND_COLORS, BRAND_ASSETS } from "@shared/brand";
import { CheckCircle, XCircle, Loader2, Bell, BellOff, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

type PageState = "loading" | "success" | "error" | "expired" | "invalid";

export default function UnsubscribePage() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const token = params.get("token") ?? "";

  const [pageState, setPageState] = useState<PageState>(token ? "loading" : "invalid");
  const [errorMessage, setErrorMessage] = useState<string>("");

  const unsubscribeMutation = trpc.auth.unsubscribeRegulatoryAlerts.useMutation({
    onSuccess: () => setPageState("success"),
    onError: (err) => {
      if (err.message === "EXPIRED") {
        setPageState("expired");
      } else {
        setErrorMessage(err.message);
        setPageState("error");
      }
    },
  });

  useEffect(() => {
    if (!token) {
      setPageState("invalid");
      return;
    }
    unsubscribeMutation.mutate({ token });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  return (
    <div
      style={{ background: BRAND_COLORS.navyDark }}
      className="min-h-screen flex flex-col items-center justify-center px-4 py-16"
    >
      {/* HOCS logo — transparent-dark wordmark (bars + white text) on dark navy background */}
      <div className="mb-10">
        <img
          src={BRAND_ASSETS.hocsWordmarkTransparentDark}
          alt="HOCS — Human Oversight Capacity System"
          className="h-10 object-contain"
        />
      </div>

      {/* Card */}
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Top accent bar */}
        <div
          style={{ background: `linear-gradient(90deg, ${BRAND_COLORS.tealFull}, ${BRAND_COLORS.coral})` }}
          className="h-1.5 w-full"
        />

        <div className="px-8 py-10 text-center">
          {pageState === "loading" && (
            <>
              <div className="flex justify-center mb-5">
                <Loader2
                  className="w-12 h-12 animate-spin"
                  style={{ color: BRAND_COLORS.tealFull }}
                />
              </div>
              <h1
                className="text-xl font-bold mb-2"
                style={{ color: BRAND_COLORS.navyDark }}
              >
                Processing your request…
              </h1>
              <p className="text-sm text-slate-500">
                Please wait while we update your notification preferences.
              </p>
            </>
          )}

          {pageState === "success" && (
            <>
              <div className="flex justify-center mb-5">
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center"
                  style={{ background: BRAND_COLORS.tealFull + "15" }}
                >
                  <BellOff
                    className="w-8 h-8"
                    style={{ color: BRAND_COLORS.tealFull }}
                  />
                </div>
              </div>
              <h1
                className="text-2xl font-bold mb-3"
                style={{ color: BRAND_COLORS.navyDark }}
              >
                You've been unsubscribed
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                You will no longer receive the weekly HOCS Regulatory Intelligence Digest. Other
                notification types (such as pulse survey reminders) are not affected.
              </p>
              <div
                className="rounded-xl p-4 mb-6 text-left"
                style={{ background: BRAND_COLORS.tealFull + "10", border: `1px solid ${BRAND_COLORS.tealFull}30` }}
              >
                <div className="flex items-start gap-3">
                  <Bell className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: BRAND_COLORS.tealFull }} />
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Changed your mind? You can re-enable the digest at any time from your{" "}
                    <strong>Profile → Notification Preferences</strong> in the HOCS dashboard.
                  </p>
                </div>
              </div>
              <div className="flex flex-col gap-3">
                <a
                  href="https://hocs.theraicenter.org/dashboard"
                  className="inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white"
                  style={{ background: BRAND_COLORS.tealFull }}
                >
                  <CheckCircle className="w-4 h-4" />
                  Go to Dashboard
                </a>
                <a
                  href="https://hocs.theraicenter.org"
                  className="text-xs text-slate-400 hover:text-slate-600 transition-colors"
                >
                  Back to HOCS
                </a>
              </div>
            </>
          )}

          {pageState === "expired" && (
            <>
              <div className="flex justify-center mb-5">
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center"
                  style={{ background: "#F59E0B15" }}
                >
                  <XCircle className="w-8 h-8 text-amber-500" />
                </div>
              </div>
              <h1
                className="text-2xl font-bold mb-3"
                style={{ color: BRAND_COLORS.navyDark }}
              >
                This link has expired
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed mb-4">
                Unsubscribe links are valid for 30 days. This one has expired.
              </p>
              <div
                className="rounded-xl p-4 mb-6 text-left"
                style={{ background: "#F59E0B10", border: "1px solid #F59E0B30" }}
              >
                <div className="flex items-start gap-3">
                  <Bell className="w-4 h-4 mt-0.5 flex-shrink-0 text-amber-500" />
                  <p className="text-xs text-slate-600 leading-relaxed">
                    To manage your notification preferences, sign in and go to{" "}
                    <strong>Profile → Notification Preferences</strong> in the HOCS dashboard.
                    A fresh unsubscribe link will also be included in your next digest email.
                  </p>
                </div>
              </div>
              <a
                href="https://hocs.theraicenter.org/dashboard"
                className="inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white mb-3"
                style={{ background: BRAND_COLORS.tealFull }}
              >
                Go to Dashboard
              </a>
              <a
                href="https://hocs.theraicenter.org"
                className="block text-xs text-slate-400 hover:text-slate-600 transition-colors"
              >
                Back to HOCS
              </a>
            </>
          )}

          {pageState === "error" && (
            <>
              <div className="flex justify-center mb-5">
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center"
                  style={{ background: BRAND_COLORS.coral + "15" }}
                >
                  <XCircle
                    className="w-8 h-8"
                    style={{ color: BRAND_COLORS.coral }}
                  />
                </div>
              </div>
              <h1
                className="text-2xl font-bold mb-3"
                style={{ color: BRAND_COLORS.navyDark }}
              >
                Something went wrong
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed mb-4">
                {errorMessage || "We were unable to process your unsubscribe request. The link may be invalid or expired."}
              </p>
              <p className="text-xs text-slate-400 mb-6">
                If you continue to receive emails you did not expect, please contact us at{" "}
                <a
                  href="mailto:info@theraicenter.org"
                  className="underline"
                  style={{ color: BRAND_COLORS.tealFull }}
                >
                  info@theraicenter.org
                </a>
                .
              </p>
              <a
                href="https://hocs.theraicenter.org"
                className="inline-flex items-center gap-2 text-sm font-medium"
                style={{ color: BRAND_COLORS.tealFull }}
              >
                <ArrowLeft className="w-4 h-4" />
                Back to HOCS
              </a>
            </>
          )}

          {pageState === "invalid" && (
            <>
              <div className="flex justify-center mb-5">
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center"
                  style={{ background: "#F59E0B15" }}
                >
                  <XCircle className="w-8 h-8 text-amber-500" />
                </div>
              </div>
              <h1
                className="text-2xl font-bold mb-3"
                style={{ color: BRAND_COLORS.navyDark }}
              >
                Invalid unsubscribe link
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                This unsubscribe link is missing a required token. Please use the link from your
                HOCS Regulatory Digest email.
              </p>
              <a
                href="https://hocs.theraicenter.org"
                className="inline-flex items-center gap-2 text-sm font-medium"
                style={{ color: BRAND_COLORS.tealFull }}
              >
                <ArrowLeft className="w-4 h-4" />
                Back to HOCS
              </a>
            </>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-8 text-center">
        <p className="text-xs" style={{ color: "#64748B" }}>
          HOCS is a product of{" "}
          <a
            href="https://www.theraicenter.org"
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
            style={{ color: BRAND_COLORS.tealFull }}
          >
            The Responsible AI Center
          </a>
        </p>
      </div>
    </div>
  );
}
