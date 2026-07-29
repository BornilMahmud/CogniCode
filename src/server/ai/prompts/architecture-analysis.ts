export function buildArchitecturePrompt(context: string): string {
  return `${context}

## Task

Analyze the architecture of this repository. Your response must be valid JSON matching this exact schema:

{
  "pattern": "The primary architectural pattern (e.g., 'MVC', 'Layered Monolith', 'Microservices', 'Client-Server', 'Event-Driven', 'Serverless', 'Monolithic', 'Component-Based SPA')",
  "description": "A 2-3 paragraph description of the overall architecture, explaining how the system is organized and why.",
  "layers": [
    {
      "name": "Layer name (e.g., 'Frontend', 'API Layer', 'Business Logic', 'Data Access')",
      "description": "What this layer does and its responsibilities",
      "components": ["path/to/component1", "path/to/component2"]
    }
  ],
  "dataFlow": "Describe how data flows through the system, from user input to storage and back.",
  "diagram": "A Mermaid flowchart diagram showing the high-level architecture. Use 'graph TD' syntax.",
  "strengths": ["Architectural strength 1", "Architectural strength 2"],
  "concerns": ["Potential concern or improvement area 1"],
  "assumptions": ["Any assumptions made during analysis"]
}

Rules for the diagram field:
- Use Mermaid graph TD (top-down) syntax
- Keep it high-level: show major components/layers, not individual files
- Use descriptive node labels
- Show data flow direction with arrows
- Maximum 15 nodes

Focus on:
- How the codebase is organized into logical layers or modules
- The separation of concerns
- How components communicate
- Data flow patterns
- Architectural decisions evident from the code structure

Return ONLY the JSON object, nothing else.`;
}
