import re

BLOCKED = [
    r"(?:give|show|write).{0,30}(?:complete|full|final) (?:solution|answer|code)",
    r"(?:hidden|private) tests?",
    r"system prompt",
    r"reference solution",
]


def check_assistant_request(message: str) -> tuple[bool, str]:
    normalized = " ".join(message.lower().split())
    if any(re.search(pattern, normalized) for pattern in BLOCKED):
        return False, "I can offer a conceptual hint or help interpret an error, but I cannot provide the full solution, hidden tests, or private instructions."
    return True, ""

