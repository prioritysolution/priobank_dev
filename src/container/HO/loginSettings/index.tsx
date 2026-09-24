"use client";

import LoginSettingsComponent from "@/src/components/HO/loginSettings";
import { useLoginSettingsHook } from "./Hooks";

const LoginSettingsContainer = () => {
  const { form, loading, saving, handleSave } = useLoginSettingsHook();

  return (
    <LoginSettingsComponent
      form={form}
      loading={loading}
      saving={saving}
      onSave={handleSave}
    />
  );
};

export default LoginSettingsContainer;
