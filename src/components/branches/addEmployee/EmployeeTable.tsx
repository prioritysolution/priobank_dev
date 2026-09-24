// ─── EmployeeTable.tsx ────────────────────────────────────────────────────────
// Single component that renders:
//   • Desktop: sortable <table> (md and above)
//   • Mobile:  card list        (below md)
// ─────────────────────────────────────────────────────────────────────────────

import { ArrowUpDown, Pencil, Trash2, User, SearchX } from "lucide-react";

// ── Employee Data Type ─────────────────────────────────────────────────────────────
export interface EmployeeRow {
  Emp_Id: number;
  Name: string;
  Guardian_Name: string;
  Gender: string;
  Date_Of_Birth: string;
  Address: string;
  Mobile_No: string;
  Email: string;
  Id_Card_No: string;
  Qualification: string;
  Joining_Date: string;
  Designation: string;
  Desig_Id: number;
  Salary: number;
  IFSC: string;
  Bank_Name: string;
  Branch_Name: string;
  Account_No: string;
  Branch: string;
}

// ── API Response Type ─────────────────────────────────────────────────────────────
export interface EmployeeApiResponse {
  Emp_Id: number;
  Emp_Code: string;
  Emp_Name: string;
  Guardian_Name: string | null;
  Address: string;
  Gender_Cd: number;
  Contact_No: string;
  Email_Id: string;
  ID_Details: string;
  Birth_Date: string;
  Join_Date: string;
  Qualification: string;
  Salary: string;
  Bank_Name: string;
  IFSC: string;
  Account_No: string;
  Branch_Id: number;
  Desig_Id: number;
}

// ── Data Transformation Function ─────────────────────────────────────────────────────
export const transformEmployeeData = (
  apiData: EmployeeApiResponse,
  designationList?: any[],
  branchList?: any[],
): EmployeeRow => {
  const genderMap: { [key: number]: string } = {
    1: "Male",
    2: "Female",
    3: "Other",
  };

  // Find designation by Desig_Id
  const designation =
    designationList?.find((desig: any) => desig.Desig_Id === apiData.Desig_Id)
      ?.Designation || "Not Assigned";

  // Find branch name by Branch_Id
  const branchName =
    branchList?.find((branch: any) => branch.Branch_Id === apiData.Branch_Id)
      ?.Branch_Name || "";

  return {
    Emp_Id: apiData.Emp_Id,
    Name: apiData.Emp_Name,
    Guardian_Name: apiData.Guardian_Name || "",
    Gender: genderMap[apiData.Gender_Cd] || "Unknown",
    Date_Of_Birth: apiData.Birth_Date,
    Address: apiData.Address,
    Mobile_No: apiData.Contact_No,
    Email: apiData.Email_Id,
    Id_Card_No: apiData.ID_Details,
    Qualification: apiData.Qualification,
    Joining_Date: apiData.Join_Date,
    Designation: designation,
    Desig_Id: apiData.Desig_Id,
    Salary: parseFloat(apiData.Salary),
    IFSC: apiData.IFSC,
    Bank_Name: apiData.Bank_Name,
    Branch_Name: branchName,
    Account_No: apiData.Account_No,
    Branch: apiData.Branch_Id.toString(),
  };
};

// ── Batch Transformation Function ─────────────────────────────────────────────────────
export const transformEmployeeList = (
  apiDataList: EmployeeApiResponse[],
  designationList?: any[],
  branchList?: any[],
): EmployeeRow[] => {
  return apiDataList.map((apiData) =>
    transformEmployeeData(apiData, designationList, branchList),
  );
};

// ── Props ─────────────────────────────────────────────────────────────────────
interface EmployeeTableProps {
  rows: EmployeeRow[];
  page: number;
  PAGE_SIZE: number;
  sortKey: string;
  sortDir: "asc" | "desc";
  onSort: (key: string) => void;
  onUpdate: (row: EmployeeRow) => void;
  onDelete?: (row: EmployeeRow) => void;
  search: string;
}

// ── Column definitions ────────────────────────────────────────────────────────
const COLUMNS = [
  { label: "Sl", key: null, cls: "w-10 pl-6" },
  { label: "Name", key: "Name", cls: "min-w-[150px]" },
  { label: "Mobile", key: "Mobile_No", cls: "min-w-[120px]" },
  { label: "Designation", key: "Designation", cls: "min-w-[150px]" },
  { label: "Branch", key: "Branch_Name", cls: "min-w-[150px]" },
  { label: "Action", key: null, cls: "pr-6 min-w-[120px] text-center" },
];

