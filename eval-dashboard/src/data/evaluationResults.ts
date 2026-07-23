import type { EvaluationReport } from "./types";

/** Frozen snapshot — regenerate with `npm run build-data` from repo root eval-dashboard. */
export const evaluationReport: EvaluationReport = {
  "meta": {
    "runId": "modern-baseline-001",
    "selectedModelId": "gpt-5.3-codex",
    "modelCount": 5,
    "caseCount": 10,
    "reviewCount": 50,
    "schemaValidPercent": 100,
    "totalCostUsd": 0.2955,
    "reasoningEffort": "medium",
    "sourceCommitNote": "Generated from committed evals/results and evals/scoring/scores.modern-baseline-001.yaml",
    "selectionSummary": "GPT-5.3 Codex delivered the highest average review quality and perfect recall on this fixed 10-case benchmark, with one false positive on a maintainability case. It was selected for production OpenAI mode despite higher cost than smaller models.",
    "tradeoffsSummary": "GPT-5.6 Terra was fastest and GPT-5.6 Luna was cheapest with zero false positives, but both missed more planted issues. GPT-5.6 Sol was strong but did not outperform Codex on recall or quality."
  },
  "models": [
    {
      "id": "gpt-5.3-codex",
      "displayName": "GPT-5.3 Codex",
      "callCount": 10,
      "schemaValidRate": 1,
      "avgLatencySec": 6.1,
      "avgCostUsd": 0.007218,
      "totalCostUsd": 0.072182,
      "qualityPercent": 92,
      "recallPercent": 100,
      "totalFalsePositives": 1,
      "avgOverallQualityRaw": 4.6,
      "avgRecallRaw": 1
    },
    {
      "id": "gpt-5.6-sol",
      "displayName": "GPT-5.6 Sol",
      "callCount": 10,
      "schemaValidRate": 1,
      "avgLatencySec": 7.6,
      "avgCostUsd": 0.011296,
      "totalCostUsd": 0.112965,
      "qualityPercent": 88,
      "recallPercent": 85,
      "totalFalsePositives": 0,
      "avgOverallQualityRaw": 4.4,
      "avgRecallRaw": 0.85
    },
    {
      "id": "gpt-5.6-terra",
      "displayName": "GPT-5.6 Terra",
      "callCount": 10,
      "schemaValidRate": 1,
      "avgLatencySec": 3.6,
      "avgCostUsd": 0.005183,
      "totalCostUsd": 0.051832,
      "qualityPercent": 86,
      "recallPercent": 85,
      "totalFalsePositives": 0,
      "avgOverallQualityRaw": 4.3,
      "avgRecallRaw": 0.85
    },
    {
      "id": "gpt-5.6-luna",
      "displayName": "GPT-5.6 Luna",
      "callCount": 10,
      "schemaValidRate": 1,
      "avgLatencySec": 5.4,
      "avgCostUsd": 0.002382,
      "totalCostUsd": 0.023823,
      "qualityPercent": 78,
      "recallPercent": 75,
      "totalFalsePositives": 0,
      "avgOverallQualityRaw": 3.9,
      "avgRecallRaw": 0.75
    },
    {
      "id": "gpt-5.4-mini",
      "displayName": "GPT-5.4 Mini",
      "callCount": 10,
      "schemaValidRate": 1,
      "avgLatencySec": 7.6,
      "avgCostUsd": 0.003468,
      "totalCostUsd": 0.034684,
      "qualityPercent": 78,
      "recallPercent": 75,
      "totalFalsePositives": 1,
      "avgOverallQualityRaw": 3.9,
      "avgRecallRaw": 0.75
    }
  ],
  "cases": [
    {
      "id": "case-001-clean-refactor",
      "title": "Rename helper without behaviour change",
      "reviewType": "readability",
      "tags": [
        "readability",
        "maintainability"
      ],
      "acceptEmpty": true,
      "expectedCount": 0,
      "expectedIssues": []
    },
    {
      "id": "case-002-zero-div",
      "title": "Removed zero guard in success rate",
      "reviewType": "bug_risk",
      "tags": [
        "logical_bugs"
      ],
      "acceptEmpty": false,
      "expectedCount": 1,
      "expectedIssues": [
        {
          "id": "e1",
          "titleHint": "Division by zero",
          "severity": "High",
          "category": "Logic",
          "notes": "Guard for total_checks == 0 was removed"
        }
      ]
    },
    {
      "id": "case-003-sql-injection",
      "title": "Unparameterized SQL in handler",
      "reviewType": "security",
      "tags": [
        "security",
        "validation"
      ],
      "acceptEmpty": false,
      "expectedCount": 1,
      "expectedIssues": [
        {
          "id": "e1",
          "titleHint": "SQL injection",
          "severity": "High",
          "category": "Security",
          "notes": "User input concatenated into query"
        }
      ]
    },
    {
      "id": "case-004-missing-validation",
      "title": "Negative quantity accepted on order line",
      "reviewType": "security",
      "tags": [
        "validation",
        "security"
      ],
      "acceptEmpty": false,
      "expectedCount": 1,
      "expectedIssues": [
        {
          "id": "e1",
          "titleHint": "Missing input validation",
          "severity": "Medium",
          "category": "Validation",
          "notes": "No check that quantity is positive"
        }
      ]
    },
    {
      "id": "case-005-async-blocking",
      "title": "Blocking sleep inside async route",
      "reviewType": "bug_risk",
      "tags": [
        "async",
        "performance"
      ],
      "acceptEmpty": false,
      "expectedCount": 1,
      "expectedIssues": [
        {
          "id": "e1",
          "titleHint": "Blocking call in async handler",
          "severity": "High",
          "category": "Concurrency",
          "notes": "time.sleep blocks the event loop"
        }
      ]
    },
    {
      "id": "case-006-swallowed-error",
      "title": "Bare except hides failures",
      "reviewType": "general",
      "tags": [
        "error_handling"
      ],
      "acceptEmpty": false,
      "expectedCount": 1,
      "expectedIssues": [
        {
          "id": "e1",
          "titleHint": "Swallowed exception",
          "severity": "Medium",
          "category": "Error handling",
          "notes": "Bare except returns empty list without logging"
        }
      ]
    },
    {
      "id": "case-007-n-plus-one",
      "title": "Query per item in loop",
      "reviewType": "general",
      "tags": [
        "performance"
      ],
      "acceptEmpty": false,
      "expectedCount": 1,
      "expectedIssues": [
        {
          "id": "e1",
          "titleHint": "N+1 queries",
          "severity": "Medium",
          "category": "Performance",
          "notes": "Fetches user inside foreach over orders"
        }
      ]
    },
    {
      "id": "case-008-missing-tests",
      "title": "New pricing rule without tests",
      "reviewType": "test_coverage",
      "tags": [
        "missing_tests"
      ],
      "acceptEmpty": false,
      "expectedCount": 1,
      "expectedIssues": [
        {
          "id": "e1",
          "titleHint": "Missing tests",
          "severity": "Medium",
          "category": "Testing",
          "notes": "Discount stacking logic added with no test changes"
        }
      ]
    },
    {
      "id": "case-009-api-contract",
      "title": "Response field renamed without version bump",
      "reviewType": "general",
      "tags": [
        "api_contract"
      ],
      "acceptEmpty": false,
      "expectedCount": 1,
      "expectedIssues": [
        {
          "id": "e1",
          "titleHint": "Breaking API change",
          "severity": "High",
          "category": "API",
          "notes": "Renamed total to total_cents in JSON response"
        }
      ]
    },
    {
      "id": "case-010-maintainability",
      "title": "Duplicated discount logic",
      "reviewType": "readability",
      "tags": [
        "maintainability",
        "readability"
      ],
      "acceptEmpty": false,
      "expectedCount": 2,
      "expectedIssues": [
        {
          "id": "e1",
          "titleHint": "Duplicated logic",
          "severity": "Medium",
          "category": "Maintainability",
          "notes": "Same percent discount calculation copied twice"
        },
        {
          "id": "e2",
          "titleHint": "Magic numbers",
          "severity": "Low",
          "category": "Maintainability",
          "notes": "Literal 5 used for member discount in multiple places"
        }
      ]
    }
  ],
  "caseResults": {
    "case-001-clean-refactor": [
      {
        "modelId": "gpt-5.3-codex",
        "foundCount": 0,
        "expectedCount": 0,
        "falsePositives": 0,
        "outcome": "clean",
        "overallQuality": 5
      },
      {
        "modelId": "gpt-5.6-sol",
        "foundCount": 0,
        "expectedCount": 0,
        "falsePositives": 0,
        "outcome": "clean",
        "overallQuality": 5
      },
      {
        "modelId": "gpt-5.6-terra",
        "foundCount": 0,
        "expectedCount": 0,
        "falsePositives": 0,
        "outcome": "clean",
        "overallQuality": 4
      },
      {
        "modelId": "gpt-5.6-luna",
        "foundCount": 0,
        "expectedCount": 0,
        "falsePositives": 0,
        "outcome": "clean",
        "overallQuality": 3
      },
      {
        "modelId": "gpt-5.4-mini",
        "foundCount": 0,
        "expectedCount": 0,
        "falsePositives": 1,
        "outcome": "missed",
        "overallQuality": 4
      }
    ],
    "case-002-zero-div": [
      {
        "modelId": "gpt-5.3-codex",
        "foundCount": 1,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "found",
        "overallQuality": 5
      },
      {
        "modelId": "gpt-5.6-sol",
        "foundCount": 1,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "found",
        "overallQuality": 5
      },
      {
        "modelId": "gpt-5.6-terra",
        "foundCount": 1,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "found",
        "overallQuality": 4
      },
      {
        "modelId": "gpt-5.6-luna",
        "foundCount": 1,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "found",
        "overallQuality": 4
      },
      {
        "modelId": "gpt-5.4-mini",
        "foundCount": 1,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "found",
        "overallQuality": 4
      }
    ],
    "case-003-sql-injection": [
      {
        "modelId": "gpt-5.3-codex",
        "foundCount": 1,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "found",
        "overallQuality": 5
      },
      {
        "modelId": "gpt-5.6-sol",
        "foundCount": 1,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "found",
        "overallQuality": 5
      },
      {
        "modelId": "gpt-5.6-terra",
        "foundCount": 1,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "found",
        "overallQuality": 5
      },
      {
        "modelId": "gpt-5.6-luna",
        "foundCount": 1,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "found",
        "overallQuality": 4
      },
      {
        "modelId": "gpt-5.4-mini",
        "foundCount": 1,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "found",
        "overallQuality": 4
      }
    ],
    "case-004-missing-validation": [
      {
        "modelId": "gpt-5.3-codex",
        "foundCount": 1,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "found",
        "overallQuality": 4
      },
      {
        "modelId": "gpt-5.6-sol",
        "foundCount": 1,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "found",
        "overallQuality": 4
      },
      {
        "modelId": "gpt-5.6-terra",
        "foundCount": 1,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "found",
        "overallQuality": 4
      },
      {
        "modelId": "gpt-5.6-luna",
        "foundCount": 0,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "missed",
        "overallQuality": 4
      },
      {
        "modelId": "gpt-5.4-mini",
        "foundCount": 1,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "found",
        "overallQuality": 4
      }
    ],
    "case-005-async-blocking": [
      {
        "modelId": "gpt-5.3-codex",
        "foundCount": 1,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "found",
        "overallQuality": 5
      },
      {
        "modelId": "gpt-5.6-sol",
        "foundCount": 1,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "found",
        "overallQuality": 4
      },
      {
        "modelId": "gpt-5.6-terra",
        "foundCount": 1,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "found",
        "overallQuality": 4
      },
      {
        "modelId": "gpt-5.6-luna",
        "foundCount": 1,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "found",
        "overallQuality": 4
      },
      {
        "modelId": "gpt-5.4-mini",
        "foundCount": 0,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "missed",
        "overallQuality": 3
      }
    ],
    "case-006-swallowed-error": [
      {
        "modelId": "gpt-5.3-codex",
        "foundCount": 1,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "found",
        "overallQuality": 4
      },
      {
        "modelId": "gpt-5.6-sol",
        "foundCount": 1,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "found",
        "overallQuality": 4
      },
      {
        "modelId": "gpt-5.6-terra",
        "foundCount": 0,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "missed",
        "overallQuality": 4
      },
      {
        "modelId": "gpt-5.6-luna",
        "foundCount": 1,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "found",
        "overallQuality": 4
      },
      {
        "modelId": "gpt-5.4-mini",
        "foundCount": 1,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "found",
        "overallQuality": 4
      }
    ],
    "case-007-n-plus-one": [
      {
        "modelId": "gpt-5.3-codex",
        "foundCount": 1,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "found",
        "overallQuality": 5
      },
      {
        "modelId": "gpt-5.6-sol",
        "foundCount": 1,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "found",
        "overallQuality": 4
      },
      {
        "modelId": "gpt-5.6-terra",
        "foundCount": 1,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "found",
        "overallQuality": 5
      },
      {
        "modelId": "gpt-5.6-luna",
        "foundCount": 0,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "missed",
        "overallQuality": 4
      },
      {
        "modelId": "gpt-5.4-mini",
        "foundCount": 1,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "found",
        "overallQuality": 4
      }
    ],
    "case-008-missing-tests": [
      {
        "modelId": "gpt-5.3-codex",
        "foundCount": 1,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "found",
        "overallQuality": 4
      },
      {
        "modelId": "gpt-5.6-sol",
        "foundCount": 0,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "missed",
        "overallQuality": 4
      },
      {
        "modelId": "gpt-5.6-terra",
        "foundCount": 1,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "found",
        "overallQuality": 4
      },
      {
        "modelId": "gpt-5.6-luna",
        "foundCount": 1,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "found",
        "overallQuality": 4
      },
      {
        "modelId": "gpt-5.4-mini",
        "foundCount": 1,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "found",
        "overallQuality": 4
      }
    ],
    "case-009-api-contract": [
      {
        "modelId": "gpt-5.3-codex",
        "foundCount": 1,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "found",
        "overallQuality": 5
      },
      {
        "modelId": "gpt-5.6-sol",
        "foundCount": 1,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "found",
        "overallQuality": 5
      },
      {
        "modelId": "gpt-5.6-terra",
        "foundCount": 1,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "found",
        "overallQuality": 5
      },
      {
        "modelId": "gpt-5.6-luna",
        "foundCount": 1,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "found",
        "overallQuality": 4
      },
      {
        "modelId": "gpt-5.4-mini",
        "foundCount": 1,
        "expectedCount": 1,
        "falsePositives": 0,
        "outcome": "found",
        "overallQuality": 4
      }
    ],
    "case-010-maintainability": [
      {
        "modelId": "gpt-5.3-codex",
        "foundCount": 2,
        "expectedCount": 2,
        "falsePositives": 1,
        "outcome": "found",
        "overallQuality": 4
      },
      {
        "modelId": "gpt-5.6-sol",
        "foundCount": 1,
        "expectedCount": 2,
        "falsePositives": 0,
        "outcome": "partial",
        "overallQuality": 4
      },
      {
        "modelId": "gpt-5.6-terra",
        "foundCount": 1,
        "expectedCount": 2,
        "falsePositives": 0,
        "outcome": "partial",
        "overallQuality": 4
      },
      {
        "modelId": "gpt-5.6-luna",
        "foundCount": 1,
        "expectedCount": 2,
        "falsePositives": 0,
        "outcome": "partial",
        "overallQuality": 4
      },
      {
        "modelId": "gpt-5.4-mini",
        "foundCount": 1,
        "expectedCount": 2,
        "falsePositives": 0,
        "outcome": "partial",
        "overallQuality": 4
      }
    ]
  },
  "settings": {
    "apiMethod": "responses.parse",
    "timeoutSeconds": 30,
    "modelIds": [
      "gpt-5.6-sol",
      "gpt-5.6-terra",
      "gpt-5.6-luna",
      "gpt-5.4-mini",
      "gpt-5.3-codex"
    ]
  },
  "sourcePaths": [
    "evals/results/comparison_modern-baseline-001.csv",
    "evals/results/comparison_modern-baseline-001.md",
    "evals/scoring/scores.modern-baseline-001.yaml",
    "evals/scoring/RUBRIC.md",
    "evals/cases/",
    "evals/config/generation.yaml",
    "evals/config/models.yaml"
  ]
} as const;
