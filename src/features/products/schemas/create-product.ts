import { z } from "zod";

export const createProductSchema = z.object({
  name: z.string().min(2, "Name is required"),
  description: z.string().min(10, "Describe the product (min 10 characters)"),
  category: z.string().min(1, "Select a category"),
  brand: z.string().min(1, "Brand is required"),
  images: z
    .array(
      z.object({
        url: z
          .string()
          .refine(
            (v) => v === "" || /^https?:\/\/.+/i.test(v),
            "Enter a valid image URL"
          ),
      })
    )
    .min(1)
    .refine((arr) => arr.some((i) => i.url.length > 0), {
      message: "Add at least one image URL",
    }),
  price: z.number().positive("Base price must be greater than 0"),
  discountPrice: z.number().min(0).optional(),
  tax: z.number().min(0).max(100),
  sku: z.string().min(2, "SKU is required"),
  stock: z.number().int().min(0),
  warehouse: z.string().min(1, "Select a warehouse"),
  availability: z.enum(["available", "unavailable", "preorder"]),
  weight: z.number().positive("Weight must be greater than 0"),
  length: z.number().positive("Length is required"),
  width: z.number().positive("Width is required"),
  height: z.number().positive("Height is required"),
  deliveryNotes: z.string().optional(),
});

export type CreateProductFormValues = z.infer<typeof createProductSchema>;

export const CREATE_PRODUCT_DEFAULTS: CreateProductFormValues = {
  name: "",
  description: "",
  category: "",
  brand: "Nordic Craft Co",
  images: [{ url: "" }],
  price: 0,
  discountPrice: undefined,
  tax: 8.5,
  sku: "",
  stock: 0,
  warehouse: "",
  availability: "available",
  weight: 0,
  length: 0,
  width: 0,
  height: 0,
  deliveryNotes: "",
};

export const WIZARD_STEPS = [
  { id: 1, title: "Basic", description: "Name and category" },
  { id: 2, title: "Media", description: "Product images" },
  { id: 3, title: "Pricing", description: "Price and tax" },
  { id: 4, title: "Inventory", description: "Stock and SKU" },
  { id: 5, title: "Shipping", description: "Weight and size" },
] as const;

export const STEP_FIELDS: Record<number, (keyof CreateProductFormValues)[]> = {
  1: ["name", "description", "category", "brand"],
  2: ["images"],
  3: ["price", "discountPrice", "tax"],
  4: ["sku", "stock", "warehouse", "availability"],
  5: ["weight", "length", "width", "height", "deliveryNotes"],
};
