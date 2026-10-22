import { NewBranchTypes } from "@/src/container/branches/newBranch/NewBarnchTypes";
import BranchTable, { BranchRow } from "./BranchTable";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import { useSelector } from "react-redux";
import { useState } from "react";
import { Button } from "@/src/components/ui/button";
import { Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/src/components/ui/dialog";
import { Form } from "@/src/components/ui/form";
import InputField from "@/src/common/formFields/InputField";
import DropdownField from "@/src/common/formFields/DropdownField";
import { DatePicker } from "@/src/common/formFields/DatePicker";
import TextareaField from "@/src/common/formFields/TextareaField";
import { PageHeader } from "@/src/components/shared";
import ConfirmDeleteDialog from "@/src/common/ConfirmDeleteDialog";
import { useDeleteConfirm } from "@/src/hooks/use-delete-confirm";

const NewBranchComponent = ({
  form,
  hendeladdBranchApiCall,
  hendelupdateBranchApiCall,
  getDistListApiCall,
  deleteBranchApiCall,
}: NewBranchTypes) => {
  const branchDelete = useDeleteConfirm<BranchRow>(deleteBranchApiCall);
  const branchList = useSelector(
    (state: any) => state.newBranchSlice.branchList,
  );
  const [sortKey, setSortKey] = useState<string>("");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [search, setSearch] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const PAGE_SIZE = 10;
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const [editingBranch, setEditingBranch] = useState<BranchRow | null>(null);
  const [isUpdateMode, setIsUpdateMode] = useState<boolean>(false);

  const stateList = useSelector((state: any) => state.newBranchSlice.stateList);
  const distList = useSelector((state: any) => state.newBranchSlice.distList);

  const handleStateChange = (stateId: string) => {
    if (stateId) {
      getDistListApiCall(stateId);
      form.setValue("districtId", "");
    }
  };

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const handleUpdate = (row: BranchRow) => {
    setEditingBranch(row);
    setIsUpdateMode(true);
    setIsDialogOpen(true);

    // Populate form with existing data
    form.setValue("branchName", row.Branch_Name);
    form.setValue("contactNo", row.Branch_Contact);
    form.setValue("email", row.Branch_Email);
    form.setValue("address", row.Branch_Address);
    form.setValue("openingDate", row.Open_Date);
    form.setValue("isActive", row.Is_Active === 1);

    // Set state first, then load districts, then set district
    const stateId = row.State_Id.toString();
    const districtId = row.District_Id.toString();

    form.setValue("stateId", stateId);

    // Load districts for this state
    if (stateId) {
      getDistListApiCall(stateId);

      // Set district after a small delay to ensure district list is loaded
      setTimeout(() => {
        form.setValue("districtId", districtId);
      }, 100);
    }
  };

  const handleAddNew = () => {
    setEditingBranch(null);
    setIsUpdateMode(false);
    setIsDialogOpen(true);
    form.reset();
  };

  const handleSubmit = async (data: any) => {
    try {
      if (isUpdateMode && editingBranch) {
        await hendelupdateBranchApiCall({
          ...data,
          Branch_Id: editingBranch.Branch_Id,
          Is_Active: data.isActive ? 1 : 0,
        });
      } else {
        await hendeladdBranchApiCall({
          ...data,
          Is_Active: data.isActive ? 1 : 0,
        });
      }
      setIsDialogOpen(false);
      form.reset();
    } catch (error) {
      console.error("Error saving branch:", error);
    }
  };

  const ActionSwitch = ({
    checked,
    onCheckedChange,
    id,
  }: {
    checked: boolean;
    onCheckedChange: (checked: boolean) => void;
    id: number;
  }) => (
    <div className="flex flex-row items-center justify-between rounded-lg border p-4">
      <div className="space-y-0.5">
        <p className="text-base font-medium">Branch Status</p>
        <p className="text-sm text-muted-foreground">
          Toggle to activate or deactivate the branch
        </p>
      </div>
      <label className="relative inline-block w-10 h-[22px] cursor-pointer select-none">
        <input
          type="checkbox"
          className="sr-only peer"
          checked={checked}
          onChange={(e) => onCheckedChange(e.target.checked)}
        />
        <span
          className={`
          absolute inset-0 rounded-full transition-colors duration-200
          ${checked ? "bg-blue-500" : "bg-gray-300"}
        `}
        />
        <span
          className={`
          absolute top-[3px] left-[3px] w-4 h-4 rounded-full bg-white shadow-sm
          transition-transform duration-200
          ${checked ? "translate-x-[18px]" : "translate-x-0"}
        `}
        />
      </label>
    </div>
  );

  return (
    <div className="w-full h-full flex justify-between bg-[#fefefe] rounded-lg">
      <div className="flex flex-col justify-start rounded-lg border-2 p-5 w-full gap-5 overflow-hidden">
        <PageHeader
          eyebrow="Branch Management"
          title="Branch List"
          action={
            <Dialog
              open={isDialogOpen}
              onOpenChange={(open) => {
                if (!open) return; // Prevent closing on outside click
                setIsDialogOpen(open);
              }}
            >
              <DialogTrigger asChild>
                <Button onClick={handleAddNew} className="cursor-pointer">
                  <Plus /> Add New Branch
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-125" showCloseButton={false}>
                <DialogHeader>
                  <DialogTitle>
                    {isUpdateMode ? "Update Branch" : "Add New Branch"}
                  </DialogTitle>
                </DialogHeader>
                <Form {...form}>
                  <form
                    onSubmit={form.handleSubmit(handleSubmit)}
                    className="space-y-4"
                  >
                    <div className="grid grid-cols-2 gap-4">
                      <InputField
                        control={form.control}
                        name="branchName"
                        label="Branch Name"
                        placeholder="Enter branch name"
                      />
                      <InputField
                        control={form.control}
                        name="contactNo"
                        label="Contact Number"
                        placeholder="Enter contact number"
                      />
                    </div>

                    <InputField
                      control={form.control}
                      name="email"
                      label="Email"
                      type="email"
                      placeholder="Enter email"
                    />

                    <TextareaField
                      control={form.control}
                      name="address"
                      label="Address"
                      placeholder="Enter address"
                      rows={4}
                    />

                    <div className="grid grid-cols-2 gap-4">
                      <DropdownField
                        control={form.control}
                        name="stateId"
                        label="State"
                        options={stateList || []}
                        optionLabelKey="State_Name"
                        optionValueKey="State_Id"
                        // placeholder="Select state"
                        onChange={handleStateChange}
                        isSearch
                      />
                      <DropdownField
                        control={form.control}
                        name="districtId"
                        label="District"
                        options={distList || []}
                        optionLabelKey="Dist_Name"
                        optionValueKey="Id"
                        // placeholder="Select district"
                        isSearch
                      />
                    </div>

                    <DatePicker
                      control={form.control}
                      name="openingDate"
                      label="Opening Date"
                      placeholder="Select opening date"
                      disableFuture={true}
                      showCurrentDate={true}
                    />

                    {isUpdateMode && (
                      <ActionSwitch
                        checked={form.watch("isActive")}
                        onCheckedChange={(checked) =>
                          form.setValue("isActive", checked)
                        }
                        id={form.watch("id")}
                      />
                    )}

                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsDialogOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button type="submit">
                        {isUpdateMode ? "Update" : "Add"} Branch
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          }
        />

        <ScrollArea className="w-full ">
          <div
            className="bg-white rounded-2xl border border-slate-100 overflow-hidden flex flex-col"
            style={{ boxShadow: "0 2px 16px #0000000d" }}
          >
            <BranchTable
              rows={branchList || []}
              page={page}
              PAGE_SIZE={PAGE_SIZE}
              sortKey={sortKey}
              sortDir={sortDir}
              onSort={handleSort}
              onUpdate={handleUpdate}
              onDelete={branchDelete.requestDelete}
              search={search}
            />
          </div>
        </ScrollArea>
      </div>

      <ConfirmDeleteDialog
        open={branchDelete.open}
        onOpenChange={branchDelete.onOpenChange}
        onConfirm={branchDelete.confirmDelete}
        loading={branchDelete.deleting}
        title="Delete branch?"
        description="This branch will be permanently removed."
        details={[
          { label: "Branch Code", value: branchDelete.target?.Branch_Code },
          { label: "Name", value: branchDelete.target?.Branch_Name },
          { label: "Contact", value: branchDelete.target?.Branch_Contact },
        ]}
      />
    </div>
  );
};

export default NewBranchComponent;
