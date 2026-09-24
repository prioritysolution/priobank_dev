"use client";

import type { ReactNode } from "react";
import { Clock, Save } from "lucide-react";
import { UseFormReturn, useWatch } from "react-hook-form";
import { ClipLoader } from "react-spinners";
import { Form } from "@/src/components/ui/form";
import { Button } from "@/src/components/ui/button";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import InputField from "@/src/common/formFields/InputField";
import CheckboxField from "@/src/common/formFields/CheckboxField";
import { PageHeader, PageShell, PageShellContent } from "@/src/components/shared";
import type { LoginSettingsFormValues } from "@/src/container/HO/loginSettings/loginSettingsTypes";

const FieldHint = ({ children }: { children: ReactNode }) => (
  <p className="-mt-0.5 text-xs leading-snug text-slate-400">{children}</p>
);

const LoginSettingsComponent = ({
  form,
  loading,
  saving,
  onSave,
}: {
  form: UseFormReturn<LoginSettingsFormValues>;
  loading: boolean;
  saving: boolean;
  onSave: (data: LoginSettingsFormValues) => Promise<boolean>;
}) => {
  const expirationEnabled = useWatch({
    control: form.control,
    name: "expirationEnabled",
  });

  return (
    <PageShell className="min-w-0 max-w-full overflow-hidden">
      <PageHeader
        title="Login & Password Policy"
        description="Attempt limits, account lock, and password rules for all users"
        action={
          <Button
            type="submit"
            form="loginSettingsForm"
            disabled={loading || saving}
            className="h-9 gap-2 bg-[#00264D] px-4 text-sm font-semibold text-white hover:brightness-110"
          >
            {saving ? (
              <ClipLoader size={14} color="#fff" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save rules
          </Button>
        }
      />

      <PageShellContent className="min-w-0 max-w-full overflow-x-hidden bg-slate-100/80">
        {loading ? (
          <div className="flex min-h-[280px] items-center justify-center">
            <ClipLoader size={28} color="#00264D" />
          </div>
        ) : (
          <ScrollArea className="w-full">
            <Form {...form}>
              <form
                id="loginSettingsForm"
                onSubmit={form.handleSubmit(onSave)}
                className="pb-4"
              >
                <div className="grid gap-4 lg:grid-cols-2">
                  {/* Login attempt rules */}
                  <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                    <div className="mb-4">
                      <h2 className="text-base font-bold text-[#00264D] sm:text-lg">
                        Login attempt rules
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-slate-500 sm:text-sm">
                        How many failed sign-ins are allowed, how long the
                        account stays locked, and when the daily counter resets.
                      </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="flex flex-col gap-1.5">
                        <InputField
                          control={form.control}
                          name="maxAttempts"
                          label="Maximum attempts"
                          type="number"
                          isRequired
                          placeholder="e.g. 5"
                        />
                        <FieldHint>
                          Failed sign-ins allowed before the account locks.
                        </FieldHint>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <InputField
                          control={form.control}
                          name="lockMinutes"
                          label="Lock duration (minutes)"
                          type="number"
                          isRequired
                          placeholder="e.g. 15"
                        />
                        <FieldHint>
                          How long the account stays locked after the limit is
                          reached.
                        </FieldHint>
                      </div>

                      <div className="flex flex-col gap-1.5 sm:col-span-1">
                        <InputField
                          control={form.control}
                          name="dailyResetTime"
                          label="Daily reset time"
                          type="time"
                          isRequired
                          endContent={<Clock className="h-4 w-4" />}
                        />
                        <FieldHint>
                          Time each day when the attempt counter returns to
                          zero.
                        </FieldHint>
                      </div>
                    </div>
                  </section>

                  {/* Password policy */}
                  <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                    <div className="mb-4">
                      <h2 className="text-base font-bold text-[#00264D] sm:text-lg">
                        Password policy
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-slate-500 sm:text-sm">
                        Length, complexity, reuse, and expiry set by the
                        administrator.
                      </p>
                    </div>

                    <div className="flex flex-col gap-4">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="flex flex-col gap-1.5">
                          <InputField
                            control={form.control}
                            name="minLength"
                            label="Minimum characters"
                            type="number"
                            isRequired
                            placeholder="e.g. 8"
                          />
                          <FieldHint>
                            Shortest password a user may set.
                          </FieldHint>
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <InputField
                            control={form.control}
                            name="maxLength"
                            label="Maximum characters"
                            type="number"
                            isRequired
                            placeholder="e.g. 32"
                          />
                          <FieldHint>
                            Longest password a user may set. Must be at least
                            the minimum.
                          </FieldHint>
                        </div>
                      </div>

                      <div>
                        <p className="mb-2 text-xs font-semibold text-slate-600">
                          Complexity
                        </p>
                        <div className="grid gap-2 sm:grid-cols-2">
                          <CheckboxField
                            control={form.control}
                            name="requireUppercase"
                            label="Require an uppercase letter"
                            color="primary"
                          />
                          <CheckboxField
                            control={form.control}
                            name="requireLowercase"
                            label="Require a lowercase letter"
                            color="primary"
                          />
                          <CheckboxField
                            control={form.control}
                            name="requireDigit"
                            label="Require a number"
                            color="primary"
                          />
                          <CheckboxField
                            control={form.control}
                            name="requireSpecial"
                            label="Require a special character"
                            color="primary"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <InputField
                          control={form.control}
                          name="uniquePasswordCount"
                          label="Unique recent passwords"
                          type="number"
                          isRequired
                          placeholder="e.g. 5"
                        />
                        <FieldHint>
                          How many previous passwords a user cannot reuse. Use 0
                          to allow reuse.
                        </FieldHint>
                      </div>

                      <CheckboxField
                        control={form.control}
                        name="expirationEnabled"
                        label="Passwords expire"
                        color="primary"
                      />

                      {expirationEnabled ? (
                        <div className="flex flex-col gap-1.5">
                          <InputField
                            control={form.control}
                            name="expirationDays"
                            label="Expire after (days)"
                            type="number"
                            isRequired
                            placeholder="e.g. 90"
                          />
                          <FieldHint>
                            Days until a user must choose a new password.
                          </FieldHint>
                        </div>
                      ) : null}
                    </div>
                  </section>
                </div>
              </form>
            </Form>
          </ScrollArea>
        )}
      </PageShellContent>
    </PageShell>
  );
};

export default LoginSettingsComponent;
