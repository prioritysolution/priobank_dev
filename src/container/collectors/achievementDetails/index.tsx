// "use client";

// import React, { useEffect } from "react";
// import { useDispatch } from "react-redux";
// import AchievementDetailsComponent from "@/src/components/collectors/achievementDetails";
// import { useAchievementDetailsHook } from "./Hooks";
// import { clearAchievementData } from "./AchievementDetailsReducer";

// const AchievementDetailsContainer = () => {
//   // 🔥 FIX 2: Destructure isFetchingPage
//   const { form, onSubmit, loading, resetForm, handlePageChange, isFetchingPage } = useAchievementDetailsHook(); 
//   const dispatch = useDispatch();

//   useEffect(() => {
//     return () => {
//       dispatch(clearAchievementData());
//     };
//   }, [dispatch]);

//   return (
//     <AchievementDetailsComponent
//       form={form}
//       onSubmit={onSubmit}
//       loading={loading}
//       resetForm={resetForm}
//       handlePageChange={handlePageChange}
//       isFetchingPage={isFetchingPage} // <-- Pass it down!
//     />
//   );
// };

// export default AchievementDetailsContainer;

"use client";

import React, { useEffect } from "react";
import { useDispatch } from "react-redux";

import AchievementDetailsComponent from "@/src/components/collectors/achievementDetails";

import { useAchievementDetailsHook } from "./Hooks";

import {
  clearAchievementData,
} from "./AchievementDetailsReducer";

const AchievementDetailsContainer = () => {

  const {
    form,
    onSubmit,
    loading,
    resetForm,
  } = useAchievementDetailsHook();

  const dispatch = useDispatch();

  useEffect(() => {

    return () => {

      dispatch(
        clearAchievementData(),
      );

    };

  }, [dispatch]);

  return (

    <AchievementDetailsComponent
      form={form}
      onSubmit={onSubmit}
      loading={loading}
      resetForm={resetForm}
    />

  );
};

export default AchievementDetailsContainer;