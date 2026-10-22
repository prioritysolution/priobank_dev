import {
  doDeleteApiCall,
  doGetApiCall,
  doPostApiCall,
  doPutApiCall,
} from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const getDegListApi = async () => {
  let data = {
    url: endPoints.getDegList,
  };
  const res = await doGetApiCall(data);
  return res;
};

export const addNewDegApi = async (data: any) => {
  let requestData = {
    url: endPoints.addNewDeg,
    bodyData: data,
  };
  const res = await doPostApiCall(requestData);
  return res;
};

export const updateDegApi = async (data: any) => {
  let requestData = {
    url: endPoints.updateDeg,
    bodyData: data,
  };
  const res = await doPutApiCall(requestData);
  return res;
};

export const deleteDegApi = async (degId: string | number) => {
  let data = {
    url: endPoints.deleteDeg(degId),
  };
  const res = await doDeleteApiCall(data);
  return res;
};
