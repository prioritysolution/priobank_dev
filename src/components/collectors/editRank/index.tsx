"use client";
import { Form } from "@/src/components/ui/form";
import { Textarea } from "@/src/components/ui/textarea";
import { Badge } from "@/src/components/ui/badge";
import { Separator } from "@/src/components/ui/separator";
import { Button } from "@/src/components/ui/button";
import InputField from "@/src/common/formFields/InputField";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/src/components/ui/form";
import { User, Phone, Star, Hash, MessageSquare, Save } from "lucide-react";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import { PageHeader } from "@/src/components/shared";
import { useSelector } from "react-redux";
import DropdownField from "@/src/common/formFields/DropdownField";
import { useState, useEffect } from "react";
import { useWatch } from "react-hook-form";
import IntroducerSearchFormInput from "@/src/common/form/IntroducerSearchForm";

const EditRankComponent = ({ form, handleSubmit }: any) => {
  //   console.log("refRank=", form.watch("refRank"));

  const Rank = useSelector((state: any) => state.collectorEditRankSlice.Rank);

  const [isDisabledState, setIsDisabledState] = useState(false);

  // ✅ useWatch (BEST instead of watch)
  const refassocId = useWatch({
    control: form.control,
    name: "refassocId",
  });

  const currRankId = useWatch({
    control: form.control,
    name: "currRankId",
  });

  // ✅ useEffect to update disabled state
  useEffect(() => {
    if (refassocId !== "" && currRankId !== "") {
      setIsDisabledState(false);
    } else {
      setIsDisabledState(true);
    }
  }, [refassocId, currRankId]);

  const [onOpenReferenceModal, setonOpenReferenceModal] = useState(false);

  return (
    <div className="w-full h-full flex justify-between bg-[#fefefe] rounded-lg">
      <div className="flex flex-col justify-start rounded-lg border-2 p-2 w-full gap-5 overflow-hidden">
        <PageHeader title="Edit Rank" />
        <ScrollArea className="w-full px-2 sm:px-2 2xl:px-2">
          <Form {...form}>
            <form
              className="flex flex-col"
              autoComplete="off"
              onSubmit={form.handleSubmit(handleSubmit)}
            >
              {/* Member details */}
              <div className="px-6 py-1">
                <div className="relative mb-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-border"></div>
                  </div>
                  <div className="relative flex justify-center">
                    <span className="bg-background px-3 text-lg font-semibold tracking-tight text-muted-foreground">
                      Member details
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {/* <InputField
                    control={form.control}
                    name="collId"
                    label="Collector ID"
                    placeholder="Enter collector ID"
                    startContent={<Hash className="h-3.5 w-3.5" />}
                    isRequired={true}
                  /> */}
                  <IntroducerSearchFormInput
                    formMethod={form}
                    name={"collId"}
                    onOpenModal={onOpenReferenceModal}
                    setonOpenModal={setonOpenReferenceModal}
                    isRequired={true}
                  />
                  <InputField
                    control={form.control}
                    name="collName"
                    label="Collector Name"
                    placeholder="Enter collector name"
                    startContent={<User className="h-3.5 w-3.5" />}
                    disabled
                  />
                  <InputField
                    control={form.control}
                    name="mobile"
                    label="Mobile No"
                    placeholder="Enter mobile number"
                    startContent={<Phone className="h-3.5 w-3.5" />}
                    disabled
                  />
                  <InputField
                    control={form.control}
                    name="rank"
                    label="Rank"
                    placeholder="Enter rank"
                    startContent={<Star className="h-3.5 w-3.5" />}
                    disabled
                  />
                  <InputField
                    control={form.control}
                    name="refId"
                    label="Reference ID"
                    placeholder="Enter reference ID"
                    startContent={<Hash className="h-3.5 w-3.5" />}
                    disabled
                  />
                  <InputField
                    control={form.control}
                    name="refName"
                    label="Reference Name"
                    placeholder="Enter reference name"
                    startContent={<User className="h-3.5 w-3.5" />}
                    disabled
                  />
                  <InputField
                    control={form.control}
                    name="refRank"
                    label="Reference Rank"
                    placeholder="Enter reference rank"
                    startContent={<Star className="h-3.5 w-3.5" />}
                    disabled
                  />

                  <DropdownField
                    control={form.control}
                    name="currRankId"
                    label="Current Rank"
                    options={Rank}
                    optionLabelKey="Name"
                    optionValueKey="Rank_Id"
                    isSearch
                    isRequired={true}
                    sortValue="Rank_Id"
                  />

                  <FormField
                    control={form.control}
                    name="remarks"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[13px] font-medium text-[#00264D] flex items-center gap-1.5 uppercase tracking-wide">
                          <MessageSquare className="h-3 w-3" /> Remarks
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Enter any remarks or notes"
                            rows={3}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <Separator />

              {/* Footer */}
              <div className="flex justify-end ">
                <Button
                  type="submit"
                  size="sm"
                  className={`gap-1.5 py-6 px-6 ${
                    isDisabledState
                      ? "bg-gray-400 cursor-not-allowed opacity-50 pointer-events-none"
                      : "bg-[#6B1E2E] hover:bg-[#5a1826]"
                  }`}
                  disabled={isDisabledState}
                  // onClick={handleButtonClick}
                >
                  <Save className="h-3.5 w-3.5" /> {"Update"}
                </Button>
              </div>
            </form>
          </Form>
        </ScrollArea>
      </div>
    </div>
  );
};

export default EditRankComponent;
