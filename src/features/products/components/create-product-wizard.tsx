"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Check, ImagePlus, Plus, Trash2, Upload } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { getMeta } from "@/lib/api/vendor";
import {
  CREATE_PRODUCT_DEFAULTS,
  createProductSchema,
  STEP_FIELDS,
  WIZARD_STEPS,
  type CreateProductFormValues,
} from "@/features/products/schemas/create-product";

export function CreateProductWizard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const { data: meta } = useQuery({
    queryKey: ["meta"],
    queryFn: getMeta,
  });

  const form = useForm<CreateProductFormValues>({
    resolver: zodResolver(createProductSchema),
    defaultValues: CREATE_PRODUCT_DEFAULTS,
    mode: "onTouched",
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "images",
  });

  const {
    register,
    control,
    formState: { errors },
    trigger,
    handleSubmit,
  } = form;

  async function goNext() {
    const fieldsToValidate = STEP_FIELDS[step];
    const valid = await trigger(fieldsToValidate);
    if (valid) setStep((s) => Math.min(5, s + 1));
  }

  function goBack() {
    setStep((s) => Math.max(1, s - 1));
  }

  async function onSubmit(values: CreateProductFormValues) {
    setSubmitting(true);
    try {
      // Mock create — wire to API later
      await new Promise((r) => setTimeout(r, 600));
      console.info("create product", values);
      toast.success("Product created", {
        description: `${values.name} is ready in your catalog.`,
      });
      router.push("/products");
    } catch {
      toast.error("Failed to create product");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Create Product"
        description="Add a new product to your catalog in five steps."
        actions={
          <Button variant="outline" onClick={() => router.push("/products")}>
            Cancel
          </Button>
        }
      />

      <nav className="flex items-center gap-1 overflow-x-auto pb-1">
        {WIZARD_STEPS.map((s, index) => {
          const active = step === s.id;
          const done = step > s.id;
          return (
            <div key={s.id} className="flex min-w-0 flex-1 items-center gap-1">
              <button
                type="button"
                onClick={() => done && setStep(s.id)}
                className={cn(
                  "flex w-full items-center gap-2 rounded-md px-2 py-2 text-left transition-colors",
                  active && "bg-primary/10",
                  done && "cursor-pointer hover:bg-muted"
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                    done && "bg-primary text-primary-foreground",
                    active && !done && "bg-primary text-primary-foreground",
                    !active && !done && "bg-muted text-muted-foreground"
                  )}
                >
                  {done ? <Check className="h-3.5 w-3.5" /> : s.id}
                </span>
                <span className="min-w-0">
                  <span
                    className={cn(
                      "block truncate text-xs font-medium",
                      active ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    {s.title}
                  </span>
                  <span className="hidden truncate text-[11px] text-muted-foreground sm:block">
                    {s.description}
                  </span>
                </span>
              </button>
              {index < WIZARD_STEPS.length - 1 ? (
                <div className="hidden h-px w-3 shrink-0 bg-border sm:block" />
              ) : null}
            </div>
          );
        })}
      </nav>

      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit(onSubmit)}>
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.18 }}
                className="space-y-4"
              >
                {step === 1 && (
                  <>
                    <Field
                      label="Product name"
                      error={errors.name?.message}
                      htmlFor="name"
                    >
                      <Input id="name" placeholder="Solid Oak Dining Table" {...register("name")} />
                    </Field>
                    <Field
                      label="Description"
                      error={errors.description?.message}
                      htmlFor="description"
                    >
                      <Textarea
                        id="description"
                        rows={4}
                        placeholder="Describe materials, dimensions, and care…"
                        {...register("description")}
                      />
                    </Field>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field
                        label="Category"
                        error={errors.category?.message}
                        htmlFor="category"
                      >
                        <Controller
                          control={control}
                          name="category"
                          render={({ field }) => (
                            <Select value={field.value} onValueChange={field.onChange}>
                              <SelectTrigger id="category">
                                <SelectValue placeholder="Select category" />
                              </SelectTrigger>
                              <SelectContent>
                                {(meta?.categories ?? []).map((c) => (
                                  <SelectItem key={c} value={c}>
                                    {c}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          )}
                        />
                      </Field>
                      <Field
                        label="Brand"
                        error={errors.brand?.message}
                        htmlFor="brand"
                      >
                        <Input id="brand" {...register("brand")} />
                      </Field>
                    </div>
                  </>
                )}

                {step === 2 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-muted-foreground">
                        Add image URLs or use the upload placeholder.
                      </p>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => append({ url: "" })}
                        disabled={fields.length >= 5}
                      >
                        <Plus className="h-4 w-4" />
                        Add image
                      </Button>
                    </div>

                    <div className="rounded-lg border border-dashed p-6 text-center">
                      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                        <Upload className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <p className="mt-2 text-sm font-medium">Upload images</p>
                      <p className="text-xs text-muted-foreground">
                        Drag & drop placeholder — use URLs below for now
                      </p>
                      <Button type="button" variant="secondary" size="sm" className="mt-3" disabled>
                        <ImagePlus className="h-4 w-4" />
                        Choose files
                      </Button>
                    </div>

                    {fields.map((field, index) => (
                      <div key={field.id} className="flex gap-2">
                        <div className="flex-1">
                          <Input
                            placeholder="https://…"
                            {...register(`images.${index}.url`)}
                          />
                          {errors.images?.[index]?.url ? (
                            <p className="mt-1 text-xs text-destructive">
                              {errors.images[index]?.url?.message}
                            </p>
                          ) : null}
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          disabled={fields.length <= 1}
                          onClick={() => remove(index)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    {typeof errors.images?.message === "string" ? (
                      <p className="text-xs text-destructive">{errors.images.message}</p>
                    ) : null}
                  </div>
                )}

                {step === 3 && (
                  <div className="grid gap-4 sm:grid-cols-3">
                    <Field label="Base price" error={errors.price?.message} htmlFor="price">
                      <Input
                        id="price"
                        type="number"
                        step="0.01"
                        min="0"
                        {...register("price", { valueAsNumber: true })}
                      />
                    </Field>
                    <Field
                      label="Discount price"
                      error={errors.discountPrice?.message}
                      htmlFor="discountPrice"
                    >
                      <Input
                        id="discountPrice"
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="Optional"
                        {...register("discountPrice", {
                          setValueAs: (v) =>
                            v === "" || v === undefined || v === null
                              ? undefined
                              : Number(v),
                        })}
                      />
                    </Field>
                    <Field label="Tax %" error={errors.tax?.message} htmlFor="tax">
                      <Input
                        id="tax"
                        type="number"
                        step="0.1"
                        min="0"
                        max="100"
                        {...register("tax", { valueAsNumber: true })}
                      />
                    </Field>
                  </div>
                )}

                {step === 4 && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="SKU" error={errors.sku?.message} htmlFor="sku">
                      <Input id="sku" placeholder="NCC-FUR-001" {...register("sku")} />
                    </Field>
                    <Field
                      label="Stock quantity"
                      error={errors.stock?.message}
                      htmlFor="stock"
                    >
                      <Input
                        id="stock"
                        type="number"
                        min="0"
                        {...register("stock", { valueAsNumber: true })}
                      />
                    </Field>
                    <Field
                      label="Warehouse"
                      error={errors.warehouse?.message}
                      htmlFor="warehouse"
                    >
                      <Controller
                        control={control}
                        name="warehouse"
                        render={({ field }) => (
                          <Select value={field.value} onValueChange={field.onChange}>
                            <SelectTrigger id="warehouse">
                              <SelectValue placeholder="Select warehouse" />
                            </SelectTrigger>
                            <SelectContent>
                              {(meta?.warehouses ?? []).map((w) => (
                                <SelectItem key={w} value={w}>
                                  {w}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </Field>
                    <Field
                      label="Availability"
                      error={errors.availability?.message}
                      htmlFor="availability"
                    >
                      <Controller
                        control={control}
                        name="availability"
                        render={({ field }) => (
                          <Select value={field.value} onValueChange={field.onChange}>
                            <SelectTrigger id="availability">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="available">Available</SelectItem>
                              <SelectItem value="unavailable">Unavailable</SelectItem>
                              <SelectItem value="preorder">Pre-order</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </Field>
                  </div>
                )}

                {step === 5 && (
                  <>
                    <div className="grid gap-4 sm:grid-cols-4">
                      <Field label="Weight (kg)" error={errors.weight?.message} htmlFor="weight">
                        <Input
                          id="weight"
                          type="number"
                          step="0.1"
                          min="0"
                          {...register("weight", { valueAsNumber: true })}
                        />
                      </Field>
                      <Field label="Length (cm)" error={errors.length?.message} htmlFor="length">
                        <Input
                          id="length"
                          type="number"
                          step="0.1"
                          min="0"
                          {...register("length", { valueAsNumber: true })}
                        />
                      </Field>
                      <Field label="Width (cm)" error={errors.width?.message} htmlFor="width">
                        <Input
                          id="width"
                          type="number"
                          step="0.1"
                          min="0"
                          {...register("width", { valueAsNumber: true })}
                        />
                      </Field>
                      <Field label="Height (cm)" error={errors.height?.message} htmlFor="height">
                        <Input
                          id="height"
                          type="number"
                          step="0.1"
                          min="0"
                          {...register("height", { valueAsNumber: true })}
                        />
                      </Field>
                    </div>
                    <Field
                      label="Delivery notes"
                      error={errors.deliveryNotes?.message}
                      htmlFor="deliveryNotes"
                    >
                      <Textarea
                        id="deliveryNotes"
                        rows={3}
                        placeholder="Special handling, assembly, fragile…"
                        {...register("deliveryNotes")}
                      />
                    </Field>
                  </>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="mt-8 flex items-center justify-between border-t pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={goBack}
                disabled={step === 1}
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
              {step < 5 ? (
                <Button type="button" onClick={goNext}>
                  Next
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Creating…" : "Create product"}
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}
