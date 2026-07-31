"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { products } from "@/data/mock-data";
import {
  CREATE_DISCOUNT_DEFAULTS,
  createDiscountSchema,
  type CreateDiscountFormValues,
} from "@/features/discounts/schemas/create-discount";

interface CreateDiscountSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateDiscountSheet({
  open,
  onOpenChange,
}: CreateDiscountSheetProps) {
  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateDiscountFormValues>({
    resolver: zodResolver(createDiscountSchema),
    defaultValues: CREATE_DISCOUNT_DEFAULTS,
  });

  const productScope = watch("productScope");
  const selectedProducts = watch("products") ?? [];

  useEffect(() => {
    if (!open) reset(CREATE_DISCOUNT_DEFAULTS);
  }, [open, reset]);

  const onSubmit = async (values: CreateDiscountFormValues) => {
    await new Promise((r) => setTimeout(r, 400));
    toast.success("Discount created", {
      description: `${values.name} is ready to go live.`,
    });
    onOpenChange(false);
  };

  const toggleProduct = (id: string, checked: boolean) => {
    const next = checked
      ? [...selectedProducts, id]
      : selectedProducts.filter((p) => p !== id);
    setValue("products", next, { shouldValidate: true });
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-full flex-col sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Create discount</SheetTitle>
          <SheetDescription>
            Set up a campaign with type, value, dates, and product scope.
          </SheetDescription>
        </SheetHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-6 flex flex-1 flex-col gap-5"
          noValidate
        >
          <div className="space-y-2">
            <Label htmlFor="discount-name">Campaign name</Label>
            <Input
              id="discount-name"
              placeholder="Summer Furniture Sale"
              aria-invalid={!!errors.name}
              {...register("name")}
            />
            {errors.name ? (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Type</Label>
              <Controller
                name="type"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="percentage">Percentage</SelectItem>
                      <SelectItem value="fixed">Fixed amount</SelectItem>
                      <SelectItem value="bogo">BOGO</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.type ? (
                <p className="text-sm text-destructive">{errors.type.message}</p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="discount-value">Value</Label>
              <Input
                id="discount-value"
                type="number"
                step="0.01"
                aria-invalid={!!errors.value}
                {...register("value", { valueAsNumber: true })}
              />
              {errors.value ? (
                <p className="text-sm text-destructive">{errors.value.message}</p>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="discount-start">Start date</Label>
              <Input
                id="discount-start"
                type="date"
                aria-invalid={!!errors.startDate}
                {...register("startDate")}
              />
              {errors.startDate ? (
                <p className="text-sm text-destructive">
                  {errors.startDate.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="discount-end">End date</Label>
              <Input
                id="discount-end"
                type="date"
                aria-invalid={!!errors.endDate}
                {...register("endDate")}
              />
              {errors.endDate ? (
                <p className="text-sm text-destructive">
                  {errors.endDate.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Product scope</Label>
            <Controller
              name="productScope"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All products</SelectItem>
                    <SelectItem value="selected">Selected products</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          {productScope === "selected" ? (
            <div className="space-y-2">
              <Label>Products</Label>
              <div className="max-h-48 space-y-2 overflow-y-auto rounded-md border p-3">
                {products
                  .filter((p) => p.status === "active")
                  .map((product) => (
                    <label
                      key={product.id}
                      className="flex cursor-pointer items-center gap-2 text-sm"
                    >
                      <Checkbox
                        checked={selectedProducts.includes(product.id)}
                        onCheckedChange={(checked) =>
                          toggleProduct(product.id, checked === true)
                        }
                      />
                      <span className="truncate">{product.name}</span>
                    </label>
                  ))}
              </div>
              {errors.products ? (
                <p className="text-sm text-destructive">
                  {errors.products.message}
                </p>
              ) : null}
            </div>
          ) : null}

          <SheetFooter className="mt-auto gap-2 sm:space-x-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating…" : "Create discount"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
