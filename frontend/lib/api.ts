const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export type ReviewType =
  | "general"
  | "bug_risk"
  | "security"
  | "readability"
  | "test_coverage";

export type ReviewRequest = {
  diff: string;
  reviewType: ReviewType;
};

export type ReviewIssue = {
  title: string;
  severity: "Low" | "Medium" | "High";
  category: string;
  area: string;
  explanation: string;
  suggested_fix: string;
};

export type ReviewResponse = {
  summary: string;
  issues: ReviewIssue[];
};

type ValidationErrorDetail = {
  msg?: string;
};

type ErrorResponse = {
  detail?: string | ValidationErrorDetail[];
};

export class ReviewApiError extends Error {
  constructor(
    message: string,
    readonly kind: "validation" | "network" | "server",
  ) {
    super(message);
  }
}

export async function getHealth(): Promise<{ status: string }> {
  const response = await fetch(`${API_BASE_URL}/health`);

  if (!response.ok) {
    throw new Error(`Health check failed with status ${response.status}`);
  }

  return response.json();
}

export async function submitReview({
  diff,
  reviewType,
}: ReviewRequest): Promise<ReviewResponse> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}/reviews`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        diff,
        review_type: reviewType,
      }),
    });
  } catch {
    throw new ReviewApiError(
      "The review service is temporarily unavailable. Please try again.",
      "network",
    );
  }

  if (response.ok) {
    return response.json();
  }

  if (response.status === 422) {
    throw new ReviewApiError(await getValidationMessage(response), "validation");
  }

  throw new ReviewApiError(
    "The review service is temporarily unavailable. Please try again.",
    "server",
  );
}

async function getValidationMessage(response: Response): Promise<string> {
  const fallback = "Review request is invalid. Check the diff and review type.";

  try {
    const body = (await response.json()) as ErrorResponse;

    if (typeof body.detail === "string") {
      return toFriendlyValidationMessage(body.detail);
    }

    const firstMessage = body.detail?.find((detail) => detail.msg)?.msg;
    return firstMessage ? toFriendlyValidationMessage(firstMessage) : fallback;
  } catch {
    return fallback;
  }
}

function toFriendlyValidationMessage(message: string): string {
  const normalizedMessage = message.toLowerCase();

  if (normalizedMessage.includes("diff is too large")) {
    return "That diff is too large. Please paste a smaller change set.";
  }

  if (
    normalizedMessage.includes("diff cannot be empty") ||
    normalizedMessage.includes("whitespace-only")
  ) {
    return "Please paste a Git diff before requesting a review.";
  }

  return "Review request is invalid. Check the diff and review type.";
}
