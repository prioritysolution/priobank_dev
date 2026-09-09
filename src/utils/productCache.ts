import { cachedGet, clearCachedGet } from "@/src/utils/cachedGet";
import { endPoints } from "@/src/utils/endPoints";

export const fetchProdDepositCached = () =>
  cachedGet(endPoints.getProdDeposit);

export const clearProdDepositCache = () =>
  clearCachedGet(endPoints.getProdDeposit);

export const fetchProdLoanCached = () => cachedGet(endPoints.getProdLoan);

export const clearProdLoanCache = () => clearCachedGet(endPoints.getProdLoan);

export const fetchNomRelationCached = () =>
  cachedGet(endPoints.getnomRelation);
