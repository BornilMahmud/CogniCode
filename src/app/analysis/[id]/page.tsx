import { notFound } from "next/navigation";
import { getAnalysisById } from "@/server/db/queries";
import { AnalysisView } from "./analysis-view";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function AnalysisPage({ params }: PageProps) {
  const { id } = await params;
  const report = getAnalysisById(id);

  if (!report) {
    notFound();
  }

  return <AnalysisView report={report} />;
}
