import { createServerFn } from "@tanstack/react-start";
import type { z } from "zod";
import type { enrollmentRequest } from "./enrollment";

export const requestContact = createServerFn({ method: "POST" })
  .validator((input: z.input<typeof enrollmentRequest>) => input)
  .handler(async ({ data }) => {
    const { receiveEnrollment } = await import("./enrollment.server");
    return receiveEnrollment(data);
  });
