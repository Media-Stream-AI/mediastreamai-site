/** Input validation for public endpoints (zod). */
import { z } from 'zod';

import { INTERESTS, TIMELINES } from './validation-shared';
export { INTERESTS, TIMELINES };

const text = (min: number, max: number) =>
  z
    .string()
    .trim()
    .min(min)
    .max(max)
    // Strip control characters other than newline/tab.
    .transform((s) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ''));

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((s) => (s ? s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '') : undefined));

/** Configurator summary attached to an enquiry: flat, bounded, strings/numbers only. */
export const configurationSummarySchema = z
  .record(z.string().max(40), z.union([z.string().max(200), z.number().finite()]))
  .refine((r) => Object.keys(r).length <= 30, 'Too many configuration fields')
  .optional();

export const enquirySchema = z.object({
  name: text(2, 120),
  email: z.string().trim().toLowerCase().max(254).email(),
  organisation: text(1, 160),
  role: optionalText(120),
  country: optionalText(80),
  phone: z
    .string()
    .trim()
    .max(40)
    .regex(/^[+()0-9 .-]*$/, 'Invalid phone number')
    .optional()
    .or(z.literal('').transform(() => undefined)),
  interest: z.enum(INTERESTS),
  capacityMw: z.coerce.number().min(0).max(1000).optional(),
  timeline: z.enum(TIMELINES).optional(),
  message: text(10, 4000),
  consent: z.literal(true, { message: 'Consent is required to process your enquiry' }),
  configuration: configurationSummarySchema,
  // Anti-spam fields (not stored).
  website: z.string().max(200).optional(),
  startedAt: z.coerce.number().int().optional(),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;

export const MIN_FILL_MS = 3000;
export const MAX_FILL_MS = 1000 * 60 * 60 * 24;

/** Returns a reason when the submission looks automated. */
export function spamReason(input: EnquiryInput, now = Date.now()): string | null {
  if (input.website && input.website.trim() !== '') return 'honeypot';
  if (input.startedAt === undefined) return 'missing-timing';
  const elapsed = now - input.startedAt;
  if (elapsed < MIN_FILL_MS) return 'too-fast';
  if (elapsed > MAX_FILL_MS) return 'stale-form';
  const links = (input.message.match(/https?:\/\//gi) ?? []).length;
  if (links > 3) return 'too-many-links';
  return null;
}

export const configInputSchema = z.object({
  targetMw: z.coerce.number().min(0.5).max(400),
  basis: z.enum(['it', 'generation']),
  system: z.enum(['2mw', '4mw']),
  architecture: z.enum(['onsite', 'grid', 'hybrid']),
  pue: z.coerce.number().min(1).max(2),
  loadFactor: z.coerce.number().min(0.05).max(1),
  sofcEfficiency: z.coerce.number().min(0.3).max(0.7),
  generationRedundancy: z.enum(['N', 'N+1']),
  systemsOverride: z.coerce.number().int().min(0).max(100).optional(),
  deliveryDays: z.coerce.number().int().min(0).max(180),
  initialTrancheMw: z.coerce.number().min(0).max(400).optional(),
});

export const idempotencyKeySchema = z.string().regex(/^[A-Za-z0-9_-]{16,80}$/);
