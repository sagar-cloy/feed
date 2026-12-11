import type {
  AnalysisSessionRecord,
  ClassifiedFeedbackItem,
  FeedbackAnalysisResult,
  SentimentClassification,
  SentimentLabel,
} from '../types/feedback.ts';

export function parseFeedbackText(rawText: string): string[] {
  return rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) =>
      line
        .replace(/^(?:\d+[.)]\s*|[-*•]\s+)/, '')
        .replace(/^"(.*)"$/, '$1')
        .trim(),
    )
    .filter((line) => line.length > 0);
}

export function splitCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

export interface ParsedCsvResult {
  headers: string[];
  selectedColumnIndex: number;
  responses: string[];
  warnings: string[];
}

const PREFERRED_FEEDBACK_HEADERS = [
  'feedback',
  'comment',
  'comments',
  'response',
  'responses',
  'review',
  'reviews',
  'message',
  'note',
  'notes',
  'text',
  'summary',
];

export function parseFeedbackCsv(
  csvText: string,
  preferredColumnIndex?: number,
): ParsedCsvResult {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length === 0) {
    return {
      headers: [],
      selectedColumnIndex: 0,
      responses: [],
      warnings: ['The uploaded CSV file is empty.'],
    };
  }

  const rows = lines.map(splitCsvLine);
  const firstRow = rows[0] ?? [];
  const hasHeader =
    rows.length > 1 &&
    firstRow.some((cell) =>
      PREFERRED_FEEDBACK_HEADERS.some((kw) =>
        cell.toLowerCase().includes(kw),
      ),
    );

  const headers = hasHeader
    ? firstRow.map((h, idx) => h || `Column ${idx + 1}`)
    : firstRow.map((_, idx) => `Column ${idx + 1}`);

  const dataRows = hasHeader ? rows.slice(1) : rows;

  let colIndex = preferredColumnIndex ?? 0;
  if (preferredColumnIndex === undefined) {
    const matchedHeaderIdx = headers.findIndex((h) =>
      PREFERRED_FEEDBACK_HEADERS.some((kw) => h.toLowerCase().includes(kw)),
    );
    if (matchedHeaderIdx >= 0) {
      colIndex = matchedHeaderIdx;
    } else if (headers.length > 1 && dataRows.length > 0) {
      let bestIdx = 0;
      let bestAvgLen = -1;
      for (let c = 0; c < headers.length; c += 1) {
        const avgLen =
          dataRows.reduce((acc, r) => acc + (r[c]?.length ?? 0), 0) /
          dataRows.length;
        if (avgLen > bestAvgLen) {
          bestAvgLen = avgLen;
          bestIdx = c;
        }
      }
      colIndex = bestIdx;
    }
  }

  const responses = dataRows
    .map((r) => (r[colIndex] ?? '').trim())
    .filter((text) => text.length >= 3);

  const warnings: string[] = [];
  if (responses.length === 0) {
    warnings.push(
      'No non-empty feedback rows were found in the selected column.',
    );
  }

  return {
    headers,
    selectedColumnIndex: colIndex,
    responses,
    warnings,
  };
}

export interface InputValidationResult {
  valid: boolean;
  errors: {
    title?: string;
    responses?: string;
  };
}

