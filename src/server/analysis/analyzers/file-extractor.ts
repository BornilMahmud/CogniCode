import { extractZip } from "@/server/utils/zip-utils";

export async function extractRepository(buffer: Buffer): Promise<string> {
  return extractZip(buffer);
}
