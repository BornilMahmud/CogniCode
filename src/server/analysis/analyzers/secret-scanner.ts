import type { FileTreeNode, SecretFinding } from "@/types/analysis";
import { promises as fs } from "node:fs";
import path from "node:path";
import { logger } from "@/server/utils/logger";

interface SecretPattern {
  name: string;
  pattern: RegExp;
}

const SECRET_PATTERNS: SecretPattern[] = [
  { name: "AWS Access Key", pattern: /AKIA[0-9A-Z]{16}/g },
  { name: "AWS Secret Key", pattern: /(?:aws_secret_access_key|AWS_SECRET_ACCESS_KEY)\s*[=:]\s*['"]?([A-Za-z0-9/+=]{40})['"]?/g },
  { name: "GitHub Token", pattern: /gh[pousr]_[A-Za-z0-9_]{36,}/g },
  { name: "GitHub OAuth", pattern: /gho_[A-Za-z0-9_]{36,}/g },
  { name: "Generic API Key", pattern: /(?:api[_-]?key|apikey|api_secret)\s*[=:]\s*['"]([A-Za-z0-9+/=_-]{20,})['"]?/gi },
  { name: "Generic Secret", pattern: /(?:secret|password|passwd|token)\s*[=:]\s*['"]([A-Za-z0-9+/=_!@#$%^&*()-]{8,})['"]?/gi },
  { name: "Private Key", pattern: /-----BEGIN (?:RSA |EC |DSA )?PRIVATE KEY-----/g },
  { name: "Connection String", pattern: /(?:mongodb|postgres|postgresql|mysql|redis|amqp):\/\/[^\s'"]+/gi },
  { name: "JWT Token", pattern: /eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g },
  { name: "Slack Token", pattern: /xox[boaprs]-[A-Za-z0-9-]+/g },
  { name: "Stripe Key", pattern: /(?:sk|pk)_(?:test|live)_[A-Za-z0-9]{24,}/g },
  { name: "SendGrid Key", pattern: /SG\.[A-Za-z0-9_-]{22}\.[A-Za-z0-9_-]{43}/g },
  { name: "Twilio Key", pattern: /SK[a-f0-9]{32}/g },
];

const SCAN_IGNORE = new Set([
  ".env.example",
  ".env.sample",
  ".env.template",
  "package-lock.json",
  "pnpm-lock.yaml",
  "yarn.lock",
]);

export async function scanForSecrets(
  fileTree: FileTreeNode[],
  projectRoot: string
): Promise<{ findings: SecretFinding[]; redactedContents: Map<string, string> }> {
  const findings: SecretFinding[] = [];
  const redactedContents = new Map<string, string>();

  await scanNodes(fileTree, projectRoot, findings, redactedContents);

  if (findings.length > 0) {
    logger.warn("Secrets detected in repository", {
      count: findings.length,
      types: [...new Set(findings.map((f) => f.type))],
    });
  }

  return { findings, redactedContents };
}

async function scanNodes(
  nodes: FileTreeNode[],
  projectRoot: string,
  findings: SecretFinding[],
  redactedContents: Map<string, string>
): Promise<void> {
  for (const node of nodes) {
    if (node.type === "directory" && node.children) {
      await scanNodes(node.children, projectRoot, findings, redactedContents);
      continue;
    }

    if (node.type !== "file") continue;
    if (SCAN_IGNORE.has(node.name)) continue;

    const ext = node.extension || "";
    const scanableExtensions = [
      "ts", "tsx", "js", "jsx", "py", "rb", "go", "java", "cs",
      "env", "cfg", "conf", "ini", "toml", "yaml", "yml", "json",
      "properties", "xml", "sh", "bash", "zsh", "ps1",
    ];

    if (!scanableExtensions.includes(ext) && !node.name.startsWith(".env")) continue;

    try {
      const fullPath = path.join(projectRoot, node.path);
      const content = await fs.readFile(fullPath, "utf-8");

      let redactedContent = content;
      let hasSecrets = false;

      for (const secretPattern of SECRET_PATTERNS) {
        const regex = new RegExp(secretPattern.pattern.source, secretPattern.pattern.flags);
        let match;

        while ((match = regex.exec(content)) !== null) {
          const line = content.substring(0, match.index).split("\n").length;

          findings.push({
            type: secretPattern.name,
            path: node.path,
            line,
            redacted: true,
          });

          redactedContent = redactedContent.replace(
            match[0],
            `[REDACTED_${secretPattern.name.toUpperCase().replace(/\s+/g, "_")}]`
          );
          hasSecrets = true;
        }
      }

      if (hasSecrets) {
        redactedContents.set(node.path, redactedContent);
      }
    } catch {
      // Cannot read file, skip
    }
  }
}
