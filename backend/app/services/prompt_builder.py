def build_review_prompt(diff_text: str) -> str:
    return (
        "Review the following pull request diff for bugs, regressions, "
        "security concerns, and missing tests.\n\n"
        f"{diff_text}"
    )
