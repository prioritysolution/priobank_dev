"use client";

import React, { useState } from "react";
import { Button } from "../ui/button";
import { Form } from "../ui/form";
import { ScrollArea } from "../ui/scroll-area";
import InputField from "@/src/common/formFields/InputField";

/* ── helpers ─────────────────────────────────────────────────────── */
const getInitials = (name?: string) =>
  name
    ? name
        .split(" ")
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "?";

/* ── icons ───────────────────────────────────────────────────────── */
const IconUser = () => (
  <svg viewBox="0 0 20 20" fill="currentColor" className="w-[15px] h-[15px]">
    <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" />
  </svg>
);

const IconPhone = () => (
  <svg viewBox="0 0 20 20" fill="currentColor" className="w-[15px] h-[15px]">
    <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
  </svg>
);

const IconMail = () => (
  <svg viewBox="0 0 20 20" fill="currentColor" className="w-[13px] h-[13px]">
    <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
    <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
  </svg>
);

/* ── skeleton ────────────────────────────────────────────────────── */
const ProfileSkeleton = () => (
  <div className="flex flex-col items-center gap-5 py-10 px-6 w-full">
    <div className="w-24 h-24 rounded-full bg-gray-200 animate-pulse" />
    <div className="flex flex-col items-center gap-2 w-full">
      <div className="h-4 w-40 rounded-lg bg-gray-200 animate-pulse" />
      <div className="h-3 w-56 rounded-lg bg-gray-200 animate-pulse" />
    </div>
    <div className="w-full max-w-xs flex flex-col gap-3 pt-2">
      {[120, 100, 80].map((w, i) => (
        <div key={i} className="flex items-center gap-3">
          <div className="h-3 w-20 rounded-lg bg-gray-200 animate-pulse" />
          <div
            className="h-3 rounded-lg bg-gray-200 animate-pulse"
            style={{ width: w }}
          />
        </div>
      ))}
    </div>
  </div>
);

/* ── stat item ───────────────────────────────────────────────────── */
const StatItem = ({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string;
}) => (
  <div className="flex items-start gap-3 py-3 border-b border-gray-100 last:border-none">
    <span className="mt-0.5 flex-shrink-0 text-indigo-400">{icon}</span>
    <div className="flex flex-col min-w-0">
      <span className="text-[0.68rem] font-medium tracking-[0.07em] uppercase text-gray-400">
        {label}
      </span>
      <span className="text-[0.88rem] font-semibold text-gray-800 truncate">
        {value ?? "—"}
      </span>
    </div>
  </div>
);

/* ── main component ──────────────────────────────────────────────── */
const Profile = ({ profileData, updatePasswdApi, form }: any) => {
  const loading = false;
  const [isEditing, setIsEditing] = useState(false);

  const onSubmit = () => {
    updatePasswdApi(form.getValues());
    setIsEditing(false);
  };

  return (
    <div className="w-full h-full flex justify-between bg-[#fefefe] rounded-lg">
      <div className="flex flex-col justify-start rounded-lg border-2 p-2 w-full gap-5 overflow-hidden">
        <div className="flex flex-col w-full h-full min-h-0">
          {/* ── body ── */}
          <ScrollArea className="flex-1 w-full">
            <div className="flex items-start justify-center w-full px-4 sm:px-8 py-10">
              {loading ? (
                <div className="w-full max-w-sm bg-white rounded-2xl shadow-sm border border-gray-100">
                  <ProfileSkeleton />
                </div>
              ) : (
                <div className="w-full max-w-sm bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-[fadeIn_0.4s_ease_both]">
                  {/* gradient top strip */}
                  <div className="h-[5px] bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-400" />

                  {/* avatar + name */}
                  <div className="flex flex-col items-center gap-3 pt-8 pb-6 px-6">
                    {/* avatar ring */}
                    <div
                      className="rounded-full p-[3px]"
                      style={{
                        background:
                          "conic-gradient(#4f46e5, #7c3aed, #a855f7, #4f46e5)",
                      }}
                    >
                      <div className="rounded-full p-[3px] bg-white">
                        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-50 to-violet-100 flex items-center justify-center text-indigo-600 text-3xl font-bold select-none font-serif">
                          {getInitials(profileData?.User_Name)}
                        </div>
                      </div>
                    </div>

                    {/* name */}
                    <div className="text-center">
                      <p className="text-gray-900 font-semibold text-lg leading-tight font-serif">
                        {profileData?.User_Name ?? "Unknown User"}
                      </p>

                      {/* email pill */}
                      <span className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full bg-gray-50 border border-gray-200 text-gray-500 text-[0.72rem]">
                        <IconMail />
                        {profileData?.Email_Id ?? "—"}
                      </span>
                    </div>
                  </div>

                  {/* divider */}
                  <div className="mx-6 border-t border-gray-100" />

                  {/* stat rows */}
                  <div className="px-6 py-2">
                    <StatItem
                      icon={<IconUser />}
                      label="Full Name"
                      value={profileData?.User_Name}
                    />
                    <StatItem
                      icon={<IconUser />}
                      label="Employee Name"
                      value={profileData?.Emp_Name}
                    />
                    <StatItem
                      icon={<IconPhone />}
                      label="Contact"
                      value={profileData?.Contact_No}
                    />
                  </div>

                  {/* edit form */}
                  {isEditing && (
                    <div className="px-6 pb-2 animate-[fadeIn_0.25s_ease_both]">
                      <div className="mx-0 border-t border-gray-100 mb-4" />
                      <Form {...form}>
                        <form
                          onSubmit={form.handleSubmit(onSubmit)}
                          className="space-y-3"
                        >
                          <InputField
                            control={form.control}
                            name="newPassword"
                            label="New Password"
                            placeholder="Enter new password"
                            type="password"
                          />
                          <InputField
                            control={form.control}
                            name="confirmPassword"
                            label="Confirm Password"
                            placeholder="Confirm new password"
                            type="password"
                          />

                          {/* Form actions inside the form */}
                          <div className="flex justify-end gap-2 pt-2">
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => {
                                setIsEditing(false);
                                form.reset();
                              }}
                              className="text-sm"
                            >
                              Cancel
                            </Button>
                            <Button type="submit" className="text-sm">
                              Save Changes
                            </Button>
                          </div>
                        </form>
                      </Form>
                    </div>
                  )}

                  {/* actions */}
                  <div className="px-4 py-3 flex justify-end gap-2">
                    {!isEditing && (
                      <Button
                        onClick={() => setIsEditing(true)}
                        className="flex items-center gap-1.5 text-sm"
                      >
                        Update Password
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      </div>
    </div>
  );
};

export default Profile;
