'use client';

import {
  AlertCircle,
  FileSpreadsheet,
  Loader2,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import React, { useMemo, useRef, useState } from 'react';
import { SAMPLE_DATASETS } from '@/src/data/sample-datasets.ts';
import {
  parseFeedbackCsv,
  parseFeedbackText,
  validateFeedbackInput,
  type ParsedCsvResult,
} from '@/src/lib/feedback-parser.ts';
import type { FeedbackSourceType } from '@/src/types/feedback.ts';

type InputMode = 'text' | 'csv' | 'sample';

interface FeedbackInputViewProps {
  isAnalyzing: boolean;
  apiError: string | null;
  onRunAnalysis: (params: {
    title: string;
    responses: string[];
    sourceType: FeedbackSourceType;
  }) => Promise<void>;
}

export function FeedbackInputView({
  isAnalyzing,
  apiError,
  onRunAnalysis,
}: FeedbackInputViewProps) {
  const [mode, setMode] = useState<InputMode>('text');
  const [title, setTitle] = useState('');
  const [rawText, setRawText] = useState('');
  const [csvRawText, setCsvRawText] = useState('');
  const [csvFileName, setCsvFileName] = useState('');
  const [csvColumnIndex, setCsvColumnIndex] = useState<number | undefined>(
    undefined,
  );
  const [validationErrors, setValidationErrors] = useState<{
    title?: string;
    responses?: string;
  }>({});
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const parsedTextResponses = useMemo(
    () => parseFeedbackText(rawText),
    [rawText],
  );

  const parsedCsv: ParsedCsvResult | null = useMemo(() => {
    if (!csvRawText) return null;
    return parseFeedbackCsv(csvRawText, csvColumnIndex);
  }, [csvRawText, csvColumnIndex]);

  const activeResponses =
    mode === 'csv' ? (parsedCsv?.responses ?? []) : parsedTextResponses;

  const handleCsvFile = async (file: File | undefined) => {
    if (!file) return;
    setValidationErrors({});
    setCsvFileName(file.name);
    if (!title.trim()) {
      setTitle(file.name.replace(/\.csv$/i, '').replace(/[_-]+/g, ' '));
    }
    const text = await file.text();
    setCsvRawText(text);
    setCsvColumnIndex(undefined);
  };

  const handleLoadSample = (
    sampleTitle: string,
    responses: string[],
    autoRun: boolean,
  ) => {
    setValidationErrors({});
    setTitle(sampleTitle);
    setRawText(responses.join('\n'));
    setMode('text');
    if (autoRun) {
      void onRunAnalysis({
        title: sampleTitle,
        responses,
        sourceType: 'sample',
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateFeedbackInput(title, activeResponses);
    if (!check.valid) {
      setValidationErrors(check.errors);
      return;
    }
    setValidationErrors({});
    await onRunAnalysis({
      title: title.trim(),
      responses: activeResponses,
      sourceType: mode === 'csv' ? 'csv' : 'text',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-950 text-balance">
          Submit Customer Feedback
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Paste multiple feedback responses, upload a CSV export, or run a live
          Gemini analysis on a curated sample dataset.
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Feedback input mode"
        className="inline-flex rounded-lg bg-violet-100/70 p-1 gap-1"
      >
        {(
          [
            { id: 'text', label: 'Text Input' },
            { id: 'csv', label: 'CSV Upload' },
            { id: 'sample', label: 'Sample Datasets' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={mode === tab.id}
            onClick={() => {
              setMode(tab.id);
              setValidationErrors({});
            }}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              mode === tab.id
                ? 'bg-white text-violet-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {apiError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-semibold">Analysis could not be completed</p>
            <p className="mt-0.5 text-xs text-rose-700">{apiError}</p>
          </div>
        </div>
      )}

      {mode === 'sample' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {SAMPLE_DATASETS.map((sample) => (
            <div
              key={sample.id}
              className="flex flex-col justify-between rounded-xl border border-violet-100 bg-white p-5"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>{sample.category}</span>
                  <span className="font-mono tabular-nums">
                    {sample.responses.length} items
                  </span>
                </div>
                <h2 className="mt-2 font-display text-base font-semibold text-slate-950">
                  {sample.title}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {sample.description}
                </p>
                <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5">
                  {sample.responses.slice(0, 2).map((quote, idx) => (
                    <p
                      key={idx}
                      className="text-xs text-slate-500 line-clamp-2"
                    >
                      “{quote}”
                    </p>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() =>
                    handleLoadSample(sample.title, sample.responses, false)
                  }
                  className="flex-1 rounded-lg border border-violet-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-violet-50 disabled:opacity-60 transition-colors whitespace-nowrap"
                >
                  Load in Editor
                </button>
                <button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() =>
                    handleLoadSample(sample.title, sample.responses, true)
                  }
                  className="flex-1 rounded-lg bg-violet-700 px-3 py-2 text-xs font-semibold text-white hover:bg-violet-800 disabled:opacity-60 transition-colors whitespace-nowrap"
                >
                  {isAnalyzing ? 'Analyzing...' : 'Analyze Sample'}
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-xl border border-violet-100 bg-white p-6 space-y-5"
        >
          <div>
            <label
              htmlFor="session-title"
              className="block text-sm font-semibold text-slate-900"
            >
              Analysis Session Title
            </label>
            <input
              id="session-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Q4 Mobile Checkout Survey"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-600 focus:outline-none focus:ring-2 focus:ring-violet-200"
            />
            {validationErrors.title && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-rose-700">
                {validationErrors.title}
              </p>
            )}
          </div>

          {mode === 'text' ? (
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="feedback-textarea"
                  className="block text-sm font-semibold text-slate-900"
                >
                  Feedback Responses (one response per line)
                </label>
                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <span className="font-mono tabular-nums">
                    {parsedTextResponses.length} responses detected
                  </span>
                  {rawText.trim() && (
                    <button
                      type="button"
                      onClick={() => {
                        setRawText('');
                        setValidationErrors({});
                      }}
                      className="inline-flex items-center gap-1 text-slate-500 hover:text-rose-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Clear</span>
                    </button>
                  )}
                </div>
              </div>
              <textarea
                id="feedback-textarea"
                rows={10}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder={
                  'Paste multiple customer comments here, one per line...\n1. Fast checkout flow saved us time.\n2. Billing PDF download throws an error on Safari.'
                }
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-violet-600 focus:outline-none focus:ring-2 focus:ring-violet-200"
              />
              <p className="mt-1.5 text-xs text-slate-500">
                Numbered lists (1., 2.) and bullet prefixes (-, *) are
                automatically cleaned. Minimum 2 responses, maximum 150 per
                batch.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-dashed border-violet-300 bg-violet-50/40 p-6 text-center">
                <FileSpreadsheet
                  className="mx-auto h-8 w-8 text-violet-700"
                  aria-hidden="true"
                />
                <p className="mt-2 text-sm font-semibold text-slate-900">
                  {csvFileName
                    ? `Loaded: ${csvFileName}`
                    : 'Upload a CSV file containing feedback responses'}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Supports quoted fields, headers, and multi-column survey
                  exports.
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,text/csv"
                  aria-label="Upload CSV feedback file"
                  onChange={(e) => void handleCsvFile(e.target.files?.[0])}
                  className="sr-only"
                />
                <div className="mt-4 flex justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-lg border border-violet-300 bg-white px-4 py-2 text-xs font-semibold text-violet-800 hover:bg-violet-50 transition-colors"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{csvFileName ? 'Choose Different CSV' : 'Select CSV File'}</span>
                  </button>
                  {csvRawText && (
                    <button
                      type="button"
                      onClick={() => {
                        setCsvRawText('');
                        setCsvFileName('');
                        setCsvColumnIndex(undefined);
                      }}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:text-rose-700"
                    >
                      Remove File
                    </button>
                  )}
                </div>
              </div>

              {parsedCsv && parsedCsv.headers.length > 0 && (
                <div className="space-y-3 rounded-lg border border-slate-200 p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2">
                      <label
                        htmlFor="csv-column-select"
                        className="text-xs font-semibold text-slate-700 whitespace-nowrap"
                      >
                        Feedback Column:
                      </label>
                      <select
                        id="csv-column-select"
                        value={parsedCsv.selectedColumnIndex}
                        onChange={(e) =>
                          setCsvColumnIndex(Number(e.target.value))
                        }
                        className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-violet-600 focus:outline-none"
                      >
                        {parsedCsv.headers.map((header, idx) => (
                          <option key={`${header}-${idx}`} value={idx}>
                            {header}
                          </option>
                        ))}
                      </select>
                    </div>
                    <span className="font-mono text-xs text-slate-600 tabular-nums">
                      {parsedCsv.responses.length} feedback rows extracted
                    </span>
                  </div>

                  {parsedCsv.warnings.length > 0 && (
                    <p className="text-xs text-amber-700">
                      {parsedCsv.warnings[0]}
                    </p>
                  )}

                  {parsedCsv.responses.length > 0 && (
                    <div className="border-t border-slate-100 pt-3">
                      <p className="text-xs font-medium text-slate-500 mb-2">
                        Preview (first {Math.min(4, parsedCsv.responses.length)}{' '}
                        entries)
                      </p>
                      <ul className="space-y-1.5 text-xs text-slate-700">
                        {parsedCsv.responses.slice(0, 4).map((item, idx) => (
                          <li key={idx} className="truncate">
                            <span className="font-mono text-slate-400 mr-2">
                              #{idx + 1}
                            </span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {validationErrors.responses && (
            <p role="alert" className="text-xs font-medium text-rose-700">
              {validationErrors.responses}
            </p>
          )}

          <div className="flex flex-col gap-3 pt-2 border-t border-slate-100 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              AI analysis extracts summary, sentiment, themes, problems, and
              recommendations strictly from your input.
            </p>
            <button
              type="submit"
              disabled={isAnalyzing}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Analyzing Feedback...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Run AI Analysis</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
