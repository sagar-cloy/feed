import { jsPDF } from 'jspdf';
import { buildAnalysisCsv, slugifyFilename } from './feedback-parser.ts';
import type { AnalysisSessionRecord } from '../types/feedback.ts';

export function downloadCsvReport(session: AnalysisSessionRecord): void {
  const csv = buildAnalysisCsv(session);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${slugifyFilename(session.title)}-feedback-analysis.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadPdfReport(session: AnalysisSessionRecord): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 44;
  const contentWidth = pageWidth - margin * 2;
  let y = 52;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 48) {
      doc.addPage();
      y = 52;
    }
  };

  const addSectionTitle = (label: string) => {
    ensureSpace(32);
    y += 10;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(76, 29, 149);
    doc.text(label, margin, y);
    y += 6;
    doc.setDrawColor(221, 214, 254);
    doc.line(margin, y, pageWidth - margin, y);
    y += 16;
  };

  const addWrappedText = (text: string, fontSize = 10, color = [30, 41, 59]) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(text, contentWidth) as string[];
    for (const line of lines) {
      ensureSpace(15);
      doc.text(line, margin, y);
      y += 14;
    }
  };

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(15, 23, 42);
  const titleLines = doc.splitTextToSize(session.title, contentWidth) as string[];
  for (const line of titleLines) {
    doc.text(line, margin, y);
    y += 22;
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `Feedback Summarizer Report  |  Generated ${new Date(session.createdAt).toLocaleString('en-US')}  |  ${session.totalResponses} Responses`,
    margin,
    y,
  );
  y += 22;

  const sc = session.analysisResult.sentimentClassification;
  doc.setFillColor(245, 243, 255);
  doc.roundedRect(margin, y, contentWidth, 46, 6, 6, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(76, 29, 149);
  doc.text(
    `Overall: ${sc.overall}   |   Positive: ${sc.positiveCount} (${sc.positivePercent}%)   |   Neutral: ${sc.neutralCount} (${sc.neutralPercent}%)   |   Negative: ${sc.negativeCount} (${sc.negativePercent}%)`,
    margin + 14,
    y + 27,
  );
  y += 62;

  addSectionTitle('Executive Summary');
  addWrappedText(session.analysisResult.executiveSummary);
  y += 6;

  addSectionTitle('Key Observations');
  session.analysisResult.keyObservations.forEach((obs, idx) => {
    addWrappedText(`${idx + 1}. ${obs}`);
    y += 3;
  });

  if (session.analysisResult.commonThemes.length > 0) {
    addSectionTitle('Common Themes');
    session.analysisResult.commonThemes.forEach((theme) => {
      addWrappedText(
        `• ${theme.theme} (${theme.count} mentions, ${theme.sentiment}): ${theme.summary}`,
      );
      y += 3;
    });
  }

  if (session.analysisResult.majorProblems.length > 0) {
    addSectionTitle('Major Problems Identified');
    session.analysisResult.majorProblems.forEach((prob) => {
      addWrappedText(
        `• [${prob.impact} Impact · ${prob.affectedArea}] ${prob.problem} (${prob.frequency} mentions)`,
      );
      y += 3;
    });
  }

  if (session.analysisResult.actionableRecommendations.length > 0) {
    addSectionTitle('Actionable Recommendations');
    session.analysisResult.actionableRecommendations.forEach((rec, idx) => {
      addWrappedText(
        `${idx + 1}. [${rec.priority} Priority · ${rec.targetArea}] ${rec.title} — ${rec.description} (Expected impact: ${rec.expectedImpact})`,
      );
      y += 4;
    });
  }

  doc.save(`${slugifyFilename(session.title)}-report.pdf`);
}
