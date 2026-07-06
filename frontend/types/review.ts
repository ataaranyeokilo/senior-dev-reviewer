export type ReviewFinding = {
  title: string;
  severity: "low" | "medium" | "high" | "critical";
  description: string;
  filePath?: string;
  lineNumber?: number;
};

export type ReviewResult = {
  summary: string;
  findings: ReviewFinding[];
};