// ── Shared sub-elements ───────────────────────────────────────────────────────
const UpdateBtn = ({ onClick }: { onClick: () => void }) => (
  <button
    onClick={onClick}
    className="
      inline-flex items-center justify-center gap-1.5
      px-3 py-1.5 rounded-lg border text-[11.5px] font-semibold cursor-pointer whitespace-nowrap
      bg-blue-50 text-blue-600 border-blue-200
      hover:bg-blue-100 hover:shadow-sm hover:-translate-y-px
      active:translate-y-0 transition-all duration-100
    "
  >
    <Pencil className="h-3 w-3" />
    <span className="md:hidden">Edit</span>
  </button>
);

const DeleteBtn = ({ onClick }: { onClick: () => void }) => (
  <button
    onClick={onClick}
    className="
      inline-flex items-center justify-center gap-1.5
      px-3 py-1.5 rounded-lg border text-[11.5px] font-semibold cursor-pointer whitespace-nowrap
      bg-red-50 text-red-600 border-red-200
      hover:bg-red-100 hover:shadow-sm hover:-translate-y-px
      active:translate-y-0 transition-all duration-100
    "
  >
    <Trash2 className="h-3 w-3" />
    <span className="md:hidden">Delete</span>
  </button>
);

// ── Empty state ───────────────────────────────────────────────────────────────
// ── Empty state ───────────────────────────────────────────────────────────────
const EmptyState = ({ search }: { search: string }) => (
  <div className="flex flex-col items-center justify-center py-20 gap-2.5 text-slate-400">
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-500">
      {search ? (
        <SearchX className="h-5 w-5" strokeWidth={2} />
      ) : (
        <User className="h-5 w-5" strokeWidth={2} />
      )}
    </div>
    <p className="text-sm font-medium text-slate-500">
      {search ? "No employees match your search." : "No employees found."}
    </p>
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// Main export
// ─────────────────────────────────────────────────────────────────────────────
const EmployeeTable = ({
  rows,
  page,
  PAGE_SIZE,
  sortKey,
  sortDir,
  onSort,
  onUpdate,
  onDelete,
  search,
}: EmployeeTableProps) => {
  // Format date
  const formatDate = (dateString: string) => {
    if (!dateString) return "—";
    try {
      return new Date(dateString).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    } catch {
      return dateString;
    }
  };

  const SortIcon = ({ k }: { k: string }) => (
    <ArrowUpDown
      className={`ml-1 h-3 w-3 shrink-0 transition-opacity ${
        sortKey === k ? "opacity-100 text-amber-500" : "opacity-25"
      }`}
    />
  );

  // ── Desktop Table ──────────────────────────────────────────────────────────
  const DesktopTable = () => (
    <div className="hidden md:block overflow-x-auto w-full">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="bg-slate-50/80 border-b border-slate-100">
            {COLUMNS.map(({ label, key, cls }) => (
              <th
                key={label}
                onClick={() => key && onSort(key)}
                className={`
                  py-3 px-3 text-[10px] font-bold uppercase
                  tracking-widest text-slate-400 whitespace-nowrap select-none
                  ${key ? "cursor-pointer hover:text-slate-600 transition-colors" : ""}
                  ${cls.includes("text-center") ? "text-center" : "text-left"}
                `}
              >
                <span className="inline-flex items-center">
                  {label}
                  {key && <SortIcon k={key} />}
                </span>
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-50">
          {rows.length === 0 ? (
            <tr>
              <td colSpan={6}>
                <EmptyState search={search} />
              </td>
            </tr>
          ) : (
            rows.map((row, i) => (
              <tr
                key={row.Emp_Id}
                className="group hover:bg-amber-50/50 transition-colors duration-150"
                style={{ borderLeft: "3px solid transparent" }}
                onMouseEnter={(e) =>
                  ((e.currentTarget as HTMLElement).style.borderLeftColor =
                    "#f59e0b")
                }
                onMouseLeave={(e) =>
                  ((e.currentTarget as HTMLElement).style.borderLeftColor =
                    "transparent")
                }
              >
                {/* Sl */}
                <td className="py-3.5 px-3 pl-6">
                  <span className="font-mono text-xs text-slate-400 tabular-nums">
                    {(page - 1) * PAGE_SIZE + i + 1}
                  </span>
                </td>

                {/* Name */}
                <td className="py-3.5 px-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800 truncate max-w-50">
                      {row.Name ?? "—"}
                    </p>
                    <p className="text-xs text-slate-400 truncate mt-0.5">
                      {row.Gender ?? "—"} • {formatDate(row.Date_Of_Birth)}
                    </p>
                  </div>
                </td>

                {/* Mobile */}
                <td className="py-3.5 px-3">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-mono text-xs text-slate-600 whitespace-nowrap">
                      {row.Mobile_No ?? "—"}
                    </span>
                    {row.Email && (
                      <span className="text-[10px] text-slate-400 truncate max-w-30">
                        {row.Email}
                      </span>
                    )}
                  </div>
                </td>

                {/* Designation */}
                <td className="py-3.5 px-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800 truncate max-w-50">
                      {row.Designation ?? "—"}
                    </p>
                    <p className="text-xs text-slate-400 truncate mt-0.5">
                      Joined: {formatDate(row.Joining_Date)}
                    </p>
                  </div>
                </td>

                {/* Branch */}
                <td className="py-3.5 px-3">
                  <p className="text-sm font-semibold text-slate-800 truncate max-w-50">
                    {row.Branch_Name ?? "—"}
                  </p>
                </td>

                {/* Action */}
                <td className="py-3.5 px-3 pr-6">
                  <div className="flex items-center gap-2">
                    <UpdateBtn onClick={() => onUpdate(row)} />
                    {onDelete && <DeleteBtn onClick={() => onDelete(row)} />}
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );

  // ── Mobile Cards ───────────────────────────────────────────────────────────
  const MobileCards = () => {
    if (rows.length === 0) return <EmptyState search={search} />;

    const META = (row: EmployeeRow) => [
      // { label: "ID", val: row.Emp_Id.toString(), mono: true, accent: true },
      { label: "Mobile", val: row.Mobile_No, mono: true, accent: false },
      { label: "Email", val: row.Email, mono: false, accent: false },
      { label: "Branch", val: row.Branch_Name, mono: false, accent: false },
      {
        label: "Joined",
        val: formatDate(row.Joining_Date),
        mono: true,
        accent: false,
      },
    ];

    return (
      <div className="flex flex-col gap-3 p-3">
        {rows.map((row, i) => (
          <div
            key={row.Emp_Id}
            className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm hover:shadow-md transition-shadow duration-200"
            style={{
              animation: "fadeUp 220ms ease both",
              animationDelay: `${i * 30}ms`,
            }}
          >
            {/* Top row: employee icon + name + ID */}
            <div className="flex items-start gap-3 mb-3">
              <div className="h-10 w-10 rounded-full shrink-0 flex items-center justify-center text-sm font-bold bg-green-100 text-green-700">
                {row.Name?.slice(0, 2) ?? "EM"}
              </div>

              {/* <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-bold text-slate-800 text-sm leading-tight truncate">
                    {row.Name ?? "—"}
                  </p>
                  <span className="font-mono text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md shrink-0">
                    ID: {row.Emp_Id}
                  </span>
                </div>
                <p className="text-xs text-slate-400 truncate">
                  {row.Designation} • {row.Gender}
                </p>
              </div> */}
            </div>

            {/* Meta grid */}
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 mb-3">
              {META(row).map(({ label, val, mono, accent }) =>
                val ? (
                  <div key={label}>
                    <p className="text-[9px] text-slate-400 uppercase tracking-widest font-bold mb-0.5">
                      {label}
                    </p>
                    <p
                      className={`text-xs font-semibold truncate
                        ${mono ? "font-mono" : ""}
                        ${accent ? "text-amber-600" : "text-slate-700"}
                      `}
                    >
                      {val}
                    </p>
                  </div>
                ) : null,
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-3 border-t border-slate-100">
              <div className="flex-1">
                <UpdateBtn onClick={() => onUpdate(row)} />
              </div>
              {onDelete && (
                <div className="flex-1">
                  <DeleteBtn onClick={() => onDelete(row)} />
                </div>
              )}
            </div>
          </div>
        ))}

        <style>{`
          @keyframes fadeUp {
            from { opacity: 0; transform: translateY(8px); }
            to   { opacity: 1; transform: translateY(0); }
          }
        `}</style>
      </div>
    );
  };

  // ── Render both; CSS controls visibility ──────────────────────────────────
  return (
    <>
      <DesktopTable />
      <div className="block md:hidden">
        <MobileCards />
      </div>
    </>
  );
};

export default EmployeeTable;
