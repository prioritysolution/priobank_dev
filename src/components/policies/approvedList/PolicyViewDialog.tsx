"use client";

import { useState } from "react";
import { useSelector } from "react-redux";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { Button } from "@/src/components/ui/button";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import { FileText, User, Building2, Users, Printer, X } from "lucide-react";

// ── Types ─────────────────────────────────────────────────────────────────────
interface PolicyData {
  Policy_Id: number;
  Branch_Id?: number;
  Branch_Name?: string;
  Branch_Code?: string;
  Type_Cd?: number;
  Type_Name?: string;
  Plan_Id?: number;
  Plan_Name?: string;
  Member_Id?: number;
  Policy_No?: string;
  Certificate_No?: string;
  Collector_Id?: number;
  Ref_Name?: string;
  Ref_Mobile?: string;
  Policy_Amount?: string | number;
  Maturity_Amount?: string | number;
  Policy_Date?: string;
  Maturity_Date?: string;
  Member_Code?: string;
  Name?: string;
  Mobile?: string;
  Ref_Code?: string;
  Paid_Data?: string;
  nom_data?: any[] | string;
  joint_data?: any[] | string;
  Created_Date?: string;
  [key: string]: any;
}

interface PaidDataItem {
  Amount: number;
  Branch: string;
  Paid_Id: number;
  Paid_Date: string;
  Branch_Code: string;
  Collector_Code: string;
  Collector_Name: string;
  Purp_Id?: number;
  Is_Deleted?: number | string | boolean;
}

interface PolicyViewDialogProps {
  open: boolean;
  onClose: () => void;
  policy: PolicyData | null;
  onGenerateReceipt?: (paidId: number | string) => void;
}

type TabKey = "details" | "payments" | "nominees" | "joint";

// ── Utility Functions ──────────────────────────────────────────────────────────
const formatDate = (dateStr?: string) => {
  if (!dateStr) return "—";
  try {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
};

const formatCurrency = (amount?: string | number) => {
  if (!amount) return "—";
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  if (isNaN(num)) return "—";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(num);
};

// List APIs are inconsistent: nominee / joint data may arrive as an array,
// a JSON string, or under a differently-cased key.
const toArray = (value: unknown): any[] => {
  if (Array.isArray(value)) return value;
  if (typeof value === "string" && value.trim()) {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed;
      return parsed && typeof parsed === "object" ? [parsed] : [];
    } catch {
      return [];
    }
  }
  if (value && typeof value === "object") return [value];
  return [];
};

const pickList = (source: Record<string, any>, keys: string[]) => {
  for (const key of keys) {
    const list = toArray(source?.[key]);
    if (list.length > 0) return list;
  }
  return [];
};

// ── Sub-components ─────────────────────────────────────────────────────────────
function SectionTitle({
  icon: Icon,
  label,
  iconColor,
}: {
  icon: React.ElementType;
  label: string;
  iconColor: string;
}) {
  return (
    <div className="flex items-center gap-2 mb-4 pb-2 border-b border-gray-100">
      <Icon className={`h-4 w-4 ${iconColor}`} />
      <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
        {label}
      </h3>
    </div>
  );
}

