import { z } from "zod";

export const createDiscountSchema = z.object({
  name: z.string().min(2, "Name is required"),
  type: z.enum(["percentage", "fixed", "bogo"], {
    message: "Select a discount type",
  }),
  value: z.number().positive("Value must be greater than 0"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  productScope: z.enum(["all", "selected"]),
  products: z.array(z.string()).optional(),
}).refine(
  (data) => new Date(data.endDate) >= new Date(data.startDate),
  { message: "End date must be after start date", path: ["endDate"] }
).refine(
  (data) =>
    data.productScope === "all" || (data.products && data.products.length > 0),
  { message: "Select at least one product", path: ["products"] }
);

export type CreateDiscountFormValues = z.infer<typeof createDiscountSchema>;

export const CREATE_DISCOUNT_DEFAULTS: CreateDiscountFormValues = {
  name: "",
  type: "percentage",
  value: 10,
  startDate: "",
  endDate: "",
  productScope: "all",
  products: [],
};
