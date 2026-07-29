import type { DependencyManifest, FrameworkInfo } from "@/types/analysis";
import { promises as fs } from "node:fs";
import path from "node:path";

interface FrameworkSignature {
  name: string;
  category: FrameworkInfo["category"];
  depNames: string[];
  configFiles?: string[];
}

const FRAMEWORK_SIGNATURES: FrameworkSignature[] = [
  { name: "Next.js", category: "frontend", depNames: ["next"], configFiles: ["next.config.js", "next.config.ts", "next.config.mjs"] },
  { name: "React", category: "frontend", depNames: ["react"] },
  { name: "Vue.js", category: "frontend", depNames: ["vue"] },
  { name: "Nuxt", category: "frontend", depNames: ["nuxt"], configFiles: ["nuxt.config.ts", "nuxt.config.js"] },
  { name: "Angular", category: "frontend", depNames: ["@angular/core"], configFiles: ["angular.json"] },
  { name: "Svelte", category: "frontend", depNames: ["svelte"] },
  { name: "SvelteKit", category: "frontend", depNames: ["@sveltejs/kit"], configFiles: ["svelte.config.js"] },
  { name: "Astro", category: "frontend", depNames: ["astro"], configFiles: ["astro.config.mjs", "astro.config.ts"] },
  { name: "Solid.js", category: "frontend", depNames: ["solid-js"] },
  { name: "Remix", category: "frontend", depNames: ["@remix-run/react"] },

  { name: "Express", category: "backend", depNames: ["express"] },
  { name: "Fastify", category: "backend", depNames: ["fastify"] },
  { name: "Koa", category: "backend", depNames: ["koa"] },
  { name: "Hono", category: "backend", depNames: ["hono"] },
  { name: "NestJS", category: "backend", depNames: ["@nestjs/core"] },

  { name: "Django", category: "backend", depNames: ["django", "Django"] },
  { name: "Flask", category: "backend", depNames: ["flask", "Flask"] },
  { name: "FastAPI", category: "backend", depNames: ["fastapi"] },

  { name: "Spring Boot", category: "backend", depNames: ["org.springframework.boot:spring-boot-starter"] },
  { name: "Ruby on Rails", category: "backend", depNames: ["rails"] },
  { name: "Gin", category: "backend", depNames: ["github.com/gin-gonic/gin"] },
  { name: "Echo", category: "backend", depNames: ["github.com/labstack/echo"] },
  { name: "Fiber", category: "backend", depNames: ["github.com/gofiber/fiber"] },
  { name: "Laravel", category: "backend", depNames: ["laravel/framework"] },
  { name: "ASP.NET Core", category: "backend", depNames: ["Microsoft.AspNetCore"] },

  { name: "Tailwind CSS", category: "css", depNames: ["tailwindcss"], configFiles: ["tailwind.config.js", "tailwind.config.ts"] },
  { name: "Bootstrap", category: "css", depNames: ["bootstrap"] },
  { name: "Material UI", category: "css", depNames: ["@mui/material"] },
  { name: "Chakra UI", category: "css", depNames: ["@chakra-ui/react"] },
  { name: "Ant Design", category: "css", depNames: ["antd"] },
  { name: "shadcn/ui", category: "css", depNames: [], configFiles: ["components.json"] },

  { name: "Prisma", category: "database", depNames: ["prisma", "@prisma/client"], configFiles: ["prisma/schema.prisma"] },
  { name: "Drizzle ORM", category: "database", depNames: ["drizzle-orm"], configFiles: ["drizzle.config.ts"] },
  { name: "Mongoose", category: "database", depNames: ["mongoose"] },
  { name: "TypeORM", category: "database", depNames: ["typeorm"] },
  { name: "Sequelize", category: "database", depNames: ["sequelize"] },
  { name: "SQLAlchemy", category: "database", depNames: ["sqlalchemy", "SQLAlchemy"] },

  { name: "Jest", category: "testing", depNames: ["jest"] },
  { name: "Vitest", category: "testing", depNames: ["vitest"] },
  { name: "Mocha", category: "testing", depNames: ["mocha"] },
  { name: "Playwright", category: "testing", depNames: ["@playwright/test", "playwright"] },
  { name: "Cypress", category: "testing", depNames: ["cypress"] },
  { name: "pytest", category: "testing", depNames: ["pytest"] },
  { name: "JUnit", category: "testing", depNames: ["junit:junit", "org.junit.jupiter:junit-jupiter"] },

  { name: "Vite", category: "build", depNames: ["vite"], configFiles: ["vite.config.ts", "vite.config.js"] },
  { name: "Webpack", category: "build", depNames: ["webpack"], configFiles: ["webpack.config.js", "webpack.config.ts"] },
  { name: "Turbopack", category: "build", depNames: ["turbo"], configFiles: ["turbo.json"] },
  { name: "esbuild", category: "build", depNames: ["esbuild"] },
  { name: "Rollup", category: "build", depNames: ["rollup"] },

  { name: "Docker", category: "build", depNames: [], configFiles: ["Dockerfile", "docker-compose.yml", "docker-compose.yaml"] },
];

export async function detectFrameworks(
  dependencies: DependencyManifest[],
  projectRoot: string
): Promise<FrameworkInfo[]> {
  const allDeps = new Map<string, string>();
  for (const manifest of dependencies) {
    for (const dep of manifest.dependencies) {
      allDeps.set(dep.name.toLowerCase(), dep.version);
    }
  }

  const detected: FrameworkInfo[] = [];

  for (const sig of FRAMEWORK_SIGNATURES) {
    let found = false;
    let version: string | undefined;
    let confidence: FrameworkInfo["confidence"] = "low";

    for (const depName of sig.depNames) {
      const key = depName.toLowerCase();
      if (allDeps.has(key)) {
        found = true;
        version = allDeps.get(key);
        confidence = "high";
        break;
      }
    }

    if (!found && sig.configFiles) {
      for (const configFile of sig.configFiles) {
        try {
          await fs.access(path.join(projectRoot, configFile));
          found = true;
          confidence = "medium";
          break;
        } catch {
          // File doesn't exist
        }
      }
    }

    if (found) {
      detected.push({
        name: sig.name,
        version: version !== "*" ? version : undefined,
        category: sig.category,
        confidence,
      });
    }
  }

  return detected;
}
