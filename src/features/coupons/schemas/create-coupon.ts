import { z } from "zod";

export const createCouponSchema = z.object({
  code: z
    .string()
    .min(3, "Code must be at least 3 characters")
    .max(20, "Code is too long")
    .regex(/^[A-Z0-9_-]+$/i, "Use letters, numbers, dashes, or underscores"),
  description: z.string().min(5, "Description is required"),
  type: z.enum(["percentage", "fixed"], {
    message: "Select a coupon type",
  }),
  value: z.number().min(0, "Value must be 0 or greater"),
  minOrder: z.number().min(0, "Minimum order must be 0 or greater"),
  maxUses: z.number().int().positive("Max uses must be at least 1"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
}).refine(
  (data) => new Date(data.endDate) >= new Date(data.startDate),
  { message: "End date must be after start date", path: ["endDate"] }
);

export type CreateCouponFormValues = z.infer<typeof createCouponSchema>;

export const CREATE_COUPON_DEFAULTS: CreateCouponFormValues = {
  code: "",
  description: "",
  type: "percentage",
  value: 10,
  minOrder: 0,
  maxUses: 100,
  startDate: "",
  endDate: "",
};
