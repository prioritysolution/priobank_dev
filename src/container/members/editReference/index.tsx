"use client";

import EditReferenceComponent from "@/src/components/members/editReference";
import { editReferenceHooks } from "./Hooks";

const EditReferenceContainer = () => {
  const { form, changeReferanceApiCall } = editReferenceHooks();

  const handleSubmit = (values: any) => {
    console.log("handleSubmit=", values);

    changeReferanceApiCall(values);
  };

  // const memNo = useWatch({
  //   control: form.control,
  //   name: "memNo",
  // });

  // const referenceId = useWatch({
  //   control: form.control,
  //   name: "referenceId",
  // });

  // useEffect(() => {
  //   fetchMember(memNo, orgBranchId?.toString() || "");
  // }, [memNo]);
  // useEffect(() => {
  //   fetchReference(referenceId, orgBranchId?.toString() || "");
  // }, [referenceId]);

  return <EditReferenceComponent form={form} handleSubmit={handleSubmit} />;
};

export default EditReferenceContainer;
