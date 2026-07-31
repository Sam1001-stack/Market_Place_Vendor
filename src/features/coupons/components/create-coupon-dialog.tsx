"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  CREATE_COUPON_DEFAULTS,
  createCouponSchema,
  type CreateCouponFormValues,
} from "@/features/coupons/schemas/create-coupon";

interface CreateCouponDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateCouponDialog({
  open,
  onOpenChange,
}: CreateCouponDialogProps) {
  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CreateCouponFormValues>({
    resolver: zodResolver(createCouponSchema),
    defaultValues: CREATE_COUPON_DEFAULTS,
  });

  useEffect(() => {
    if (!open) reset(CREATE_COUPON_DEFAULTS);
  }, [open, reset]);

  const onSubmit = async (values: CreateCouponFormValues) => {
    await new Promise((r) => setTimeout(r, 400));
    toast.success("Coupon created", {
      description: `Code ${values.code.toUpperCase()} is ready.`,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Create coupon</DialogTitle>
          <DialogDescription>
            Issue a promo code with usage limits and date range.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
          noValidate
        >
          <div className="space-y-2">
            <Label htmlFor="coupon-code">Code</Label>
            <Input
              id="coupon-code"
              placeholder="NORDIC10"
              className="uppercase"
              aria-invalid={!!errors.code}
              {...register("code", {
                onChange: (e) =>
                  setValue("code", e.target.value.toUpperCase(), {
                    shouldValidate: true,
                  }),
              })}
            />
            {errors.code ? (
              <p className="text-sm text-destructive">{errors.code.message}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="coupon-desc">Description</Label>
            <Textarea
              id="coupon-desc"
              placeholder="10% off orders over $100"
              rows={2}
              aria-invalid={!!errors.description}
              {...register("description")}
            />
            {errors.description ? (
              <p className="text-sm text-destructive">
                {errors.description.message}
              </p>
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
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="percentage">Percentage</SelectItem>
                      <SelectItem value="fixed">Fixed amount</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="coupon-value">Value</Label>
              <Input
                id="coupon-value"
                type="number"
                step="0.01"
                aria-invalid={!!errors.value}
                {...register("value", { valueAsNumber: true })}
              />
              {errors.value ? (
                <p className="text-sm text-destructive">
                  {errors.value.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="coupon-min">Min order</Label>
              <Input
                id="coupon-min"
                type="number"
                step="0.01"
                aria-invalid={!!errors.minOrder}
                {...register("minOrder", { valueAsNumber: true })}
              />
              {errors.minOrder ? (
                <p className="text-sm text-destructive">
                  {errors.minOrder.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="coupon-max">Max uses</Label>
              <Input
                id="coupon-max"
                type="number"
                aria-invalid={!!errors.maxUses}
                {...register("maxUses", { valueAsNumber: true })}
              />
              {errors.maxUses ? (
                <p className="text-sm text-destructive">
                  {errors.maxUses.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="coupon-start">Start date</Label>
              <Input
                id="coupon-start"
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
              <Label htmlFor="coupon-end">End date</Label>
              <Input
                id="coupon-end"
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

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating…" : "Create coupon"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
