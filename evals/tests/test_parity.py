from evals.runner.config_loader import load_generation_config, load_models_config
from evals.runner.openai_call import PRODUCTION_INSTRUCTIONS, build_parse_kwargs


def test_generation_instructions_match_production() -> None:
    config = load_generation_config()
    assert config.instructions.strip() == PRODUCTION_INSTRUCTIONS


def test_parse_kwargs_include_reasoning_and_schema() -> None:
    config = load_generation_config()
    kwargs = build_parse_kwargs(config, "gpt-5.6-sol", "prompt text")
    assert kwargs["model"] == "gpt-5.6-sol"
    assert kwargs["instructions"] == PRODUCTION_INSTRUCTIONS
    assert kwargs["input"] == "prompt text"
    assert kwargs["text_format"].__name__ == "ReviewResponse"
    assert kwargs["reasoning"] == {"effort": "medium"}
    assert config.api_method == "responses.parse"
    assert config.timeout_seconds == 30


def test_modern_model_slate_has_five_models() -> None:
    models = load_models_config()
    ids = [m.id for m in models.models]
    assert ids == [
        "gpt-5.6-sol",
        "gpt-5.6-terra",
        "gpt-5.6-luna",
        "gpt-5.4-mini",
        "gpt-5.3-codex",
    ]
    for model in models.models:
        assert model.pricing.cached_input_usd_per_1m < model.pricing.input_usd_per_1m
