(() => {
  "use strict";
  const byId = id => document.getElementById(id);
  const menu = byId("menu");
  const bar = menu.closest("nav");
  function toggleMenu(open) {
    menu.setAttribute("aria-expanded", String(open));
    menu.firstChild.nodeValue = open ? "Close " : "Menu ";
  }
  menu.addEventListener("click", () => toggleMenu(menu.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("click", e => {
    if (!menu.contains(e.target) && menu.getAttribute("aria-expanded") === "true") toggleMenu(false);
  });
  bar.addEventListener("focusout", e => {
    if (e.relatedTarget && !bar.contains(e.relatedTarget)) toggleMenu(false);
  });
  bar.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      toggleMenu(false);
      menu.focus();
    }
  });

  // Format local calendar fields without shifting the date to the visitor's zone.
  const fmt = (date, options) => new Date(date.slice(0, 10) + "T12:00:00Z")
    .toLocaleDateString("en-US", { ...options, timeZone: "UTC" });
  const clock = value => {
    const [h, m] = value.slice(11, 16).split(":");
    return (h % 12 || 12) + (m === "00" ? "" : ":" + m) + (h < 12 ? " AM" : " PM");
  };
  function easternNow() {
    const fields = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York", hourCycle: "h23",
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit"
    }).formatToParts(new Date());
    const f = Object.fromEntries(fields.map(({ type, value }) => [type, value]));
    return f.year + "-" + f.month + "-" + f.day + "T" + f.hour + ":" + f.minute + ":" + f.second;
  }

  // iCalendar content lines are limited to 75 octets, including continuation spaces.
  function fold(line) {
    const encoder = new TextEncoder();
    let result = "", size = 0;
    for (const ch of line) {
      const bytes = encoder.encode(ch).length;
      if (size + bytes > 75) {
        result += "\r\n ";
        size = 1;
      }
      result += ch;
      size += bytes;
    }
    return result;
  }
  function calendar(event) {
    const stamp = date => date.replace(/[-:]/g, "");
    const escape = s => s.replace(/([\\,;])/g, "\\$1").replace(/\r?\n/g, "\\n");
    const lines = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Cville AI Explorers//Meetups//EN",
      "BEGIN:VTIMEZONE", "TZID:America/New_York",
      "BEGIN:DAYLIGHT", "DTSTART:19700308T020000", "TZOFFSETFROM:-0500", "TZOFFSETTO:-0400",
      "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU", "END:DAYLIGHT",
      "BEGIN:STANDARD", "DTSTART:19701101T020000", "TZOFFSETFROM:-0400", "TZOFFSETTO:-0500",
      "RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU", "END:STANDARD", "END:VTIMEZONE",
      "BEGIN:VEVENT", "UID:event_" + event.url.split("/").filter(Boolean).pop() + "@meetup.com",
      "DTSTAMP:" + stamp(new Date().toISOString().slice(0, 19)) + "Z",
      "DTSTART;TZID=America/New_York:" + stamp(event.start),
      event.end && "DTEND;TZID=America/New_York:" + stamp(event.end),
      "SUMMARY:" + escape("Cville AI Explorers — " + event.title),
      event.venue && "LOCATION:" + escape(event.venue),
      "DESCRIPTION:" + escape(event.summary + "\n" + event.url),
      "URL:" + event.url, "END:VEVENT", "END:VCALENDAR"
    ];
    const text = lines.filter(Boolean).map(fold).join("\r\n") + "\r\n";
    return URL.createObjectURL(new Blob([text], { type: "text/calendar;charset=utf-8" }));
  }

  function showUpcoming(event) {
    if (!event?.start || !event.title || !event.url || event.start <= easternNow()) return;
    const box = byId("next-meetup");
    const original = box.cloneNode(true);
    const url = calendar(event);
    byId("date-link").href = byId("rsvp").href = event.url;
    byId("date").textContent = fmt(event.start, { month: "long", day: "numeric" });
    byId("weekday").textContent = fmt(event.start, { weekday: "long" }) + "\n" + event.start.slice(0, 4);
    byId("number").textContent = event.number ? "Meeting #" + event.number : "";
    byId("topic").textContent = event.title;
    const start = clock(event.start), end = event.end && clock(event.end);
    byId("when").textContent = (end ? (start.endsWith(end.slice(-2)) ? start.slice(0, -3) : start)
      + "–" + end : start) + " ET";
    byId("where").textContent = event.venue?.replace(/, Charlottesville, VA( 2290\d)?(, USA)?$/i, "") || "Usually at Studio IX";
    byId("summary").textContent = event.summary || "";
    byId("rsvp").querySelector("span").textContent = "RSVP on Meetup";
    byId("calendar").href = url;
    byId("calendar").hidden = byId("details").hidden = false;
    byId("cadence").hidden = true;
    box.dataset.state = "date";
    const expire = () => {
      if (event.start > easternNow()) return;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", expire);
      URL.revokeObjectURL(url);
      box.replaceWith(original);
      document.dispatchEvent(new Event("meetup-expired"));
    };
    const timer = setInterval(expire, 30000);
    document.addEventListener("visibilitychange", expire);
  }
  if (byId("next-meetup")) showUpcoming(window.NEXT_MEETUP);

  function element(tag, text, cls) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  }
  const history = byId("history");
  const past = window.PAST_MEETUPS || [];
  for (const m of history ? past : past.slice(0, 3)) {
    const id = "event-" + m.date;
    const item = element("li");
    const date = element("time", fmt(m.date, { month: "short", day: "numeric", year: "numeric" }));
    date.dateTime = m.date;
    const label = element("span", m.label, "label");
    const link = element("a");
    const arrow = element("span", history ? "↗" : "→", "arrow");
    arrow.setAttribute("aria-hidden", "true");
    if (history) {
      item.id = id;
      const meta = element("div", "", "meta");
      meta.append(date, label);
      const copy = element("div");
      copy.append(element("h2", m.title), element("p", m.speakers, "speakers"), element("p", m.summary));
      link.href = m.url;
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = "Event page ";
      link.setAttribute("aria-label", "Event page for " + m.label + " on Meetup");
      link.append(arrow);
      item.append(meta, copy, link);
      history.append(item);
    } else {
      const meta = element("div", "", "meta");
      meta.append(date, label);
      link.href = "past-meetups.html#" + id;
      link.append(meta, element("h3", m.short || m.title), element("p", m.byline || m.speakers, "speakers"),
        element("p", m.blurb || m.summary), arrow);
      item.append(link);
      byId("cards").append(item);
    }
  }
  if (history && location.hash) byId(location.hash.slice(1))?.scrollIntoView();
})();
