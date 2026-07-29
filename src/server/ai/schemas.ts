import { z } from "zod";

export const projectSummarySchema = z.object({
  overview: z.string(),
  purpose: z.string(),
  targetUsers: z.string(),
  keyFeatures: z.array(z.string()),
  assumptions: z.array(z.string()).default([]),
});

export const architectureAnalysisSchema = z.object({
  pattern: z.string(),
  description: z.string(),
  layers: z.array(
    z.object({
      name: z.string(),
      description: z.string(),
      components: z.array(z.string()),
    })
  ),
  dataFlow: z.string(),
  diagram: z.string(),
  strengths: z.array(z.string()),
  concerns: z.array(z.string()),
  assumptions: z.array(z.string()).default([]),
});

export const componentBreakdownSchema = z.object({
  components: z.array(
    z.object({
      name: z.string(),
      path: z.string(),
      responsibility: z.string(),
      dependencies: z.array(z.string()),
      type: z.enum([
        "service",
        "controller",
        "model",
        "view",
        "utility",
        "config",
        "middleware",
        "other",
      ]),
    })
  ),
  assumptions: z.array(z.string()).default([]),
});
