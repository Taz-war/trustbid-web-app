"use client";

import { Calendar, Download } from "lucide-react";

interface CalendarExportProps {
  title: string;
  dueDateIso: string;
  description?: string;
  location?: string;
}

function toIcsDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "20261231T170000Z";
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

export function CalendarExport({ title, dueDateIso, description = "", location = "" }: CalendarExportProps) {
  const start = toIcsDate(dueDateIso);
  const googleUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
    `RFP Due: ${title}`
  )}&dates=${start}/${start}&details=${encodeURIComponent(description)}&location=${encodeURIComponent(
    location
  )}`;

  const handleDownloadIcs = () => {
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//TrustedBid//RFP Due Date//EN",
      "BEGIN:VEVENT",
      `UID:${crypto.randomUUID()}@trustedbid.app`,
      `DTSTAMP:${toIcsDate(new Date().toISOString())}`,
      `DTSTART:${start}`,
      `DTEND:${start}`,
      `SUMMARY:RFP Due: ${title}`,
      `LOCATION:${location}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rfp-due-date.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <a
        href={googleUrl}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
      >
        <Calendar className="h-3.5 w-3.5" />
        Google Calendar
      </a>
      <button
        type="button"
        onClick={handleDownloadIcs}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
      >
        <Download className="h-3.5 w-3.5" />
        Download .ics (Outlook / Apple)
      </button>
    </div>
  );
}
