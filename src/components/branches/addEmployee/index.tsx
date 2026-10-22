

"use client";

import { AddEmployeeComponentProps } from "@/src/container/branches/addEmployee/AddEmployeeType";
import EmployeeTable, {
  EmployeeRow,
  transformEmployeeList,
} from "./EmployeeTable";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import { useSelector } from "react-redux";
import { useState } from "react";
import { Button } from "@/src/components/ui/button";
import { Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/src/components/ui/dialog";
import { Form } from "@/src/components/ui/form";
import InputField from "@/src/common/formFields/InputField";
import DropdownField from "@/src/common/formFields/DropdownField";
import TextareaField from "@/src/common/formFields/TextareaField";
import RadioField from "@/src/common/formFields/RadioFields";
import { DatePicker } from "@/src/common/formFields/DatePicker";
import { PageHeader } from "@/src/components/shared";
import ConfirmDeleteDialog from "@/src/common/ConfirmDeleteDialog";
import { useDeleteConfirm } from "@/src/hooks/use-delete-confirm";

const FORM_ID = "employee-form";

const AddEmployeeComponent = ({
  form,
  handleaddEmployeeApiCall,
  handleupdateEmployeeApiCall,
  deleteEmployeeApiCall,
}: AddEmployeeComponentProps) => {
  const employeeDelete = useDeleteConfirm<EmployeeRow>(deleteEmployeeApiCall);
  const employeeList = useSelector(
    (state: any) => state.addEmployeeSlice?.employeeList || [],
  );
  const designationList = useSelector(
    (state: any) => state.designationSlice?.designationList || [],
  );
  const branchList = useSelector(
    (state: any) => state.addEmployeeSlice?.OperateBranch || [],
  );

  // Transform API data to table format
  const transformedEmployeeList = transformEmployeeList(
    employeeList,
    designationList,
    branchList,
  );

  // console.log("branchList", branchList);

  const [sortKey, setSortKey] = useState<string>("");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [search, setSearch] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const PAGE_SIZE = 10;
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const [editingEmployee, setEditingEmployee] = useState<EmployeeRow | null>(
    null,
  );
  const [isUpdateMode, setIsUpdateMode] = useState<boolean>(false);

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const handleUpdate = (row: EmployeeRow) => {
    console.log("row", row);
    setEditingEmployee(row);
    setIsUpdateMode(true);
    setIsDialogOpen(true);

    // Map gender text back to numeric value for the form
    const genderMap: { [key: string]: string } = {
      Male: "1",
      Female: "2",
      Other: "3",
    };

    form.setValue("name", row.Name);
    form.setValue("guardianName", row.Guardian_Name);
    form.setValue("gender", genderMap[row.Gender] || "1");
    form.setValue("dateOfBirth", row.Date_Of_Birth);
    form.setValue("address", row.Address);
    form.setValue("mobile", row.Mobile_No);
    form.setValue("email", row.Email);
    form.setValue("idCard", row.Id_Card_No);
    form.setValue("qualification", row.Qualification);
    form.setValue("joiningDate", row.Joining_Date);
    form.setValue("designation", row.Desig_Id);
    form.setValue("salary", row.Salary);
    form.setValue("ifsc", row.IFSC);
    form.setValue("bankName", row.Bank_Name);
    form.setValue("branchName", row.Branch_Name);
    form.setValue("accountNo", row.Account_No);
    form.setValue("branch", row.Branch);
  };

  const handleAddNew = () => {
    setEditingEmployee(null);
    setIsUpdateMode(false);
    setIsDialogOpen(true);
    form.reset();
  };

  const handleSubmit = async (data: any) => {
    console.log("handleSubmit", data);
    try {
      if (isUpdateMode && editingEmployee) {
        await handleupdateEmployeeApiCall({
          ...data,
          Emp_Id: editingEmployee.Emp_Id,
        });
      } else {
        await handleaddEmployeeApiCall(data);
      }
      setIsDialogOpen(false);
      form.reset();
    } catch (error) {
      console.error("Error saving employee:", error);
    }
  };

  // Debug: Check form state
  // console.log("Form errors:", form.formState.errors);
  // console.log("Form is valid:", form.formState.isValid);
  // console.log("Form is dirty:", form.formState.isDirty);

  const genderOptions = [
    { value: "1", label: "Male" },
    { value: "2", label: "Female" },
    { value: "3", label: "Other" },
  ];

  return (
    <div className="w-full h-full flex justify-between bg-[#fefefe] rounded-lg">
      <div className="flex flex-col justify-start rounded-lg border-2 p-3 sm:p-5 w-full gap-4 sm:gap-5 overflow-hidden">
        <PageHeader
          eyebrow="Employee Management"
          title="Employee List"
          action={
            <Dialog
              open={isDialogOpen}
              onOpenChange={(open) => {
                // Only allow programmatic open; prevent accidental close
                if (open) setIsDialogOpen(true);
              }}
            >
              <DialogTrigger asChild>
                <Button onClick={handleAddNew} className="cursor-pointer">
                  <Plus /> Add New Employee
                </Button>
              </DialogTrigger>

              <DialogContent
                // sm:max-w-4xl max-h-[90vh] overflow-y-auto
                className="   
                sm:max-w-4xl
                max-h-[92vh]
                flex flex-col
                p-0
                gap-0
                overflow-hidden
              "
                /* Prevent closing on outside click the correct way */
                onInteractOutside={(e) => e.preventDefault()}
                /* Hide the default ✕ so we render our own in the footer */
                showCloseButton={false}
              >
                {/* ── Modal header ── */}
                <DialogHeader className="px-4 sm:px-6 pt-4 sm:pt-5 pb-3 border-b shrink-0">
                  <DialogTitle className="text-base sm:text-lg font-semibold text-slate-800">
                    {isUpdateMode ? "Update Employee" : "Add New Employee"}
                  </DialogTitle>
                </DialogHeader>

                {/* ── Scrollable body ── */}
                <ScrollArea className="flex-1 overflow-y-auto">
                  <Form {...form}>
                    {/*
                    ✅ FIX: id on the <form> so the submit button in
                    DialogFooter (outside this element) can reference it
                    via form="employee-form".
                  */}
                    <form
                      id={FORM_ID}
                      onSubmit={form.handleSubmit(handleSubmit)}
                      className="space-y-6 px-4 sm:px-6 py-4 sm:py-5"
                    >
                      {/* ── Personal Information ── */}
                      <section className="space-y-4">
                        <h3 className="text-sm sm:text-base font-semibold text-slate-800 border-b pb-2">
                          Personal Information
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                          <InputField
                            control={form.control}
                            name="name"
                            label="Name"
                            placeholder="Enter employee name"
                          />
                          <InputField
                            control={form.control}
                            name="guardianName"
                            label="Guardian Name"
                            placeholder="Enter guardian name"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                          <RadioField
                            control={form.control}
                            name="gender"
                            label="Gender"
                            options={genderOptions}
                            orientation="horizontal"
                          />
                          <DatePicker
                            control={form.control}
                            name="dateOfBirth"
                            label="Date Of Birth"
                            placeholder="Select date of birth"
                          />
                        </div>

                        <TextareaField
                          control={form.control}
                          name="address"
                          label="Address"
                          placeholder="Enter address"
                          rows={3}
                        />

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                          <InputField
                            control={form.control}
                            name="mobile"
                            label="Mobile No"
                            placeholder="Enter mobile number"
                          />
                          <InputField
                            control={form.control}
                            name="email"
                            label="Email"
                            type="email"
                            placeholder="Enter email"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                          <InputField
                            control={form.control}
                            name="idCard"
                            label="Id Card No"
                            placeholder="Enter ID card number"
                          />
                          <InputField
                            control={form.control}
                            name="qualification"
                            label="Qualification"
                            placeholder="Enter qualification"
                          />
                        </div>
                      </section>

                      {/* ── Professional Information ── */}
                      <section className="space-y-4">
                        <h3 className="text-sm sm:text-base font-semibold text-slate-800 border-b pb-2">
                          Professional Information
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                          <DatePicker
                            control={form.control}
                            name="joiningDate"
                            label="Joining Date"
                            placeholder="Select joining date"
                          />
                          <DropdownField
                            control={form.control}
                            name="designation"
                            label="Designation"
                            options={designationList || []}
                            optionLabelKey="Designation"
                            optionValueKey="Desig_Id"
                            isSearch
                          />
                        </div>

                        <InputField
                          control={form.control}
                          name="salary"
                          label="Salary"
                          type="number"
                          placeholder="Enter salary"
                        />
                      </section>

                      {/* ── Bank Information ── */}
                      <section className="space-y-4">
                        <h3 className="text-sm sm:text-base font-semibold text-slate-800 border-b pb-2">
                          Bank Information
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                          <InputField
                            control={form.control}
                            name="ifsc"
                            label="IFSC"
                            placeholder="Enter IFSC code"
                          />
                          <InputField
                            control={form.control}
                            name="bankName"
                            label="Bank Name"
                            placeholder="Enter bank name"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                          <InputField
                            control={form.control}
                            name="branchName"
                            label="Branch Name"
                            placeholder="Enter branch name"
                          />
                          <InputField
                            control={form.control}
                            name="accountNo"
                            label="Account No"
                            placeholder="Enter account number"
                          />
                        </div>

                        <DropdownField
                          control={form.control}
                          name="branch"
                          label="Branch"
                          options={branchList || []}
                          optionLabelKey="Branch_Name"
                          optionValueKey="Branch_Id"
                          isSearch
                        />
                      </section>
                    </form>
                  </Form>
                </ScrollArea>

                {/* ── Footer (outside <form> but linked via form={FORM_ID}) ── */}
                <DialogFooter
                  className="
                px-4 sm:px-6 py-3 sm:py-4
                border-t
                shrink-0
                flex 
                gap-2 sm:gap-3
                flex-row justify-end mb-2 
              "
                >
                  <Button
                    type="button"
                    variant="outline"
                    className=" cursor-pointer"
                    onClick={() => {
                      setIsDialogOpen(false);
                      form.reset();
                    }}
                  >
                    Cancel
                  </Button>

                  <Button
                    type="submit"
                    form={FORM_ID}
                    className=" cursor-pointer mr-2"
                  >
                    {isUpdateMode ? "Update" : "Add"} Employee
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          }
        />

        {/* ── Table ── */}
        <ScrollArea className="w-full">
          <div
            className="bg-white rounded-2xl border border-slate-100 overflow-hidden flex flex-col"
            style={{ boxShadow: "0 2px 16px #0000000d" }}
          >
            <EmployeeTable
              rows={transformedEmployeeList || []}
              page={page}
              PAGE_SIZE={PAGE_SIZE}
              sortKey={sortKey}
              sortDir={sortDir}
              onSort={handleSort}
              onUpdate={handleUpdate}
              onDelete={employeeDelete.requestDelete}
              search={search}
            />
          </div>
        </ScrollArea>
      </div>

      <ConfirmDeleteDialog
        open={employeeDelete.open}
        onOpenChange={employeeDelete.onOpenChange}
        onConfirm={employeeDelete.confirmDelete}
        loading={employeeDelete.deleting}
        title="Delete employee?"
        description="This employee record will be permanently removed."
        details={[
          { label: "Name", value: employeeDelete.target?.Name },
          { label: "Mobile", value: employeeDelete.target?.Mobile_No },
          { label: "Designation", value: employeeDelete.target?.Designation },
          { label: "Branch", value: employeeDelete.target?.Branch_Name },
        ]}
      />
    </div>
  );
};

export default AddEmployeeComponent;
