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
import { useEffect, useState } from "react";
import { useWatch } from "react-hook-form";
import IntroducerSearchFormInput from "@/src/common/form/IntroducerSearchForm";
import MemberSearchFormInput from "@/src/common/form/memberSearchForm";

const EditReferenceComponent = ({ form, handleSubmit }: any) => {
  const [isDisabledState, setIsDisabledState] = useState(false);

  // ✅ useWatch (BEST instead of watch)
  const memassocid = useWatch({
    control: form.control,
    name: "memassocid",
  });

  const refassocid = useWatch({
    control: form.control,
    name: "refassocid",
  });

  // ✅ useEffect to update disabled state
  useEffect(() => {
    if (memassocid !== "" && refassocid !== "") {
      setIsDisabledState(false);
    } else {
      setIsDisabledState(true);
    }
  }, [memassocid, refassocid]);

  const [onOpenReferenceModal, setonOpenReferenceModal] = useState(false);
  const [onOpenMemberModal, setonOpenMemberModal] = useState(false);

  return (
    <div className="w-full h-full flex justify-between bg-[#fefefe] rounded-lg">
      <div className="flex flex-col justify-start rounded-lg border-2 p-2 w-full gap-5 overflow-hidden">
        <PageHeader title="Edit Reference" />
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
                    name="memNo"
                    label="Member No"
                    placeholder="Enter member number"
                    startContent={<Hash className="h-3.5 w-3.5" />}
                    isRequired={true}
                  /> */}
                  <MemberSearchFormInput
                    formMethod={form}
                    name="memNo"
                    onOpenModal={onOpenMemberModal}
                    setonOpenModal={setonOpenMemberModal}
                    isRequired={true}
                  />
                  <InputField
                    control={form.control}
                    name="memName"
                    label="Full Name"
                    placeholder="Enter member name"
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
                    name="ref"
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
                </div>
              </div>

              <Separator />

              {/* New reference */}
              <div className="px-6 py-5">
                {/* <p className="text-lg font-semibold tracking-tight text-muted-foreground flex items-center gap-1.5 mb-4">
                  New reference details
                </p> */}

                <div className="relative mb-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-border"></div>
                  </div>
                  <div className="relative flex justify-center">
                    <span className="bg-background px-3 text-lg font-semibold tracking-tight text-muted-foreground">
                      New reference details
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {/* <InputField
                    control={form.control}
                    name="referenceId"
                    label="Reference ID"
                    placeholder="New reference ID"
                    startContent={<Hash className="h-3.5 w-3.5" />}
                    isRequired={true}
                  /> */}
                  <IntroducerSearchFormInput
                    formMethod={form}
                    name={"referenceId"}
                    onOpenModal={onOpenReferenceModal}
                    setonOpenModal={setonOpenReferenceModal}
                    isRequired={true}
                  />
                  <InputField
                    control={form.control}
                    name="referenceName"
                    label="Reference Name"
                    placeholder="New reference name"
                    startContent={<User className="h-3.5 w-3.5" />}
                    disabled
                  />
                  <InputField
                    control={form.control}
                    name="referencemob"
                    label="Mobile No"
                    placeholder="New mobile number"
                    startContent={<Phone className="h-3.5 w-3.5" />}
                    disabled
                  />
                  <InputField
                    control={form.control}
                    name="referenceRank"
                    label="Rank"
                    placeholder="New rank"
                    startContent={<Star className="h-3.5 w-3.5" />}
                    disabled
                  />
                </div>

                <Separator className="my-4" />

                <FormField
                  control={form.control}
                  name="referenceRemark"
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
                >
                  <Save className="h-3.5 w-3.5" /> Update
                </Button>
              </div>
            </form>
          </Form>
        </ScrollArea>
      </div>
    </div>
  );
};

export default EditReferenceComponent;
