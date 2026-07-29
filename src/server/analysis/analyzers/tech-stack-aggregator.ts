import type {
  LanguageBreakdown,
  FrameworkInfo,
  DependencyManifest,
  TechStackItem,
} from "@/types/analysis";

export function aggregateTechStack(
  languages: LanguageBreakdown[],
  frameworks: FrameworkInfo[],
  dependencies: DependencyManifest[]
): TechStackItem[] {
  const stack: TechStackItem[] = [];
  const seen = new Set<string>();

  for (const lang of languages) {
    if (lang.percentage < 1) continue;
    const key = lang.language.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      stack.push({
        name: lang.language,
        category: "language",
      });
    }
  }

  for (const framework of frameworks) {
    const key = framework.name.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      stack.push({
        name: framework.name,
        version: framework.version,
        category: frameworkCategoryToStackCategory(framework.category),
        subcategory: framework.category,
      });
    }
  }

  for (const manifest of dependencies) {
    for (const dep of manifest.dependencies) {
      if (dep.type === "development") continue;

      const key = dep.name.toLowerCase();
      if (seen.has(key)) continue;

      const isNotable = isNotableDependency(dep.name);
      if (isNotable) {
        seen.add(key);
        stack.push({
          name: dep.name,
          version: dep.version !== "*" ? dep.version : undefined,
          category: "library",
          subcategory: dep.category,
        });
      }
    }
  }

  return stack;
}

function frameworkCategoryToStackCategory(
  category: FrameworkInfo["category"]
): TechStackItem["category"] {
  switch (category) {
    case "frontend":
    case "backend":
      return "framework";
    case "testing":
      return "testing";
    case "build":
      return "build-tool";
    case "css":
      return "css";
    case "database":
      return "database";
    default:
      return "library";
  }
}

const NOTABLE_DEPENDENCIES = new Set([
  "axios",
  "lodash",
  "moment",
  "dayjs",
  "date-fns",
  "uuid",
  "bcrypt",
  "jsonwebtoken",
  "passport",
  "socket.io",
  "redis",
  "bull",
  "bullmq",
  "graphql",
  "apollo-server",
  "trpc",
  "zod",
  "joi",
  "yup",
  "winston",
  "pino",
  "morgan",
  "cors",
  "helmet",
  "dotenv",
  "stripe",
  "aws-sdk",
  "@aws-sdk/client-s3",
  "firebase",
  "supabase",
  "@supabase/supabase-js",
  "clerk",
  "@clerk/nextjs",
  "next-auth",
  "auth0",
  "sentry",
  "@sentry/nextjs",
  "zustand",
  "redux",
  "@reduxjs/toolkit",
  "mobx",
  "jotai",
  "recoil",
  "framer-motion",
  "three",
  "@react-three/fiber",
  "d3",
  "chart.js",
  "recharts",
  "swr",
  "@tanstack/react-query",
  "react-hook-form",
  "formik",
  "i18next",
  "next-intl",
  "storybook",
  "@storybook/react",
  "docker",
  "kubernetes",
  "terraform",
  "pulumi",
  "celery",
  "gunicorn",
  "uvicorn",
  "requests",
  "httpx",
  "pandas",
  "numpy",
  "scipy",
  "scikit-learn",
  "tensorflow",
  "torch",
  "pytorch",
  "openai",
  "@anthropic-ai/sdk",
  "langchain",
]);

function isNotableDependency(name: string): boolean {
  return NOTABLE_DEPENDENCIES.has(name.toLowerCase());
}
