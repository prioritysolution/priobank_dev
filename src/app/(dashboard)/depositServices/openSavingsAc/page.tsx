import { Suspense } from "react";
import OpenSavingsAcContainer from '@/src/container/depositServices/openSavingsAc';

const OpenSavingsAcPage = () => {
  return (
    <Suspense fallback={null}>
      <OpenSavingsAcContainer />
    </Suspense>
  )
}

export default OpenSavingsAcPage;
