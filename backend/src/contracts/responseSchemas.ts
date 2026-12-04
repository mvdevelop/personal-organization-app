import { z } from 'zod';

/**
 * Contract schemas (QA-02) — mirror the API response shapes consumed by the
 * frontend. These are the single source of truth for "what the backend
 * returns"; a drift between a controller and its contract fails the test.
 */

export const userId = z.string();

export const taskContract = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().default(''),
  completed: z.boolean(),
  priority: z.enum(['low', 'medium', 'high']),
  dueDate: z.string().nullable(),
  userId,
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type TaskContract = z.infer<typeof taskContract>;

export const userContract = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  createdAt: z.string(),
});
export type UserContract = z.infer<typeof userContract>;

export const authResponseContract = z.object({
  user: userContract,
  token: z.string(),
});
export type AuthResponseContract = z.infer<typeof authResponseContract>;

export const habitStreakContract = z.object({
  title: z.string(),
  streak: z.number(),
  color: z.string(),
});
export type HabitStreakContract = z.infer<typeof habitStreakContract>;

export const dashboardContract = z.object({
  tasks: z.object({
    total: z.number(),
    pending: z.number(),
    completed: z.number(),
    today: z.number(),
    overdue: z.number(),
    recent: z.array(
      z.object({
        id: z.string(),
        title: z.string(),
        completed: z.boolean(),
        priority: z.enum(['low', 'medium', 'high']),
        dueDate: z.string().nullable(),
      }),
    ),
  }),
  habits: z.object({
    total: z.number(),
    todayCheckIns: z.number(),
    bestStreak: z.number(),
    streaks: z.array(habitStreakContract),
  }),
  goals: z.object({
    active: z.number(),
    completed: z.number(),
    recent: z.array(
      z.object({
        id: z.string(),
        title: z.string(),
        type: z.string(),
        targetValue: z.number().nullable(),
        currentValue: z.number(),
        deadline: z.union([z.string(), z.null()]),
      }),
    ),
  }),
  studies: z.object({
    subjects: z.number(),
    weekSessions: z.number(),
    weekStudyHours: z.number(),
  }),
  notes: z.object({
    total: z.number(),
    recent: z.array(
      z.object({
        id: z.string(),
        title: z.string(),
        updatedAt: z.string(),
      }),
    ),
  }),
});
export type DashboardContract = z.infer<typeof dashboardContract>;
