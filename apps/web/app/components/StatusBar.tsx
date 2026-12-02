"use client";

import { useEffect, useState } from "react";
import { statusBar } from "../../lib/content";

/**
 * Thin technical status strip with registration-mark corners and a live
 * local clock. The clock only appears once it has a real value, so without
 * JS the line still reads cleanly (no "--:--").
 */
function useGuadalajaraTime() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Mexico_City",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);
  return time;
}

export function StatusBar() {
  const time = useGuadalajaraTime();

  return (
    <div className="statusbar">
      <div className="container-x">
        <div className="statusbar-inner reg">
          <span className="reg-mark reg-tl" aria-hidden />
          <span className="reg-mark reg-tr" aria-hidden />
          <span className="reg-mark reg-bl" aria-hidden />
          <span className="reg-mark reg-br" aria-hidden />
          <span>
            {statusBar.location} <span className="statusbar-sep">·</span>{" "}
            {time ? (
              <>
                <time>{time}</time> <span className="statusbar-sep">·</span>{" "}
              </>
            ) : null}
            {statusBar.zone}
          </span>
          <span className="statusbar-now">{statusBar.now}</span>
        </div>
      </div>
    </div>
  );
}
