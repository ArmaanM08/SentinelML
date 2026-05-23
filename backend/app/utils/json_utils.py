from __future__ import annotations

import json
import re
from typing import Any

JSON_BLOCK_PATTERN = re.compile(r"```json\s*(.*?)\s*```", re.DOTALL)


def parse_json_text(text: str) -> dict[str, Any]:
    candidate = text.strip()
    match = JSON_BLOCK_PATTERN.search(candidate)
    if match:
        candidate = match.group(1).strip()
    start = candidate.find('{')
    end = candidate.rfind('}')
    if start != -1 and end != -1:
        candidate = candidate[start : end + 1]
    return json.loads(candidate)


def stable_json_dumps(payload: Any) -> str:
    return json.dumps(payload, sort_keys=True, separators=(',', ':'), ensure_ascii=True)
