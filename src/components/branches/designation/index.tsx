"use client";

import { DesignationComponentProps } from "@/src/container/branches/designation/DesignationType";
import DesignationTable, { DesignationRow } from "./DesignationTable";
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
import { PageHeader } from "@/src/components/shared";
import ConfirmDeleteDialog from "@/src/common/ConfirmDeleteDialog";
import { useDeleteConfirm } from "@/src/hooks/use-delete-confirm";

const DesignationComponent = ({
  form,
  handeladdNewDegApiCall,
  handelupdateDegApiCall,
  deleteDegApiCall,
}: DesignationComponentProps) => {
  const designationDelete =
    useDeleteConfirm<DesignationRow>(deleteDegApiCall);
  const designationList = useSelector(
    (state: any) => state.designationSlice.designationList,
  );
  const [sortKey, setSortKey] = useState<string>("");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [search, setSearch] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const PAGE_SIZE = 10;
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const [editingDesignation, setEditingDesignation] =
    useState<DesignationRow | null>(null);
  const [isUpdateMode, setIsUpdateMode] = useState<boolean>(false);

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const handleUpdate = (row: DesignationRow) => {
    setEditingDesignation(row);
    setIsUpdateMode(true);
    setIsDialogOpen(true);

    // Populate form with existing data
    form.setValue("designation", row.Designation);
  };

  const handleAddNew = () => {
    setEditingDesignation(null);
    setIsUpdateMode(false);
    setIsDialogOpen(true);
    form.reset();
  };

  const handleSubmit = async (data: any) => {
    try {
      if (isUpdateMode && editingDesignation) {
        await handelupdateDegApiCall({
          ...data,
          Id: editingDesignation.Desig_Id,
        });
      } else {
        await handeladdNewDegApiCall(data);
      }
      setIsDialogOpen(false);
      form.reset();
    } catch (error) {
      console.error("Error saving designation:", error);
    }
  };

  return (
    <div className="w-full h-full flex justify-between bg-[#fefefe] rounded-lg">
      <div className="flex flex-col justify-start rounded-lg border-2 p-5 w-full gap-5 overflow-hidden">
        <PageHeader
          eyebrow="Designation Management"
          title="Designation List"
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
                  <Plus /> Add New Designation
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-125" showCloseButton={false}>
                <DialogHeader>
                  <DialogTitle>
                    {isUpdateMode
                      ? "Update Designation"
                      : "Add New Designation"}
                  </DialogTitle>
                </DialogHeader>
                <Form {...form}>
                  <form
                    onSubmit={form.handleSubmit(handleSubmit)}
                    className="space-y-4"
                  >
                    <InputField
                      control={form.control}
                      name="designation"
                      label="Designation Name"
                      placeholder="Enter designation name"
                    />

                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsDialogOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button type="submit">
                        {isUpdateMode ? "Update" : "Add"} Designation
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
            <DesignationTable
              rows={designationList || []}
              page={page}
              PAGE_SIZE={PAGE_SIZE}
              sortKey={sortKey}
              sortDir={sortDir}
              onSort={handleSort}
              onUpdate={handleUpdate}
              onDelete={designationDelete.requestDelete}
              search={search}
            />
          </div>
        </ScrollArea>
      </div>

      <ConfirmDeleteDialog
        open={designationDelete.open}
        onOpenChange={designationDelete.onOpenChange}
        onConfirm={designationDelete.confirmDelete}
        loading={designationDelete.deleting}
        title="Delete designation?"
        description="This designation will be permanently removed."
        details={[
          {
            label: "Designation",
            value: designationDelete.target?.Designation,
          },
        ]}
      />
    </div>
  );
};

export default DesignationComponent;
