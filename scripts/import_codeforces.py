"""Build a local snapshot from the official public Codeforces API."""

import json
from pathlib import Path
from urllib.request import Request, urlopen

API = "https://codeforces.com/api/problemset.problems"
OUTPUT = Path(__file__).resolve().parents[1] / "public" / "codeforces.json"


def extract(payload):
    if payload.get("status") != "OK":
        raise ValueError(payload.get("comment", "Codeforces API returned an error"))
    records = []
    for task in payload["result"]["problems"]:
        contest, index, rating = (task.get(key) for key in ("contestId", "index", "rating"))
        tags = task.get("tags", [])
        if task.get("type") != "PROGRAMMING" or not (contest and index and rating) or "*special" in tags:
            continue
        records.append({
            "id": f"{contest}{index}",
            "title": task["name"],
            "rating": rating,
            "tags": tags,
            "url": f"https://codeforces.com/problemset/problem/{contest}/{index}?locale=ru",
        })
    return sorted(records, key=lambda task: (task["rating"], task["id"]))


def main():
    request = Request(API, headers={"User-Agent": "Olimp/1.0 (local training catalog)"})
    with urlopen(request, timeout=30) as response:
        records = extract(json.load(response))
    if not records:
        raise ValueError("Codeforces API returned no rated programming tasks")
    temporary = OUTPUT.with_suffix(".tmp")
    temporary.write_text(json.dumps(records, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    temporary.replace(OUTPUT)
    print(f"Codeforces: {len(records)} задач → {OUTPUT}")


if __name__ == "__main__":
    main()