export function validateFeedbackInput(
  title: string,
  responses: string[],
): InputValidationResult {
  const errors: InputValidationResult['errors'] = {};
  const trimmedTitle = title.trim();

  if (trimmedTitle.length < 3) {
    errors.title = 'Enter a descriptive session title (at least 3 characters).';
  } else if (trimmedTitle.length > 120) {
    errors.title = 'Session title must be 120 characters or fewer.';
  }

  const cleaned = responses.map((r) => r.trim()).filter((r) => r.length >= 4);
  if (cleaned.length < 2) {
    errors.responses =
      'Provide at least 2 meaningful feedback responses (minimum 4 characters each) for analysis.';
  } else if (cleaned.length > 150) {
    errors.responses =
      'Please limit a single analysis batch to 150 responses or fewer.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

function normalizeSentimentLabel(raw: string): SentimentLabel {
  const lower = raw.trim().toLowerCase();
  if (lower.startsWith('pos')) return 'positive';
  if (lower.startsWith('neg')) return 'negative';
  return 'neutral';
}

export function reconcileAnalysisCounts(
  rawResponses: string[],
  analysis: FeedbackAnalysisResult,
): FeedbackAnalysisResult {
  const totalResponses = rawResponses.length;

  const classifiedMap = new Map<number, ClassifiedFeedbackItem>();
  for (const item of analysis.classifiedResponses ?? []) {
    if (
      Number.isInteger(item.index) &&
      item.index >= 0 &&
      item.index < totalResponses
    ) {
      classifiedMap.set(item.index, {
        index: item.index,
        text: rawResponses[item.index],
        sentiment: normalizeSentimentLabel(item.sentiment),
        topics: Array.isArray(item.topics)
          ? item.topics.map((t) => t.trim()).filter(Boolean)
          : [],
      });
    }
  }

  const classifiedResponses: ClassifiedFeedbackItem[] = rawResponses.map(
    (text, idx) =>
      classifiedMap.get(idx) ?? {
        index: idx,
        text,
        sentiment: 'neutral',
        topics: [],
      },
  );

  let positiveCount = 0;
  let negativeCount = 0;
  let neutralCount = 0;
  for (const item of classifiedResponses) {
    if (item.sentiment === 'positive') positiveCount += 1;
    else if (item.sentiment === 'negative') negativeCount += 1;
    else neutralCount += 1;
  }

  const positivePercent =
    totalResponses > 0 ? Math.round((positiveCount / totalResponses) * 100) : 0;
  const negativePercent =
    totalResponses > 0 ? Math.round((negativeCount / totalResponses) * 100) : 0;
  const neutralPercent =
    totalResponses > 0
      ? Math.max(0, 100 - positivePercent - negativePercent)
      : 0;

  let overall: SentimentClassification['overall'] = 'Mixed';
  if (positivePercent >= 60) {
    overall = 'Mostly Positive';
  } else if (negativePercent >= 60) {
    overall = 'Mostly Negative';
  } else if (Math.abs(positivePercent - negativePercent) <= 10) {
    overall = 'Balanced';
  }

  return {
    ...analysis,
    sentimentClassification: {
      overall,
      totalResponses,
      positiveCount,
      negativeCount,
      neutralCount,
      positivePercent,
      negativePercent,
      neutralPercent,
    },
    classifiedResponses,
  };
}

export interface AggregateDashboardMetrics {
  totalSessions: number;
  totalResponses: number;
  positiveCount: number;
  negativeCount: number;
  neutralCount: number;
  positivePercent: number;
  negativePercent: number;
  neutralPercent: number;
  topTopics: Array<{ topic: string; count: number }>;
}

export function computeAggregateMetrics(
  sessions: AnalysisSessionRecord[],
): AggregateDashboardMetrics {
  let totalResponses = 0;
  let positiveCount = 0;
  let negativeCount = 0;
  let neutralCount = 0;
  const topicTotals = new Map<string, number>();

  for (const session of sessions) {
    totalResponses += session.totalResponses;
    positiveCount += session.positiveCount;
    negativeCount += session.negativeCount;
    neutralCount += session.neutralCount;

    for (const theme of session.analysisResult.commonThemes ?? []) {
      const label = theme.theme.trim();
      if (!label) continue;
      topicTotals.set(label, (topicTotals.get(label) ?? 0) + theme.count);
    }
  }

  const positivePercent =
    totalResponses > 0 ? Math.round((positiveCount / totalResponses) * 100) : 0;
  const negativePercent =
    totalResponses > 0 ? Math.round((negativeCount / totalResponses) * 100) : 0;
  const neutralPercent =
    totalResponses > 0
      ? Math.max(0, 100 - positivePercent - negativePercent)
      : 0;

  const topTopics = Array.from(topicTotals.entries())
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  return {
    totalSessions: sessions.length,
    totalResponses,
    positiveCount,
    negativeCount,
    neutralCount,
    positivePercent,
    negativePercent,
    neutralPercent,
    topTopics,
  };
}

function escapeCsvCell(value: string): string {
  const escaped = value.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function buildAnalysisCsv(session: AnalysisSessionRecord): string {
  const headers = ['Response Index', 'Sentiment', 'Topics', 'Feedback Text'];
  const rows = session.analysisResult.classifiedResponses.map((item) =>
    [
      String(item.index + 1),
      item.sentiment,
      item.topics.join('; '),
      item.text,
    ]
      .map(escapeCsvCell)
      .join(','),
  );

  return [headers.map(escapeCsvCell).join(','), ...rows].join('\n');
}

export function slugifyFilename(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'feedback-analysis'
  );
}
