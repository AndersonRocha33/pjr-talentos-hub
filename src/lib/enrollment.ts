import { z } from "zod";

export const enrollmentRequest = z.strictObject({
  name: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/\p{L}/u)
    .regex(/^[^\u0000-\u001f\u007f]+$/),
  phone: z
    .string()
    .trim()
    .max(22)
    .regex(/^[0-9 +().-]+$/)
    .transform((value) => value.replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, ""))
    .pipe(z.string().regex(/^[1-9]\d{9,10}$/)),
  segment: z.enum(["infantil", "fundamental", "medio"]),
  question: z
    .string()
    .trim()
    .max(400)
    .refine((s) => !s.includes("\0")),
  consent: z.literal(true),
  website: z.literal(""),
});
