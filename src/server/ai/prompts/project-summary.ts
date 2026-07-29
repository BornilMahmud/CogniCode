export function buildProjectSummaryPrompt(context: string): string {
  return `${context}

## Task

Analyze this repository and produce a project summary. Your response must be valid JSON matching this exact schema:

{
  "overview": "A 2-3 paragraph technical overview of what this project does, how it works, and what problem it solves.",
  "purpose": "One clear sentence describing the project's primary purpose.",
  "targetUsers": "Who would use this software and why.",
  "keyFeatures": ["Feature 1 description", "Feature 2 description", ...],
  "assumptions": ["Any assumptions you made during analysis"]
}

Focus on:
- What the project DOES, not what files it contains
- The problem it solves
- Key technical capabilities
- The intended audience or use case
- How the different parts work together

Return ONLY the JSON object, nothing else.`;
}
