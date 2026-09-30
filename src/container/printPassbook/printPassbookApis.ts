import { doGetApiCall, doPostApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

export const generateCertificateApi = async (pol_no: string) => {
  const res = await doGetApiCall({
    url: endPoints.generateCertificate(pol_no),
  });
  return res;
};

export const getConfigApi = async () => {
  const res = await doGetApiCall({ url: endPoints.getConfig });
  return res;
};

export const getOptionsApi = async () => {
  const res = await doGetApiCall({ url: endPoints.getOptions });
  return res;
};

/** Policy print: `pol_no`. Savings/current: `account_no` (preferred; skips policy lookup). */
export const getPrintDataApi = async (
  pol_no?: string,
  account_no?: string,
) => {
  const res = await doGetApiCall({
    url: endPoints.getPrintData(pol_no, account_no),
  });
  return res;
};

export const getTransDataApi = async (
  pol_id: string,
  date: string,
  last_sl?: string | null,
) => {
  const res = await doGetApiCall({
    url: endPoints.getTransData(pol_id, date, last_sl),
  });
  return res;
};

export const pushLogApi = async (data: any) => {
  const res = await doPostApiCall({
    url: endPoints.pushLog,
    bodyData: data,
  });
  return res;
};

export const getSbPrintDataApi = async (account_no: string) => {
  const res = await doGetApiCall({
    url: endPoints.sbGetPrintData(account_no),
  });
  return res;
};

export const getSbTransDataApi = async (
  account_id: string,
  date: string,
  last_sl?: string | null,
) => {
  const res = await doGetApiCall({
    url: endPoints.sbGetTransData(account_id, date, last_sl),
  });
  return res;
};

export const sbPushLogApi = async (data: any) => {
  const res = await doPostApiCall({
    url: endPoints.sbPushLog,
    bodyData: data,
  });
  return res;
};
