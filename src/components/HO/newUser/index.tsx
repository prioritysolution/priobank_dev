import { useState, useMemo, useEffect } from "react";
import { useSelector } from "react-redux";
import {
  Users,
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  UserPlus,
} from "lucide-react";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import { NewUserRow } from "./NewUserTypes";
import NewUserTable from "./NewUsertable";
import FilterForm from "./FilterForm";
import { Button } from "@/src/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/src/components/ui/dialog";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
} from "@/src/components/ui/form";
import DropdownField from "@/src/common/formFields/DropdownField";
import InputField from "@/src/common/formFields/InputField";
import { Switch } from "@/src/components/ui/switch";
import { PageHeader } from "@/src/components/shared";
import ConfirmDeleteDialog from "@/src/common/ConfirmDeleteDialog";
import { useDeleteConfirm } from "@/src/hooks/use-delete-confirm";

const NewUserComponent = ({
  onSubmit,
  form,
  addForm,
  onSubmitAdd,
  onSubmitUpdate,
  deleteUserApiCall,
}: {
  onSubmit: (data: any, currentPage?: string) => void;
  form: any;
  addForm: any;
  onSubmitAdd: (data: any) => Promise<boolean>;
  onSubmitUpdate: (data: any) => Promise<boolean>;
  deleteUserApiCall: (row: NewUserRow) => Promise<boolean>;
}) => {
  const userDelete = useDeleteConfirm<NewUserRow>(deleteUserApiCall);
  const AllUserList = useSelector(
    (state: any) => state.newUserSlice.AllUserList ?? [],
  );
  const newUserPagination = useSelector(
    (state: any) => state.newUserSlice.newUserPagination,
  );
  const operateBranch = useSelector(
    (state: any) => state.newUserSlice.OperateBranch ?? [],
  );
  const branchEmployee = useSelector(
    (state: any) => state.newUserSlice.BranchEmployee ?? [],
  );
  const userGroup = useSelector(
    (state: any) => state.newUserSlice.UserGroup ?? [],
  );

  const [searchVal, setSearchVal] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState("User_Name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [selectedUser, setSelectedUser] = useState<NewUserRow | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const showPasswordSection = addForm.watch("changePassword");

  useEffect(() => {
    if (dialogOpen) {
      if (selectedUser) {
        addForm.reset({
          userId: selectedUser.User_Id?.toString() || "",
          addBranchId: selectedUser.Branch_Id?.toString() || "",
          addEmp: selectedUser.Emp_Id?.toString() || "",
          userName: selectedUser.User_Name || "",
          underGroup: selectedUser.UGrp_Id?.toString() || "",
          changePassword: false,
          password: "",
          confirmPassword: "",
          activeState: selectedUser.Is_Active !== 0,
        });
      } else {
        addForm.reset({
          userId: "",
          addBranchId: "",
          addEmp: "",
          userName: "",
          underGroup: "",
          changePassword: true,
          password: "",
          confirmPassword: "",
          activeState: true,
        });
      }
    }
  }, [dialogOpen, selectedUser, addForm]);

  const handleFormSubmit = async (values: any) => {
    let success = false;
    if (selectedUser) {
      success = await onSubmitUpdate(values);
    } else {
      success = await onSubmitAdd(values);
    }
    if (success) {
      setDialogOpen(false);
    }
  };

  // Fetch data when page changes or active search query changes
  useEffect(() => {
    onSubmit({ search: activeSearch || "" }, page.toString());
  }, [page, activeSearch, onSubmit]);

  const rowsWithBranchNames = useMemo(
    () =>
      AllUserList.map((user: NewUserRow) => {
        const branch = operateBranch.find(
          (item: any) =>
            String(item.Branch_Id) === String(user.Branch_Id),
        );

        return {
          ...user,
          Branch_Name: branch?.Branch_Name ?? user.Branch_Name,
        };
      }),
    [AllUserList, operateBranch],
  );

  // ── Sort (client-side sort only, search is done server-side) ───────────────────
  const sorted = useMemo(() => {
    if (!sortKey) return rowsWithBranchNames;

    return [...rowsWithBranchNames].sort((a: any, b: any) => {
      const aVal = a[sortKey] ?? "";
      const bVal = b[sortKey] ?? "";
      const cmp = String(aVal).localeCompare(String(bVal));
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [rowsWithBranchNames, sortKey, sortDir]);

  const rows = sorted;

  // ── Pagination ─────────────────────────────────────────────────────────────────
  const total = newUserPagination?.total || 0;
  const totalPages = newUserPagination?.total_pages || 1;
  const currentPage =
    typeof newUserPagination?.page === "number"
      ? newUserPagination?.page
      : page;
  const pageSize = newUserPagination?.page_size || 10;

  const pageNums = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (n) => Math.abs(n - currentPage) <= 2,
  );

  const toggleSort = (key: string) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("asc");
    }
    setPage(1);
  };

  const handleEdit = (row: NewUserRow) => {
    setSelectedUser(row);
    setDialogOpen(true);
  };

  console.log("showPasswordSection", showPasswordSection);

  return (
    <>
      <style>{`
        .search-input {
          padding: 8px 12px 8px 36px;
          border: 1.5px solid #e2e8f0;
          border-radius: 10px;
          font-size: 13px;
          color: #1e293b;
          background: #fafafa;
          outline: none;
          transition: border-color 150ms, box-shadow 150ms;
          width: 100%;
        }
        .search-input:focus {
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px #dbeafe40;
          background: white;
        }
        .search-input::placeholder { color: #94a3b8; }

        .pg-btn {
          width: 32px; height: 32px;
          border-radius: 8px; border: 1.5px solid #e2e8f0;
          background: white;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; color: #64748b;
          transition: all 120ms;
          font-size: 12px; font-weight: 600;
        }
        .pg-btn:hover:not(:disabled) { background: #f8fafc; border-color: #cbd5e1; color: #1e293b; }
        .pg-btn:disabled { opacity: .35; cursor: not-allowed; }
        .pg-btn.active { background: #3b82f6; border-color: #3b82f6; color: white; font-weight: 700; }
      `}</style>

      <div className="w-full h-full flex justify-between bg-[#fefefe] rounded-lg">
        <div className="flex flex-col justify-start rounded-lg border-2 p-2 w-full gap-5 overflow-hidden">
          <PageHeader
            title="New User"
            description="Show all users"
            action={
              <div className="flex items-center gap-2">
                <Button
                  onClick={() => {
                    setSelectedUser(null);
                    setDialogOpen(true);
                  }}
                  className="flex items-center gap-2 h-9 px-5 text-sm font-semibold bg-blue-600 hover:bg-blue-500 text-white cursor-pointer"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Add New User
                </Button>
                <div className="flex items-center gap-2.5 bg-blue-50 border border-blue-200 rounded-xl px-3.5 py-2.5 flex-shrink-0">
                  <Users className="h-4 w-4 text-blue-500" />
                  <div className="text-right">
                    <p className="text-[9px] text-blue-600 font-bold uppercase tracking-widest">
                      Total
                    </p>
                    <p className="text-base font-bold text-blue-700 leading-none font-mono">
                      {total}
                    </p>
                  </div>
                </div>
              </div>
            }
          />

          {/* ── Body ── */}
          <ScrollArea className="w-full">
            <div className="flex flex-col flex-1 gap-4">
              {/* Table card */}
              <div>
                <FilterForm onSubmit={onSubmit} form={form} />
              </div>
              <div
                className="bg-white rounded-2xl border border-slate-100 overflow-hidden flex flex-col relative"
                style={{ boxShadow: "0 2px 16px #0000000d" }}
              >
                {/* ── NewUserTable handles both desktop & mobile internally ── */}
                <NewUserTable
                  rows={rows}
                  page={currentPage}
                  PAGE_SIZE={pageSize}
                  sortKey={sortKey}
                  sortDir={sortDir}
                  onSort={toggleSort}
                  onEdit={handleEdit}
                  onDelete={userDelete.requestDelete}
                  search={activeSearch}
                />

                {/* ── Pagination ── */}
                {total > pageSize && (
                  <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-4 border-t border-slate-100 flex-wrap">
                    <p className="text-xs text-slate-400 font-medium whitespace-nowrap">
                      Showing{" "}
                      <span className="text-slate-700 font-bold">
                        {(currentPage - 1) * pageSize + 1}–
                        {Math.min(currentPage * pageSize, total)}
                      </span>{" "}
                      of{" "}
                      <span className="text-slate-700 font-bold">{total}</span>
                    </p>

                    <div className="flex items-center gap-1.5">
                      <button
                        className="pg-btn"
                        disabled={currentPage === 1}
                        onClick={() => setPage(1)}
                      >
                        <ChevronsLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        className="pg-btn"
                        disabled={currentPage === 1}
                        onClick={() => setPage((p) => p - 1)}
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                      </button>

                      {pageNums.map((n) => (
                        <button
                          key={n}
                          className={`pg-btn ${n === currentPage ? "active" : ""}`}
                          onClick={() => setPage(n)}
                        >
                          {n}
                        </button>
                      ))}

                      <button
                        className="pg-btn"
                        disabled={currentPage === totalPages}
                        onClick={() => setPage((p) => p + 1)}
                      >
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        className="pg-btn"
                        disabled={currentPage === totalPages}
                        onClick={() => setPage(totalPages)}
                      >
                        <ChevronsRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </ScrollArea>
        </div>
      </div>

      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          if (!open) setDialogOpen(false);
        }}
      >
        <DialogContent
          className="sm:max-w-xl max-h-[92vh] flex flex-col p-0 gap-0 overflow-hidden"
          onInteractOutside={(e) => e.preventDefault()}
          showCloseButton={false}
        >
          <DialogHeader className="px-4 sm:px-6 pt-4 sm:pt-5 pb-3 border-b shrink-0">
            <DialogTitle className="text-base sm:text-lg font-bold text-[#00264D]">
              {selectedUser ? "Update User" : "Add New User"}
            </DialogTitle>
          </DialogHeader>

          <ScrollArea className="flex-1 overflow-y-auto">
            <Form {...addForm}>
              <form
                id="add-user-form"
                onSubmit={addForm.handleSubmit(handleFormSubmit)}
                className="space-y-4 px-4 sm:px-6 py-4 sm:py-5"
                autoComplete="off"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <DropdownField
                    control={addForm.control}
                    name="addBranchId"
                    label="Select Branch"
                    options={operateBranch}
                    optionLabelKey="Branch_Name"
                    optionValueKey="Branch_Id"
                    isSearch={true}
                    sortValue="Branch_Id"
                    isRequired
                  />

                  <DropdownField
                    control={addForm.control}
                    name="addEmp"
                    label="Select Employee"
                    options={branchEmployee}
                    optionLabelKey="Emp_Name"
                    optionValueKey="Emp_Id"
                    isSearch={true}
                    isRequired
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <InputField
                    control={addForm.control}
                    name="userName"
                    label="User Name"
                    placeholder="Enter User Name"
                    isRequired
                  />

                  <DropdownField
                    control={addForm.control}
                    name="underGroup"
                    label="Under Group"
                    options={userGroup}
                    optionLabelKey="UGrp_Name"
                    optionValueKey="UGrp_Id"
                    isSearch={true}
                    isRequired
                  />
                </div>

                {/* password section  */}
                {selectedUser && !showPasswordSection && (
                  <div className="pt-2 flex justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => addForm.setValue("changePassword", true)}
                      className="text-blue-600 border-blue-200 hover:bg-blue-50 cursor-pointer"
                    >
                      Change Password
                    </Button>
                  </div>
                )}

                {showPasswordSection && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <InputField
                      control={addForm.control}
                      name="password"
                      label="Password"
                      type="password"
                      placeholder="Enter Password"
                      isRequired={!selectedUser}
                    />

                    <InputField
                      control={addForm.control}
                      name="confirmPassword"
                      label="Confirm Password"
                      type="password"
                      placeholder="Confirm Password"
                      isRequired={!selectedUser}
                    />
                  </div>
                )}

                {/* active state show only update mode */}
                {selectedUser && (
                  <div className="flex items-center gap-3 pt-2">
                    <FormField
                      control={addForm.control}
                      name="activeState"
                      render={({ field }) => (
                        <FormItem className="flex items-center gap-3 space-y-0">
                          <FormLabel className="text-sm font-semibold text-slate-800 cursor-pointer select-none">
                            Status: {field.value ? "Active" : "Inactive"}
                          </FormLabel>
                          <FormControl>
                            <button
                              type="button"
                              role="switch"
                              aria-checked={field.value}
                              onClick={() => field.onChange(!field.value)}
                              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-300 cursor-pointer outline-none  focus-                               visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
                                field.value ? "bg-blue-600" : "bg-slate-200"
                              }`}
                            >
                              <span
                                className={`inline-flex h-4 w-4 transform items-center justify-center
                                rounded-full bg-white shadow-sm transition-transform duration-300
                                text-[10px]
                                ${field.value ? "translate-x-6" : "translate-x-1"}`}
                              />
                            </button>
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                )}
              </form>
            </Form>
          </ScrollArea>

          <DialogFooter className="px-4 sm:px-6 py-3 border-t shrink-0 flex gap-2 flex-row justify-end mb-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDialogOpen(false)}
              className="cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="add-user-form"
              className="bg-blue-600 hover:bg-blue-500 text-white cursor-pointer mr-2"
            >
              {selectedUser ? "Update User" : "Add User"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={userDelete.open}
        onOpenChange={userDelete.onOpenChange}
        onConfirm={userDelete.confirmDelete}
        loading={userDelete.deleting}
        title="Delete user?"
        description="This user login will be permanently removed."
        details={[
          { label: "User Name", value: userDelete.target?.User_Name },
          { label: "Employee", value: userDelete.target?.Emp_Name },
          { label: "Branch", value: userDelete.target?.Branch_Name },
          { label: "Group", value: userDelete.target?.UGrp_Name },
        ]}
      />
    </>
  );
};

export default NewUserComponent;
