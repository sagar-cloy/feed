import { relations } from 'drizzle-orm';
import {
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import type { FeedbackAnalysisResult } from '../types/feedback.ts';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const analysisSessions = pgTable('analysis_sessions', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  sourceType: text('source_type').notNull(),
  totalResponses: integer('total_responses').notNull(),
  positiveCount: integer('positive_count').notNull(),
  negativeCount: integer('negative_count').notNull(),
  neutralCount: integer('neutral_count').notNull(),
  overallSentiment: text('overall_sentiment').notNull(),
  rawResponses: jsonb('raw_responses').$type<string[]>().notNull(),
  analysisResult: jsonb('analysis_result')
    .$type<FeedbackAnalysisResult>()
    .notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const feedbackItems = pgTable('feedback_items', {
  id: serial('id').primaryKey(),
  sessionId: uuid('session_id')
    .references(() => analysisSessions.id, { onDelete: 'cascade' })
    .notNull(),
  responseIndex: integer('response_index').notNull(),
  content: text('content').notNull(),
  sentiment: text('sentiment').notNull(),
  topics: jsonb('topics').$type<string[]>().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(analysisSessions),
}));

export const analysisSessionsRelations = relations(
  analysisSessions,
  ({ one, many }) => ({
    user: one(users, {
      fields: [analysisSessions.userId],
      references: [users.id],
    }),
    items: many(feedbackItems),
  }),
);

export const feedbackItemsRelations = relations(feedbackItems, ({ one }) => ({
  session: one(analysisSessions, {
    fields: [feedbackItems.sessionId],
    references: [analysisSessions.id],
  }),
}));
