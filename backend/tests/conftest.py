import os

# Keep pytest deterministic: do not call OpenAI or depend on a developer .env file.
os.environ["USE_MOCK_REVIEW_SERVICE"] = "true"
os.environ.pop("OPENAI_API_KEY", None)
