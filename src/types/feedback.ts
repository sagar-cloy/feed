export type SentimentLabel = 'positive' | 'negative' | 'neutral';

export type FeedbackSourceType = 'text' | 'csv' | 'sample';

export interface FeedbackQuoteHighlight {
  quote: string;
  reason: string;
  topic: string;
}

export interface NegativeFeedbackHighlight extends FeedbackQuoteHighlight {
  severity: 'high' | 'medium' | 'low';
}

export interface SentimentClassification {
  overall: 'Mostly Positive' | 'Mixed' | 'Mostly Negative' | 'Balanced';
  totalResponses: number;
  positiveCount: number;
  negativeCount: number;
  neutralCount: number;
  positivePercent: number;
  negativePercent: number;
  neutralPercent: number;
}

export interface ThemeCluster {
  theme: string;
  count: number;
  sentiment: SentimentLabel | 'mixed';
  summary: string;
}

export interface KeywordFrequency {
  keyword: string;
  count: number;
  sentiment: SentimentLabel | 'mixed';
}

export interface IdentifiedProblem {
  problem: string;
  frequency: number;
  impact: 'High' | 'Medium' | 'Low';
  affectedArea: string;
}

export interface ActionableRecommendation {
  title: string;
  description: string;
  priority: 'High' | 'Medium' | 'Low';
  expectedImpact: string;
  targetArea: string;
}

export interface ClassifiedFeedbackItem {
  index: number;
  text: string;
  sentiment: SentimentLabel;
  topics: string[];
}

export interface FeedbackAnalysisResult {
  executiveSummary: string;
  keyObservations: string[];
  positiveFeedback: FeedbackQuoteHighlight[];
  negativeFeedback: NegativeFeedbackHighlight[];
  neutralFeedback: FeedbackQuoteHighlight[];
  sentimentClassification: SentimentClassification;
  commonThemes: ThemeCluster[];
  frequentKeywords: KeywordFrequency[];
  majorProblems: IdentifiedProblem[];
  actionableRecommendations: ActionableRecommendation[];
  classifiedResponses: ClassifiedFeedbackItem[];
}

export interface AnalysisSessionRecord {
  id: string;
  title: string;
  sourceType: FeedbackSourceType;
  totalResponses: number;
  positiveCount: number;
  negativeCount: number;
  neutralCount: number;
  overallSentiment: string;
  rawResponses: string[];
  analysisResult: FeedbackAnalysisResult;
  createdAt: string;
  persistedInDb?: boolean;
}

export interface SampleDataset {
  id: string;
  title: string;
  category: string;
  description: string;
  responses: string[];
}
