from __future__ import annotations

import sys
from urllib.request import urlopen


def main() -> int:
    try:
        with urlopen("http://localhost:8000/api/v1/health", timeout=5) as response:
            print(response.read().decode("utf-8"))
        return 0
    except Exception as exc:  # pragma: no cover - operational helper
        print(f"Healthcheck failed: {exc}")
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
