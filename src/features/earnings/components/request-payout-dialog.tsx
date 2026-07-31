"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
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
import { formatCurrency } from "@/lib/utils";

const payoutSchema = z.object({
  amount: z
    .number()
    .positive("Enter an amount greater than 0"),
  note: z.string().optional(),
});

type PayoutFormValues = z.infer<typeof payoutSchema>;

interface RequestPayoutDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  availableBalance: number;
}

export function RequestPayoutDialog({
  open,
  onOpenChange,
  availableBalance,
}: RequestPayoutDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PayoutFormValues>({
    resolver: zodResolver(payoutSchema),
    defaultValues: { amount: availableBalance, note: "" },
  });

  useEffect(() => {
    if (open) {
      reset({ amount: availableBalance, note: "" });
    }
  }, [open, availableBalance, reset]);

  const onSubmit = async (values: PayoutFormValues) => {
    if (values.amount > availableBalance) {
      toast.error("Amount exceeds available balance");
      return;
    }
    await new Promise((r) => setTimeout(r, 500));
    toast.success("Payout requested", {
      description: `${formatCurrency(values.amount)} will be sent to your bank account.`,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Request payout</DialogTitle>
          <DialogDescription>
            Available balance: {formatCurrency(availableBalance)}. Funds
            typically arrive in 1–3 business days.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
          noValidate
        >
          <div className="space-y-2">
            <Label htmlFor="payout-amount">Amount</Label>
            <Input
              id="payout-amount"
              type="number"
              step="0.01"
              aria-invalid={!!errors.amount}
              {...register("amount", { valueAsNumber: true })}
            />
            {errors.amount ? (
              <p className="text-sm text-destructive">
                {errors.amount.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="payout-note">Note (optional)</Label>
            <Input
              id="payout-note"
              placeholder="Weekly settlement"
              {...register("note")}
            />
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
              {isSubmitting ? "Submitting…" : "Request payout"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
