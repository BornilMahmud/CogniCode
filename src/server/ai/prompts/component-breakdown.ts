export function buildComponentPrompt(context: string): string {
  return `${context}

## Task

Break down the major components/modules of this repository. Your response must be valid JSON matching this exact schema:

{
  "components": [
    {
      "name": "Human-readable component name",
      "path": "path/to/component/directory/or/file",
      "responsibility": "Clear description of what this component does and why it exists",
      "dependencies": ["Names of other components this one depends on"],
      "type": "service | controller | model | view | utility | config | middleware | other"
    }
  ],
  "assumptions": ["Any assumptions made during analysis"]
}

Rules:
- Include 5-20 components depending on project size
- Each component path must reference an actual file or directory in the repository
- Focus on logical components, not individual files (unless a file IS the component)
- Dependencies should reference other components by their "name" field
- Type should reflect the component's role in the architecture

Focus on:
- Major functional modules
- Services and business logic
- Data models and schemas
- API controllers/handlers/routes
- Utility and helper modules
- Configuration and setup
- Middleware and cross-cutting concerns

Return ONLY the JSON object, nothing else.`;
}
