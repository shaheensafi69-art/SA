"use client";

import { useEffect, useState, useCallback } from "react";
import { getToken, onMessage } from "firebase/messaging";
import { Bell, X } from "lucide-react";
import { getFirebaseMessaging } from "@/lib/firebase";
import { createClient } from "@/utils/supabase/client";

const DISMISS_STORAGE_KEY = "safi_web_push_dismissed_at";

interface ForegroundToast {
  title: string;
  body: string;
  url?: string;
}

export default function WebPushManager() {
  const [showPrompt, setShowPrompt] = useState(false);
  const [isEnabling, setIsEnabling] = useState(false);
  const [toast, setToast] = useState<ForegroundToast | null>(null);

  const registerAndSyncToken = useCallback(async () => {
    try {
      const messaging = await getFirebaseMessaging();
      if (!messaging || !("serviceWorker" in navigator)) return;

      const registration = await navigator.serviceWorker.register(
        "/firebase-messaging-sw.js"
      );

      const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
      const token = await getToken(messaging, {
        ...(vapidKey ? { vapidKey } : {}),
        serviceWorkerRegistration: registration,
      });

      if (token) {
        localStorage.setItem("safi_fcm_web_token", token);
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user) {
          await supabase
            .from("profiles")
            .update({ fcm_token: token })
            .eq("id", user.id);
        }
      }

      onMessage(messaging, (payload) => {
        const title =
          payload.notification?.title ||
          payload.data?.title ||
          "Safi Academy";
        const body =
          payload.notification?.body ||
          payload.data?.body ||
          "You have a new notification.";
        const url = payload.data?.url || payload.fcmOptions?.link;

        setToast({ title, body, url });
        setTimeout(() => setToast(null), 7000);
      });
    } catch (err) {
      console.warn("WebPush registration note:", err);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) return;

    if (Notification.permission === "granted") {
      registerAndSyncToken();
      return;
    }

    if (Notification.permission === "default") {
      const dismissedAt = Number(
        localStorage.getItem(DISMISS_STORAGE_KEY) || "0"
      );
      const sevenDays = 7 * 24 * 60 * 60 * 1000;
      if (Date.now() - dismissedAt > sevenDays) {
        const timer = setTimeout(() => setShowPrompt(true), 3500);
        return () => clearTimeout(timer);
      }
    }
  }, [registerAndSyncToken]);

  const handleEnable = async () => {
    setIsEnabling(true);
    try {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        await registerAndSyncToken();
      }
    } finally {
      setIsEnabling(false);
      setShowPrompt(false);
    }
  };

  const handleDismiss = () => {
    localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now()));
    setShowPrompt(false);
  };

  return (
    <>
      {showPrompt && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm rounded-2xl border border-white/10 bg-[#0B0F19]/95 p-4 text-white shadow-2xl backdrop-blur-xl">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-400">
              <Bell size={20} />
            </div>
            <div className="flex-1">
              <p className="text-sm font-bold text-white">
                Enable Live Class & Academy Alerts
              </p>
              <p className="mt-1 text-xs leading-relaxed text-neutral-400">
                Get instant notifications for live sessions, announcements, and
                support replies.
              </p>
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleEnable}
                  disabled={isEnabling}
                  className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-indigo-500 disabled:opacity-60"
                >
                  {isEnabling ? "Enabling..." : "Enable Alerts"}
                </button>
                <button
                  type="button"
                  onClick={handleDismiss}
                  className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-neutral-400 transition hover:text-white"
                >
                  Later
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Close"
              className="text-neutral-500 hover:text-white"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed top-5 right-5 z-50 max-w-sm rounded-2xl border border-indigo-500/30 bg-[#0B0F19]/95 p-4 text-white shadow-2xl backdrop-blur-xl">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Bell size={18} />
            </div>
            <div className="flex-1">
              <p className="text-sm font-bold">{toast.title}</p>
              <p className="mt-0.5 text-xs text-neutral-300">{toast.body}</p>
              {toast.url && (
                <a
                  href={toast.url}
                  className="mt-2 inline-block text-xs font-bold text-indigo-400 hover:text-indigo-300"
                >
                  Open →
                </a>
              )}
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Close notification"
              className="text-neutral-500 hover:text-white"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
