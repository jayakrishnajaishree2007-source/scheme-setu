"use client";

import { useState } from "react";
import { usePortal } from "@/context/PortalContext";
import { Breadcrumb } from "@/components/portal/Breadcrumb";
import { PageHeader } from "@/components/portal/PageHeader";

export default function NotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = usePortal();
  const [filter, setFilter] = useState<"all" | "unread" | "read">("all");

  const filtered = notifications.filter((n) => {
    if (filter === "unread") return !n.read;
    if (filter === "read") return n.read;
    return true;
  });

  return (
    <div>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Student", href: "/student" },
          { label: "Notifications" },
        ]}
      />
      <PageHeader
        title="Notifications"
        subtitle={`${notifications.filter((n) => !n.read).length} unread notifications (demo).`}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex gap-1">
          {[
            { id: "all", label: `All (${notifications.length})` },
            { id: "unread", label: `Unread (${notifications.filter((n) => !n.read).length})` },
            { id: "read", label: `Read (${notifications.filter((n) => n.read).length})` },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setFilter(t.id as "all" | "unread" | "read")}
              className={`nsp-tab ${filter === t.id ? "active" : ""}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <button onClick={markAllNotificationsRead} className="nsp-btn nsp-btn-secondary !py-1 !px-2 !text-[11px]">
          Mark all as read
        </button>
      </div>

      <section className="nsp-card">
        <div className="nsp-card-header">All Notifications</div>
        <ul className="divide-y divide-slate-200">
          {filtered.length === 0 ? (
            <li className="p-6 text-center text-slate-500 text-[12.5px]">No notifications.</li>
          ) : (
            filtered.map((n) => (
              <li
                key={n.id}
                onClick={() => markNotificationRead(n.id)}
                className={`px-3 py-2.5 flex items-start gap-3 cursor-pointer hover:bg-slate-50 ${
                  n.read ? "bg-white" : "bg-[#f0f7ff]"
                }`}
              >
                <span
                  className={`mt-1.5 w-2.5 h-2.5 rounded-full shrink-0 ${
                    n.read ? "bg-slate-300" : "bg-[#1d4ed8]"
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className={`text-[12.5px] font-semibold ${n.read ? "text-slate-700" : "text-[#1e3a8a]"}`}>
                      {n.title}
                    </div>
                    <span
                      className={`nsp-status ${
                        n.type === "success"
                          ? "nsp-status-success"
                          : n.type === "warning"
                            ? "nsp-status-pending"
                            : n.type === "error"
                              ? "nsp-status-error"
                              : "nsp-status-info"
                      }`}
                    >
                      {n.type}
                    </span>
                  </div>
                  <div className="text-[12px] text-slate-600 mt-0.5">{n.message}</div>
                  <div className="text-[10.5px] text-slate-400 mt-0.5">{n.time}</div>
                </div>
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}
