# Architecture

The project is split into a frontend client and a backend API.

```mermaid
flowchart LR
  Frontend[Frontend App] --> ApiClient[API Client]
  ApiClient --> Backend[FastAPI Backend]
  Backend --> ReviewService[AI Review Service]
  ReviewService --> PromptBuilder[Prompt Builder]
  ReviewService --> AIProvider[AI Provider]
  ReviewService --> ResponseParser[Response Parser]
```

## Frontend

The frontend owns user input, API calls, and rendering review results. Shared
review-related TypeScript types live in `frontend/types`.

## Backend

The backend owns configuration, API routes, AI provider integration, prompt
construction, and response parsing. External credentials should never be exposed
to the frontend.

## Service Boundaries

- `prompt_builder.py` turns diff input into review instructions.
- `ai_review_service.py` coordinates prompt creation, provider calls, and
  parsing.
- `response_parser.py` converts raw AI output into structured review data.
