"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { getDashboardData } from "@/lib/api/vendor";

const storeSchema = z.object({
  storeName: z.string().min(2, "Store name is required"),
  description: z.string().min(10, "Add a short store description"),
  logo: z
    .string()
    .refine(
      (v) => v === "" || /^https?:\/\/.+/i.test(v),
      "Enter a valid logo URL"
    ),
  banner: z
    .string()
    .refine(
      (v) => v === "" || /^https?:\/\/.+/i.test(v),
      "Enter a valid banner URL"
    ),
});

const businessSchema = z.object({
  taxId: z.string().min(5, "Tax ID is required"),
  accountName: z.string().min(2, "Account name is required"),
  accountNumber: z.string().min(4, "Account number is required"),
  bankName: z.string().min(2, "Bank name is required"),
  routingNumber: z.string().min(4, "Routing number is required"),
});

type StoreFormValues = z.infer<typeof storeSchema>;
type BusinessFormValues = z.infer<typeof businessSchema>;

interface NotificationSettings {
  orderEmail: boolean;
  lowStock: boolean;
  payoutAlerts: boolean;
}

export function SettingsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["settings", "vendor"],
    queryFn: getDashboardData,
  });

  const [notifications, setNotifications] = useState<NotificationSettings>({
    orderEmail: true,
    lowStock: true,
    payoutAlerts: true,
  });

  const storeForm = useForm<StoreFormValues>({
    resolver: zodResolver(storeSchema),
    defaultValues: {
      storeName: "",
      description: "",
      logo: "",
      banner: "",
    },
  });

  const businessForm = useForm<BusinessFormValues>({
    resolver: zodResolver(businessSchema),
    defaultValues: {
      taxId: "NO-998-774-221",
      accountName: "Nordic Craft Co AS",
      accountNumber: "4821",
      bankName: "DNB Bank ASA",
      routingNumber: "1201",
    },
  });

  useEffect(() => {
    if (data?.vendor) {
      storeForm.reset({
        storeName: data.vendor.storeName,
        description: data.vendor.description ?? "",
        logo: data.vendor.logo ?? "",
        banner: data.vendor.banner ?? "",
      });
    }
  }, [data, storeForm]);

  const onSaveStore = async (values: StoreFormValues) => {
    await new Promise((r) => setTimeout(r, 400));
    toast.success("Store profile saved", {
      description: `${values.storeName} was updated.`,
    });
  };

  const onSaveBusiness = async (values: BusinessFormValues) => {
    await new Promise((r) => setTimeout(r, 400));
    toast.success("Business details saved", {
      description: `Payout account ending ${values.accountNumber} updated.`,
    });
  };

  const updateNotification = (
    key: keyof NotificationSettings,
    checked: boolean
  ) => {
    setNotifications((prev) => ({ ...prev, [key]: checked }));
    toast.success("Notification preference updated");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Store profile, business details, and notification preferences."
      />

      <Tabs defaultValue="store">
        <TabsList>
          <TabsTrigger value="store">Store Profile</TabsTrigger>
          <TabsTrigger value="business">Business</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
        </TabsList>

        <TabsContent value="store" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Store profile</CardTitle>
              <CardDescription>
                Public details shown on your marketplace storefront.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-9 w-full" />
                  <Skeleton className="h-24 w-full" />
                  <Skeleton className="h-9 w-full" />
                </div>
              ) : (
                <form
                  onSubmit={storeForm.handleSubmit(onSaveStore)}
                  className="space-y-4"
                  noValidate
                >
                  <div className="space-y-2">
                    <Label htmlFor="store-name">Store name</Label>
                    <Input
                      id="store-name"
                      aria-invalid={!!storeForm.formState.errors.storeName}
                      {...storeForm.register("storeName")}
                    />
                    {storeForm.formState.errors.storeName ? (
                      <p className="text-sm text-destructive">
                        {storeForm.formState.errors.storeName.message}
                      </p>
                    ) : null}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="store-desc">Description</Label>
                    <Textarea
                      id="store-desc"
                      rows={4}
                      aria-invalid={!!storeForm.formState.errors.description}
                      {...storeForm.register("description")}
                    />
                    {storeForm.formState.errors.description ? (
                      <p className="text-sm text-destructive">
                        {storeForm.formState.errors.description.message}
                      </p>
                    ) : null}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="store-logo">Logo URL</Label>
                      <Input
                        id="store-logo"
                        placeholder="https://"
                        aria-invalid={!!storeForm.formState.errors.logo}
                        {...storeForm.register("logo")}
                      />
                      {storeForm.formState.errors.logo ? (
                        <p className="text-sm text-destructive">
                          {storeForm.formState.errors.logo.message}
                        </p>
                      ) : null}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="store-banner">Banner URL</Label>
                      <Input
                        id="store-banner"
                        placeholder="https://"
                        aria-invalid={!!storeForm.formState.errors.banner}
                        {...storeForm.register("banner")}
                      />
                      {storeForm.formState.errors.banner ? (
                        <p className="text-sm text-destructive">
                          {storeForm.formState.errors.banner.message}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      disabled={storeForm.formState.isSubmitting}
                    >
                      {storeForm.formState.isSubmitting
                        ? "Saving…"
                        : "Save changes"}
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="business" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Business & payouts</CardTitle>
              <CardDescription>
                Tax identity and bank account used for settlements.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={businessForm.handleSubmit(onSaveBusiness)}
                className="space-y-4"
                noValidate
              >
                <div className="space-y-2">
                  <Label htmlFor="tax-id">Tax ID</Label>
                  <Input
                    id="tax-id"
                    aria-invalid={!!businessForm.formState.errors.taxId}
                    {...businessForm.register("taxId")}
                  />
                  {businessForm.formState.errors.taxId ? (
                    <p className="text-sm text-destructive">
                      {businessForm.formState.errors.taxId.message}
                    </p>
                  ) : null}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="account-name">Account name</Label>
                    <Input
                      id="account-name"
                      aria-invalid={
                        !!businessForm.formState.errors.accountName
                      }
                      {...businessForm.register("accountName")}
                    />
                    {businessForm.formState.errors.accountName ? (
                      <p className="text-sm text-destructive">
                        {businessForm.formState.errors.accountName.message}
                      </p>
                    ) : null}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bank-name">Bank name</Label>
                    <Input
                      id="bank-name"
                      aria-invalid={!!businessForm.formState.errors.bankName}
                      {...businessForm.register("bankName")}
                    />
                    {businessForm.formState.errors.bankName ? (
                      <p className="text-sm text-destructive">
                        {businessForm.formState.errors.bankName.message}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="account-number">Account number</Label>
                    <Input
                      id="account-number"
                      aria-invalid={
                        !!businessForm.formState.errors.accountNumber
                      }
                      {...businessForm.register("accountNumber")}
                    />
                    {businessForm.formState.errors.accountNumber ? (
                      <p className="text-sm text-destructive">
                        {businessForm.formState.errors.accountNumber.message}
                      </p>
                    ) : null}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="routing">Routing number</Label>
                    <Input
                      id="routing"
                      aria-invalid={
                        !!businessForm.formState.errors.routingNumber
                      }
                      {...businessForm.register("routingNumber")}
                    />
                    {businessForm.formState.errors.routingNumber ? (
                      <p className="text-sm text-destructive">
                        {businessForm.formState.errors.routingNumber.message}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button
                    type="submit"
                    disabled={businessForm.formState.isSubmitting}
                  >
                    {businessForm.formState.isSubmitting
                      ? "Saving…"
                      : "Save changes"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Notifications</CardTitle>
              <CardDescription>
                Choose which alerts you receive by email.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <p className="text-sm font-medium">Order emails</p>
                  <p className="text-sm text-muted-foreground">
                    New orders, cancellations, and returns.
                  </p>
                </div>
                <Switch
                  checked={notifications.orderEmail}
                  onCheckedChange={(checked) =>
                    updateNotification("orderEmail", checked)
                  }
                />
              </div>
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <p className="text-sm font-medium">Low stock alerts</p>
                  <p className="text-sm text-muted-foreground">
                    When inventory drops below your threshold.
                  </p>
                </div>
                <Switch
                  checked={notifications.lowStock}
                  onCheckedChange={(checked) =>
                    updateNotification("lowStock", checked)
                  }
                />
              </div>
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <p className="text-sm font-medium">Payout alerts</p>
                  <p className="text-sm text-muted-foreground">
                    Settlement status and failed payout notices.
                  </p>
                </div>
                <Switch
                  checked={notifications.payoutAlerts}
                  onCheckedChange={(checked) =>
                    updateNotification("payoutAlerts", checked)
                  }
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