function DataField({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-gray-400 font-medium">{label}</span>
      <span
        className={`text-sm font-semibold ${highlight ? "text-blue-600" : "text-gray-800"}`}
      >
        {value || "—"}
      </span>
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────
export default function PolicyViewDialog({
  open,
  onClose,
  policy,
  onGenerateReceipt,
}: PolicyViewDialogProps) {
  const [activeTab, setActiveTab] = useState<TabKey>("details");
  const relationData: any[] = useSelector(
    (state: any) => state.newPolicySlice.relationData,
  );

  if (!policy) return null;

  const getRelationName = (relation?: string | number) => {
    if (relation === undefined || relation === null || relation === "")
      return "—";
    const match = relationData?.find(
      (r) => String(r.Opt_Code) === String(relation),
    );
    return match?.Opt_Description || String(relation);
  };

  const paidData: PaidDataItem[] = (() => {
    try {
      const list: PaidDataItem[] = Array.isArray(policy.Paid_Data)
        ? policy.Paid_Data
        : policy.Paid_Data
          ? JSON.parse(policy.Paid_Data)
          : [];
      // Deleted transactions must never appear in payment history.
      return Array.isArray(list)
        ? list.filter(
            (p) => p?.Is_Deleted !== true && Number(p?.Is_Deleted ?? 0) !== 1,
          )
        : [];
    } catch {
      return [];
    }
  })();

  const nomData = pickList(policy, [
    "nom_data",
    "Nom_Data",
    "nomData",
    "nominee_data",
  ]);
  const jointData = pickList(policy, [
    "joint_data",
    "Joint_Data",
    "jointData",
  ]);

  const tabs: { key: TabKey; label: string }[] = [
    { key: "details", label: "Details" },
    { key: "payments", label: "Payments" },
    { key: "nominees", label: "Nominees" },
    { key: "joint", label: "Joint Holders" },
  ];

  return (
    <Dialog open={open}>
      <DialogContent
        showCloseButton={false}
        // className="max-w-5xl max-h-[90vh] p-0 gap-0 overflow-hidden"
        className="
          !flex !flex-col !gap-0 !p-0
          w-full
          max-w-[calc(100vw-1rem)]
          xs:max-w-[calc(100vw-2rem)]
          sm:max-w-xl
          md:max-w-4xl
          lg:max-w-5xl
          xl:max-w-6xl
          max-h-[92dvh]
          rounded-2xl
          border-0
          overflow-hidden
        "
      >
        {/* ── Header ── */}
        <DialogHeader className="px-6 py-4 border-b bg-gray-50 shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-blue-600 flex items-center justify-center shrink-0">
              <FileText className="h-4 w-4 text-white" />
            </div>
            <div>
              <DialogTitle className="text-base font-semibold text-gray-900">
                Policy Details
              </DialogTitle>
              <p className="text-xs text-gray-500 mt-0.5">
                {policy.Name} &nbsp;•&nbsp; #{policy.Policy_No}
              </p>
            </div>
          </div>
        </DialogHeader>

        {/* ── Tabs ── */}
        <div className="flex border-b bg-gray-50 shrink-0">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`cursor-pointer px-5 py-3 text-sm font-medium transition-colors border-b-2 -mb-px ${
                activeTab === tab.key
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── Scrollable Body ── */}
        <ScrollArea className="flex-1 overflow-auto">
          <div className="px-6 py-5 space-y-6">
            {/* ── Details Tab ── */}
            {activeTab === "details" && (
              <>
                {/* Policy Info */}
                <section>
                  <SectionTitle
                    icon={FileText}
                    label="Policy Information"
                    iconColor="text-blue-500"
                  />
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-4">
                    <DataField
                      label="Policy Number"
                      value={policy.Policy_No || ""}
                    />
                    <DataField
                      label="Certificate Number"
                      value={policy.Certificate_No || ""}
                    />
                    <DataField
                      label="Policy Type"
                      value={policy.Type_Name || ""}
                    />
                    <DataField
                      label="Plan Name"
                      value={policy.Plan_Name || ""}
                    />
                    <DataField
                      label="Policy Date"
                      value={formatDate(policy.Policy_Date || "")}
                    />
                    <DataField
                      label="Maturity Date"
                      value={formatDate(policy.Maturity_Date || "")}
                    />
                    <DataField
                      label="Policy Amount"
                      value={formatCurrency(policy.Policy_Amount)}
                    />
                    <DataField
                      label="Maturity Amount"
                      value={formatCurrency(policy.Maturity_Amount)}
                    />
                    <DataField
                      label="Deposited Amount"
                      value={formatCurrency(
                        paidData.reduce((sum, p) => sum + (p.Amount || 0), 0),
                      )}
                      highlight
                    />
                  </div>
                </section>

                <div className="border-t border-gray-100" />

                {/* Branch Info */}
                <section>
                  <SectionTitle
                    icon={Building2}
                    label="Branch Information"
                    iconColor="text-green-500"
                  />
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-4">
                    <DataField
                      label="Branch Name"
                      value={policy.Branch_Name || ""}
                    />
                    <DataField
                      label="Branch Code"
                      value={policy.Branch_Code || ""}
                    />
                  </div>
                </section>

                <div className="border-t border-gray-100" />

                {/* Member Info */}
                <section>
                  <SectionTitle
                    icon={User}
                    label="Member Information"
                    iconColor="text-purple-500"
                  />
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-4">
                    <DataField
                      label="Member Code"
                      value={policy.Member_Code || ""}
                    />
                    <DataField label="Member Name" value={policy.Name || ""} />
                    <DataField
                      label="Mobile Number"
                      value={policy.Mobile || ""}
                    />
                  </div>
                </section>

                <div className="border-t border-gray-100" />

                {/* Collector Info */}
                <section>
                  <SectionTitle
                    icon={Users}
                    label="Collector Information"
                    iconColor="text-orange-500"
                  />
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-4">
                    <DataField
                      label="Collector Code"
                      value={policy.Ref_Code || "—"}
                    />
                    <DataField
                      label="Collector Name"
                      value={policy.Ref_Name || "—"}
                    />
                    <DataField
                      label="Collector Mobile"
                      value={policy.Ref_Mobile || "—"}
                    />
                  </div>
                </section>
              </>
            )}

            {/* ── Payments Tab ── */}
            {activeTab === "payments" && (
              <section>
                <SectionTitle
                  icon={FileText}
                  label="Payment History"
                  iconColor="text-blue-500"
                />
                {paidData.length > 0 ? (
                  <div className="overflow-x-auto rounded-lg border border-gray-100">
                    <table className="w-full text-sm border-collapse">
                      <thead>
                        <tr className="bg-gray-50 border-b border-gray-100">
                          {[
                            "Sl",
                            "Paid Date",
                            "Amount",
                            "Branch",
                            "Collector",
                            "Action",
                          ].map((h) => (
                            <th
                              key={h}
                              className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap"
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {paidData.map((payment, index) => (
                          <tr
                            key={payment.Paid_Id}
                            className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
                          >
                            <td className="px-4 py-3 text-gray-500 text-xs">
                              {index + 1}
                            </td>
                            <td className="px-4 py-3 text-gray-700 whitespace-nowrap">
                              {formatDate(payment.Paid_Date)}
                            </td>
                            <td className="px-4 py-3 font-semibold text-blue-600 whitespace-nowrap">
                              {formatCurrency(payment.Amount)}
                            </td>
                            <td className="px-4 py-3 text-gray-700">
                              {payment.Branch}
                            </td>
                            <td className="px-4 py-3 text-gray-700">
                              {payment.Collector_Name}
                            </td>
                            <td className="px-4 py-3">
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-7 px-3 text-xs gap-1"
                                onClick={() =>
                                  onGenerateReceipt?.(payment.Paid_Id)
                                }
                              >
                                <Printer className="h-3 w-3" />
                                Print
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-400 text-sm">
                    No payment records found
                  </div>
                )}
              </section>
            )}

            {/* ── Nominees Tab ── */}
            {activeTab === "nominees" && (
              <section>
                <SectionTitle
                  icon={User}
                  label="Nominee Details"
                  iconColor="text-purple-500"
                />
                {nomData.length > 0 ? (
                  <div className="space-y-3">
                    {nomData.map((nominee: any, index: number) => (
                      <div
                        key={index}
                        className="border border-gray-100 rounded-lg p-4 bg-gray-50"
                      >
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-3">
                          <DataField label="Name" value={nominee.Name || "—"} />
                          <DataField
                            label="Relation"
                            value={getRelationName(nominee.Relation)}
                          />
                          <DataField
                            label="Age"
                            value={nominee.Age ? `${nominee.Age} years` : "—"}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-400 text-sm">
                    No nominee records found
                  </div>
                )}
              </section>
            )}

            {/* ── Joint Holders Tab ── */}
            {activeTab === "joint" && (
              <section>
                <SectionTitle
                  icon={Users}
                  label="Joint Holder Details"
                  iconColor="text-orange-500"
                />
                {jointData.length > 0 ? (
                  <div className="space-y-3">
                    {jointData.map((joint: any, index: number) => (
                      <div
                        key={index}
                        className="border border-gray-100 rounded-lg p-4 bg-gray-50"
                      >
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-3">
                          <DataField label="Name" value={joint.Name || "—"} />
                          <DataField
                            label="Relation"
                            value={getRelationName(joint.Relation)}
                          />
                          <DataField
                            label="Age"
                            value={joint.Age ? `${joint.Age} years` : "—"}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-400 text-sm">
                    No joint holder records found
                  </div>
                )}
              </section>
            )}
          </div>
        </ScrollArea>

        {/* ── Footer ── */}
        <div className="px-6 py-3 border-t bg-gray-50 flex justify-end shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            className="text-sm px-4 py-2 cursor-pointer"
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
