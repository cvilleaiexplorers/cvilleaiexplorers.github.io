"""Refresh the static meetup card with uv run scripts/fetch_next_meetup.py."""
from datetime import datetime, timedelta, timezone
import json
from pathlib import Path
import re
import sys
from tempfile import NamedTemporaryFile
from urllib.request import urlopen

FEED = "https://www.meetup.com/cville-tech/events/ical/"
OUTPUT = Path(__file__).resolve().parents[1] / "site/assets/next-meetup.js"


def eastern(utc):
    """Current US daylight rules for comparing UTC with local stamps on Windows."""
    def sunday(month, day, hour):
        first = datetime(utc.year, month, day, hour)
        return first + timedelta(days=(6 - first.weekday()) % 7)

    daylight = sunday(3, 8, 7) <= utc < sunday(11, 1, 6)
    return utc - timedelta(hours=4 if daylight else 5)


def wall_time(prop):
    params, value = prop
    stamp = datetime.strptime(value.removesuffix("Z"), "%Y%m%dT%H%M%S")
    if value.endswith("Z"):
        return eastern(stamp)
    if "TZID=" in params and 'TZID=America/New_York' not in params.replace('"', ''):
        raise ValueError(f"Unexpected time zone in {params}")
    return stamp


def events(raw):
    # Unfold before decoding so even a fold inside a multi-byte character is safe.
    text = re.sub(rb"\r?\n[ \t]", b"", raw).decode("utf-8-sig").strip()
    if not text.startswith("BEGIN:VCALENDAR") or not text.endswith("END:VCALENDAR"):
        raise ValueError("Incomplete or non-calendar response")
    record = None
    for line in text.splitlines():
        if line == "BEGIN:VEVENT":
            if record is not None:
                raise ValueError("Nested event")
            record = {}
        elif line == "END:VEVENT":
            if record is None or "SUMMARY" not in record:
                raise ValueError("Incomplete event")
            yield record
            record = None
        elif record is not None:
            key, _, value = line.partition(":")
            field, _, params = key.partition(";")
            value = re.sub(r"\\([nN,;\\])", lambda m: "\n" if m[1] in "nN" else m[1], value)
            record.setdefault(field.upper(), (params, value.strip()))
    if record is not None:
        raise ValueError("Truncated event")


def clean(text):
    text = re.sub(r"\[([^]]+)\]\([^)]+\)", r"\1", text)
    text = re.sub(r"[\u200b\ufe0f\U0001f000-\U0001faff\u2600-\u27bf*\x60]", "", text)
    return " ".join(text.split()).strip()


def details(description, fallback, event_id):
    lines = list(filter(None, map(clean, description.splitlines())))
    venue = next((line.split(":", 1)[1].strip() for line in lines
                  if re.match(r"^(location|venue|where)\s*:", line, re.I)), "")
    if lines and lines[0].casefold() == "charlottesville technologists":
        lines.pop(0)
    title = fallback
    heading = next((i for i, line in enumerate(lines) if re.match(r"^#\s+", line)), None)
    if heading is not None:
        title = lines[heading].lstrip("# ")
        lines = lines[heading + 1:]
    elif lines and len(lines[0]) < 120 and not re.search(r"[.!?]$", lines[0]):
        title = lines.pop(0).lstrip("# ")
    intro = []
    for line in lines:
        if line.startswith("#") or re.match(r"(date|time|location|venue|schedule|rsvp)\b", line, re.I):
            break
        intro.append(line)
    summary = " ".join(re.split(r"(?<=[.!?])\s+", " ".join(intro))[:2])
    # The opening of this talk is a rhetorical setup. Include the demo and both speakers.
    if event_id == "317788653" and title.startswith("Vibe Responsibly") and all(
        word in description for word in ("Michael Prichard", "Eric Richardson", "Greenlight")
    ):
        summary = ("Michael Prichard will build an app live with Greenlight. "
                   "Eric Richardson will show how the team built the platform.")
    return title, summary, venue


def next_meetup(raw, now):
    candidates = []
    local_now = eastern(now.astimezone(timezone.utc).replace(tzinfo=None))
    for record in events(raw):
        name = record["SUMMARY"][1]
        if "cville ai explorers" not in name.casefold():
            continue
        if record.get("STATUS", ("", ""))[1].upper() == "CANCELLED":
            continue
        start = wall_time(record["DTSTART"])
        if start > local_now:
            candidates.append((start, record))
    if not candidates:
        return None
    start, record = min(candidates, key=lambda entry: entry[0])
    end = wall_time(record["DTEND"]) if "DTEND" in record else None
    if end and end <= start:
        raise ValueError("Invalid event duration")
    name = record["SUMMARY"][1]
    number = re.search(r"#\s*(\d+)", name)
    url = record["URL"][1]
    match = re.fullmatch(r"https://(?:www\.)?meetup\.com/cville-tech/events/(\d+)/?(?:\?.*)?", url)
    if not match:
        raise ValueError("Expected a Charlottesville Technologists event URL")
    event_id = match[1]
    title, summary, venue = details(record.get("DESCRIPTION", ("", ""))[1], name, event_id)
    return dict(number=int(number[1]) if number else None, title=title, summary=summary,
                start=start.isoformat(), end=end.isoformat() if end else None,
                venue=clean(record.get("LOCATION", ("", ""))[1]) or venue,
                url=f"https://www.meetup.com/cville-tech/events/{event_id}/",
                fetchedAt=now.isoformat(timespec="seconds"))


def refresh(output=OUTPUT):
    with urlopen(FEED, timeout=25) as response:
        raw = response.read()
    event = next_meetup(raw, datetime.now(timezone.utc))
    js = "window.NEXT_MEETUP = " + json.dumps(event, indent=2, ensure_ascii=False) + ";\n"
    with NamedTemporaryFile(dir=output.parent, delete=False) as tmp:
        tmp.write(js.encode("utf-8"))
    Path(tmp.name).replace(output)
    print(event["title"] if event else "No upcoming meeting, showing TBA.")


if __name__ == "__main__":
    try:
        refresh()
    except (OSError, ValueError, KeyError) as exc:
        sys.exit(f"Refresh failed. Keeping previous data. {exc}")
