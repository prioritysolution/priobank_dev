import MaturedListContainer from "@/src/container/policies/maturedList";
import React, { Suspense } from "react";

export const metadata = {
  title: "Matured List | PrioBank",
  description: "Matured policies list",
};

const MaturedList = () => {
  return (
    <Suspense fallback={null}>
      <MaturedListContainer />
    </Suspense>
  );
};

export default MaturedList;
