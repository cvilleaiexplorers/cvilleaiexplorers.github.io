"""Offline checks. Run with uv run scripts/test_fetch_next_meetup.py."""
from datetime import datetime, timezone
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch
from io import BytesIO

import fetch_next_meetup as fetch

NOW = datetime(2026, 12, 14, 12, tzinfo=timezone.utc)


def entry(number, day, title="Cville AI Explorers", status="CONFIRMED"):
    return f"""BEGIN:VEVENT
SUMMARY:{title} - Meeting #{number}
DTSTART;TZID=America/New_York:{day}T180000
DTEND;TZID=America/New_York:{day}T200000
DESCRIPTION:Charlottesville Technologists\\n# Building
  tools\\n\\nIt’s hands-on\\, too. Come along! A third sentence.\\n* **Location:** Studio IX
URL;VALUE=URI:https://www.meetup.com/cville-tech/events/{number}/
STATUS:{status}
END:VEVENT
"""


def feed(*entries):
    return ("BEGIN:VCALENDAR\nVERSION:2.0\n" + "".join(entries) + "END:VCALENDAR\n").encode()


class RefreshTests(unittest.TestCase):
    def test_filters_and_orders(self):
        data = feed(entry(4, "20270101"), entry(2, "20261222", status="CANCELLED"),
                    entry(8, "20261216", "First Wednesdays"), entry(1, "20261005"),
                    entry(3, "20261224", "Cville AI Explorers + Data Science"))
        event = fetch.next_meetup(data, NOW)
        self.assertEqual(event["number"], 3)
        self.assertEqual(event["title"], "Building tools")
        self.assertEqual(event["summary"], "It’s hands-on, too. Come along!")
        self.assertEqual(event["venue"], "Studio IX")
        self.assertEqual(event["start"], "2026-12-24T18:00:00")
        self.assertEqual(event["end"], "2026-12-24T20:00:00")

    def test_unfold_before_utf8(self):
        raw = feed(entry(1, "20270202")).replace(b"\xe2\x80\x99", b"\xe2\r\n \x80\x99")
        self.assertIn("It’s", fetch.next_meetup(raw, NOW)["summary"])

    def test_start_boundary(self):
        for month, hour in [(1, 23), (7, 22)]:
            data = feed(entry(1, f"2027{month:02d}27"))
            start = datetime(2027, month, 27, hour, tzinfo=timezone.utc)
            self.assertIsNone(fetch.next_meetup(data, start))
            self.assertIsNotNone(fetch.next_meetup(data, start.replace(hour=hour-1)))

    def test_location_field_wins(self):
        raw = feed(entry(1, "20270201").replace("STATUS:", "LOCATION:Vault Virginia\\, Cville\nSTATUS:"))
        self.assertEqual(fetch.next_meetup(raw, NOW)["venue"], "Vault Virginia, Cville")

    def test_empty_is_tba(self):
        self.assertIsNone(fetch.next_meetup(feed(), NOW))

    def test_bad_link(self):
        with self.assertRaises(ValueError):
            fetch.next_meetup(feed(entry(1, "20270101")).replace(b"https:", b"javascript:"), NOW)

    def test_failed_refresh_preserves_last_file(self):
        with TemporaryDirectory() as tmp:
            dest = Path(tmp) / "next-meetup.js"
            dest.write_bytes(b"last good file")
            for bad in [b"<html>Log in</html>", feed(entry(1, "20270101"))[:-16]]:
                with patch.object(fetch, "urlopen", return_value=BytesIO(bad)):
                    with self.assertRaises(ValueError):
                        fetch.refresh(dest)
                self.assertEqual(dest.read_bytes(), b"last good file")


if __name__ == "__main__":
    unittest.main()
