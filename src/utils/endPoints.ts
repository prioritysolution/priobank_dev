const baseApiUrl = process.env.NEXT_PUBLIC_BASE_API_URL?.replace(/\/$/, "");

if (!baseApiUrl && typeof window !== "undefined") {
  console.error(
    "NEXT_PUBLIC_BASE_API_URL is missing. Add it to .env.local and restart the dev server.",
  );
}

const createApi = `${baseApiUrl ?? ""}/api/`;

export const endPoints = {
  getLoginFinYear: `${createApi}Org/GetLoginFinYear`,
  ProcessLogOut: `${createApi}Org/User/ProcessLogOut`,
  getPassword: (password: string) =>
    `${createApi}Org/User/GetPassword?password=${password}`,
  activeBranch: `${createApi}Org/get/ActiveBranch`,
  login: `${createApi}user/login`,
  getUserDashboard: `${createApi}Org/GetUserDashboard`,
  getDashboardItem: (branchid: string, date: string) =>
    `${createApi}Org/GetDashboardItem?branch_id=${branchid}&date=${date}`,
  //TODO: Master Setup
  getOperateBranch: (branchid: string) =>
    `${createApi}Org/MasterSetup/GetOperateBranch?branch_id=${branchid}`,
  getAgentName: (agentcode: string, branchid: string) =>
    `${createApi}Org/Membership/GetAgentName?agent_code=${agentcode}&branch_id=${branchid}`,
  getStateList: `${createApi}Org/MasterSetup/GetStateList`,
  getDistList: (stateid: string) =>
    `${createApi}Org/MasterSetup/GetDistList?state_id=${stateid}`,
  getnomRelation: `${createApi}Org/Membership/nomRelation`,
  getBankDetails: (ifsc: string) =>
    `${createApi}Org/Membership/GetBankDetails?ifsc=${ifsc}`,
  getChargeDetails: (typeid: string) =>
    `${createApi}Org/Membership/GetChargeDetails?type_id=${typeid}`,

  addProfile: `${createApi}Org/MemberShip/AddProfile`,
  getRank: `${createApi}Org/MasterSetup/GetRank`,
  getApplOptions: (optGrpId: string | number) =>
    `${createApi}Org/MasterSetup/GetApplOptions?Opt_Grp_Id=${encodeURIComponent(String(optGrpId))}`,
  getPlan: `${createApi}Org/MasterSetup/GetPlan`,
  getBusinessRatio: (params?: {
    ratio_id?: string | number;
    rank_name?: string;
  }) => {
    const qs = new URLSearchParams();
    if (
      params?.ratio_id !== undefined &&
      params?.ratio_id !== null &&
      String(params.ratio_id).trim() !== ""
    ) {
      qs.set("ratio_id", String(params.ratio_id).trim());
    }
    if (params?.rank_name && String(params.rank_name).trim() !== "") {
      qs.set("rank_name", String(params.rank_name).trim());
    }
    const query = qs.toString();
    return `${createApi}Org/MasterSetup/GetBusinessRatio${
      query ? `?${query}` : ""
    }`;
  },
  addBusinessRatio: `${createApi}Org/MasterSetup/AddBusinessRatio`,
  updateBusinessRatio: `${createApi}Org/MasterSetup/UpdateBusinessRatio`,
  deleteBusinessRatio: (ratio_id: string | number) =>
    `${createApi}Org/MasterSetup/DeleteBusinessRatio?ratio_id=${encodeURIComponent(String(ratio_id))}`,
  getPerformanceBonus: (params?: {
    id?: string | number;
    rank_id?: string | number;
    plan_id?: string | number;
    page_no?: string | number;
    page_size?: string | number;
  }) => {
    const qs = new URLSearchParams();
    if (
      params?.id !== undefined &&
      params?.id !== null &&
      String(params.id).trim() !== ""
    ) {
      qs.set("id", String(params.id).trim());
    }
    if (
      params?.rank_id !== undefined &&
      params?.rank_id !== null &&
      String(params.rank_id).trim() !== ""
    ) {
      qs.set("rank_id", String(params.rank_id).trim());
    }
    if (
      params?.plan_id !== undefined &&
      params?.plan_id !== null &&
      String(params.plan_id).trim() !== ""
    ) {
      qs.set("plan_id", String(params.plan_id).trim());
    }
    if (
      params?.page_no !== undefined &&
      params?.page_no !== null &&
      String(params.page_no).trim() !== ""
    ) {
      const pageVal = String(params.page_no).trim();
      // Backend may accept either page_no (project convention) or page
      qs.set("page_no", pageVal);
      qs.set("page", pageVal);
    }
    if (
      params?.page_size !== undefined &&
      params?.page_size !== null &&
      String(params.page_size).trim() !== ""
    ) {
      qs.set("page_size", String(params.page_size).trim());
    }
    const query = qs.toString();
    return `${createApi}Org/MasterSetup/GetPerformanceBonus${
      query ? `?${query}` : ""
    }`;
  },
  addPerformanceBonus: `${createApi}Org/MasterSetup/AddPerformanceBonus`,
  updatePerformanceBonus: `${createApi}Org/MasterSetup/UpdatePerformanceBonus`,
  deletePerformanceBonus: (id: string | number) =>
    `${createApi}Org/MasterSetup/DeletePerformanceBonus?id=${encodeURIComponent(String(id))}`,
  addCollector: `${createApi}Org/MemberShip/AddCollector`,
  memberToCollector: `${createApi}Org/MemberShip/MemberToCollector`,

  // TODO: Members pending list
  getMembersPendingList: (
    pageno: string,
    branchid: string,
    search: string,
    fromdate: string,
    todate: string,
  ) =>
    `${createApi}Org/MemberShip/PendingList?page_no=${pageno}&branch_id=${branchid}&search=${search}&from_date=${fromdate}&to_date=${todate}`,
  updateMemberProfile: `${createApi}Org/MemberShip/UpdateMemberProfile`,

  approveReject: `${createApi}Org/MemberShip/ApproveReject`,
  // members/pending + members/approvedList
  deleteMember: (mem_id: string | number) =>
    `${createApi}Org/MemberShip/DeleteMember?mem_id=${encodeURIComponent(String(mem_id))}`,

  // Policy specific endpoints
  approveRejectPolicy: (
    policyId: string,
    operationMode: string,
    remarks?: string,
  ) => {
    return `/policy/approve-reject/${policyId}`;
  },

  updatePolicy: `${createApi}Org/ProcessDeposit/UpdatePolicy`,
  // policies/pendingList + policies/approvedList
  deletePolicy: (pol_id: string | number) =>
    `${createApi}Org/ProcessDeposit/DeletePolicy?pol_id=${encodeURIComponent(String(pol_id))}`,
  getMemberRefInfo: (memno: string, branchid: string) =>
    `${createApi}Org/MemberShip/GetMemberRefInfo?mem_no=${memno}&branch_id=${branchid}`,
  changeReferance: `${createApi}Org/MemberShip/ChangeReferance`,
  getApprvMemList: (
    pageno: string,
    branchid: string,
    search: string,
    fromdate: string,
    todate: string,
  ) =>
    `${createApi}Org/MemberShip/GetApprvMemList?page_no=${pageno}&branch_id=${branchid}&search=${search}&from_date=${fromdate}&to_date=${todate}`,

  genCollectReceipt: (memid: string) =>
    `${createApi}Org/MemberShip/GenCollectReceipt?mem_id=${memid}`,

  getSelfBusiness: ({
    assocId,
    agentCode,
    fromDate,
    toDate,
  }: {
    assocId?: number | string | null;
    agentCode?: string;
    fromDate: string;
    toDate: string;
  }) => {
    const params = new URLSearchParams();

    // agent_code is only a legacy fallback when assoc_id cannot be resolved
    if (assocId) {
      params.append("assoc_id", String(assocId));
    } else if (agentCode) {
      params.append("agent_code", agentCode);
    }

    params.append("frm_date", fromDate);
    params.append("to_date", toDate);

    return `${createApi}Org/MemberShip/GetSelfBusiness?${params.toString()}`;
  },

  teamBusiness: (
    agentCode: string,
    fromDate: string,
    toDate: string
  ) =>
    `${createApi}Org/FinancialReporting/TeamBusiness?agent_code=${encodeURIComponent(
      agentCode
    )}&from_date=${encodeURIComponent(
      fromDate
    )}&to_date=${encodeURIComponent(
      toDate
    )}`,

  


  achievementDetails: (
  agentCode: string,
  fromDate: string,
  toDate: string,
) => {
  const params = new URLSearchParams();

  if (agentCode?.trim()) {
    params.append("agent_code", agentCode.trim().toUpperCase());
  }

  params.append("from_date", fromDate);
  params.append("to_date", toDate);

  return `${createApi}Org/FinancialReporting/AchievementDetails?${params.toString()}`;
},

  // TODO: collector pending list
  getCollectorPendingList: (
    pageno: string,
    branchid: string,
    search: string,
    fromdate: string,
    todate: string,
  ) =>
    `${createApi}Org/MemberShip/GetPendingCollectorList?page_no=${pageno}&branch_id=${branchid}&search=${search}&from_date=${fromdate}&to_date=${todate}`,
  updateCollectorProfile: `${createApi}Org/MemberShip/UpdateCollector`,
  // collectors/pending + collectors/approvedList
  deleteCollector: (coll_id: string | number) =>
    `${createApi}Org/MemberShip/DeleteCollector?coll_id=${encodeURIComponent(String(coll_id))}`,
  getCollectorData: (collno: string, branchid: string) =>
    `${createApi}Org/MemberShip/GetCollectorData?coll_no=${collno}&branch_id=${branchid}`,
  changeCollRank: `${createApi}Org/MemberShip/ChangeCollRank`,
  getCollectorApprovedList: (
    pageno: string,
    branchid: string,
    search: string,
    fromdate: string,
    todate: string,
  ) =>
    `${createApi}Org/MemberShip/GetApprvCollList?page_no=${pageno}&branch_id=${branchid}&search=${search}&from_date=${fromdate}&to_date=${todate}`,

  getCollectorChain: (agent_code: string) =>
    `${createApi}Org/MemberShip/GetCollectorChain?agent_code=${agent_code}`,

  getCollwiseRank: (agent_id: string) =>
    `${createApi}Org/Membership/GetCollwiseRank?agent_id=${agent_id}`,

  // TODO: policies
  getActivepolType: `${createApi}Org/MasterSetup/GetActivepolType`,
  getActivePolList: (
    branchid: string,
    search: string,
    fromdate: string,
    todate: string,
    type: string,
    plan: string,
    pageno: string,
    excludeMatured: boolean = false,
  ) =>
    `${createApi}Org/ProcessDeposit/GetActivePolList?branch_id=${branchid}&search=${search}&from_date=${fromdate}&to_date=${todate}&type=${type}&plan=${plan}&page_no=${pageno}${excludeMatured ? "&exclude_matured=1" : ""}`,

  // maturedList
  getMaturedPolList: (
    branchid: string,
    search: string,
    fromdate: string,
    todate: string,
    type: string,
    plan: string,
    pageno: string,
  ) =>
    `${createApi}Org/ProcessDeposit/GetMaturedPolList?branch_id=${branchid}&search=${search}&from_date=${fromdate}&to_date=${todate}&type=${type}&plan=${plan}&page_no=${pageno}`,

  // payments/maturity
  searchMaturityPol: (
    branchid: string,
    type: string,
    plan: string,
    search: string,
    pageno: string,
    pagesize: string = "50",
  ) =>
    `${createApi}Org/ProcessDeposit/SearchMaturityPol?branch_id=${branchid}&type=${type}&plan=${plan}&search=${search}&page_no=${pageno}&page_size=${pagesize}`,
  getMaturityPolDetails: (pol_no: string) =>
    `${createApi}Org/ProcessDeposit/GetMaturityPolDetails?pol_no=${encodeURIComponent(pol_no)}`,
  getMemberBankDetails: (mem_id: string) =>
    `${createApi}Org/ProcessDeposit/GetMemberBankDetails?mem_id=${encodeURIComponent(mem_id)}`,
  calMaturityPayment: (pol_id: string, closing_date: string, roi: string) =>
    `${createApi}Org/ProcessDeposit/CalMaturityPayment?pol_id=${encodeURIComponent(pol_id)}&closing_date=${encodeURIComponent(closing_date)}${roi ? `&roi=${encodeURIComponent(roi)}` : ""}`,
  postMaturity: `${createApi}Org/ProcessDeposit/PostMaturityPayment`,

  // newPolicy
  getMemberInfo: (memno: string) =>
    `${createApi}Org/ProcessDeposit/GetMemberInfo?mem_no=${memno}`,
  getPolicyType: `${createApi}Org/ProcessDeposit/GetPolicyType`,
  policyPlan: (poltype: string) =>
    `${createApi}Org/ProcessDeposit/PolicyPlan?pol_type=${poltype}`,
  calMaturity: (
    poltype: string,
    amount: string,
    roi: string,
    duration: string,
  ) =>
    `${createApi}Org/ProcessDeposit/CalMaturity?pol_type=${poltype}&amount=${amount}&roi=${roi}&duration=${duration}`,

  addNewPolicy: () => `${createApi}Org/ProcessDeposit/AddNewPolicy`,

  genPolicyReceipt: (recid: string) =>
    `${createApi}Org/ProcessDeposit/GenPolicyReceipt?rec_id=${recid}`,
  checkAmount: (plan_id: string, amount: string) =>
    `${createApi}Org/ProcessDeposit/CheckAmount?plan_id=${plan_id}&amount=${amount}`,

  // pendingList
  getPendingList: (
    branchid: string,
    search: string,
    fromdate: string,
    todate: string,
    type: string,
    plan: string,
    pageno: string,
  ) =>
    `${createApi}Org/ProcessDeposit/GetPendingList?branch_id=${branchid}&search=${search}&from_date=${fromdate}&to_date=${todate}&type=${type}&plan=${plan}&page_no=${pageno}`,

  // TODO: Branch
  // new Branch
  getBranchList: (branchid: string) =>
    `${createApi}Org/MasterSetup/GetBranchList?branch_id=${branchid}`,
  addBranch: `${createApi}Org/MasterSetup/AddBranch`,
  updateBranch: `${createApi}Org/MasterSetup/UpdateBranch`,
  deleteBranch: (branch_id: string | number) =>
    `${createApi}Org/MasterSetup/DeleteBranch?branch_id=${encodeURIComponent(String(branch_id))}`,

  // Designation
  getDegList: `${createApi}Org/MasterSetup/GetDegList`,
  addNewDeg: `${createApi}Org/MasterSetup/AddNewDeg`,
  updateDeg: `${createApi}Org/MasterSetup/UpdateDeg`,
  deleteDeg: (deg_id: string | number) =>
    `${createApi}Org/MasterSetup/DeleteDeg?deg_id=${encodeURIComponent(String(deg_id))}`,

  // Employee
  employeeList: (branchid: string) =>
    `${createApi}Org/MasterSetup/EmployeeList?branch_id=${branchid}`,
  addEmployee: `${createApi}Org/MasterSetup/AddEmployee`,
  updateEmployee: `${createApi}Org/MasterSetup/UpdateEmployee`,
  deleteEmployee: (emp_id: string | number) =>
    `${createApi}Org/MasterSetup/DeleteEmployee?emp_id=${encodeURIComponent(String(emp_id))}`,
  // TODO: collection
  // pendingList
  getPayType: `${createApi}Org/Approvel/GetPayType`,
  GetPendingList: (
    branchid: string,
    type: string,
    fromdate: string,
    todate: string,
    pageno: string,
  ) =>
    `${createApi}Org/Approvel/GetPendingList?branch_id=${branchid}&type=${type}&from_date=${fromdate}&to_date=${todate}&page_no=${pageno}`,
  apprvPayment: `${createApi}Org/Approvel/ApprvPayment`,

  //ApproveList

  getApproveList: (
    branch_id: string,
    type: string,
    from_date: string,
    to_date: string,
    page_no: string,
  ) =>
    `${createApi}Org/Approvel/GetApproveList?branch_id=${branch_id}&type=${type}&from_date=${from_date}&to_date=${to_date}&page_no=${page_no}`,

  // RejectionList
  getRejectList: (
    branch_id: string,
    type: string,
    from_date: string,
    to_date: string,
    page_no: string,
  ) =>
    `${createApi}Org/Approvel/GetRejectList?branch_id=${branch_id}&type=${type}&from_date=${from_date}&to_date=${to_date}&page_no=${page_no}`,

  // collectionApproval pending / approved / rejection lists
  deleteCollection: (type: string, type_id: string, rec_id: string) =>
    `${createApi}Org/Approvel/DeleteCollection?${new URLSearchParams({
      type: String(type),
      type_id: String(type_id),
      rec_id: String(rec_id),
    }).toString()}`,

  // Add Installment
  getInstallmentData: (pol_no: string) =>
    `${createApi}Org/ProcessDeposit/GetInstallmentData?pol_no=${pol_no}`,
  postPolicyRenewal: `${createApi}Org/ProcessDeposit/PostPolicyRenewal`,

  //TODO: payments
  // /otherVoucher
  getVouchType: `${createApi}Org/ProcessVoucherEntry/GetVouchType`,
  getPurpose: `${createApi}Org/ProcessVoucherEntry/GetPurpose`,
  postOtherVoucher: `${createApi}Org/ProcessVoucherEntry/PostOtherVoucher`,
  // misVoucher
  getMisPayList: (
    frm_date: string,
    to_date: string,
    branch_id: string,
    page_no: string,
  ) =>
    `${createApi}Org/ProcessDeposit/GetMisPayList?frm_date=${frm_date}&to_date=${to_date}&branch_id=${branch_id}&page_no=${page_no}`,

  //TODO: HO
  getHoOtherPendingList: (
    frm_date: string,
    to_date: string,
    branch_id: string,
    page_no: string,
  ) =>
    `${createApi}Org/Approvel/GetHoOtherPendingList?frm_date=${frm_date}&to_date=${to_date}&branch_id=${branch_id}&page_no=${page_no}`,
  apprvRejectOtherVouch: `${createApi}Org/Approvel/ApprvRejectOtherVouch`,
  searchAgent: (keyword: string, page_no: string) =>
    `${createApi}Org/MemberShip/SearchAgent?keyword=${keyword}&page_no=${page_no}`,
  searchMember: (keyword: string, page_no: string) =>
    `${createApi}Org/MemberShip/SearchMember?keyword=${keyword}&page_no=${page_no}`,
  // TODO: accountingReports
  // receiptPayment
  receiptPayment: (branch_id: string, date: string) =>
    `${createApi}Org/FinancialReporting/ReceiptPayment?branch_id=${branch_id}&date=${date}`,

  receiptPaymentSummary: (
    from_date: string,
    to_date: string,
    branch_id: string,
  ) =>
    `${createApi}Org/FinancialReporting/ReceiptPaymentSummary?from_date=${from_date}&to_date=${to_date}&branch_id=${branch_id}`,

  PayoutMIS: `${createApi}Org/ProcessDeposit/PayoutMIS`,
  getDueInstList: (pol_id: string) =>
    `${createApi}Org/ProcessDeposit/GetDueInstList?pol_id=${pol_id}`,
  getMisPayListAll: (
    frm_date: string,
    to_date: string,
    branch_id: string,
    page_no: string,
  ) =>
    `${createApi}Org/ProcessDeposit/GetMisPayListAll?frm_date=${frm_date}&to_date=${to_date}&branch_id=${branch_id}&page_no=${page_no}`,
  generateCertificate: (pol_no: string) =>
    `${createApi}Org/ProcessDeposit/Certificate/Gencertificate?pol_no=${pol_no}`,
  getDownLineChain: (agent_code: string) =>
    `${createApi}Org/MemberShip/GetDownLineChain?agent_code=${agent_code}`,
  getConfig: `${createApi}Org/ProcessDeposit/Passbook/GetConfig`,
  getOptions: `${createApi}Org/ProcessDeposit/Passbook/GetOptions`,

  getPrintData: (pol_no?: string, account_no?: string) => {
    const qs = new URLSearchParams();
    if (account_no) qs.set("account_no", String(account_no));
    else if (pol_no) qs.set("pol_no", String(pol_no));
    return `${createApi}Org/ProcessDeposit/Pasbook/GetPrintData?${qs.toString()}`;
  },
  /** Omit `last_sl` when empty/null — required for first print (policy + savings). */
  getTransData: (pol_id: string, date: string, last_sl?: string | null) => {
    const qs = new URLSearchParams();
    qs.set("pol_id", String(pol_id));
    qs.set("date", String(date));
    if (
      last_sl !== undefined &&
      last_sl !== null &&
      String(last_sl).trim() !== ""
    ) {
      qs.set("last_sl", String(last_sl));
    }
    return `${createApi}Org/ProcessDeposit/Passbook/GetTransData?${qs.toString()}`;
  },
  pushLog: `${createApi}Org/ProcessDeposit/Passbook/PushLog`,
  sbGetPrintData: (account_no: string) =>
    `${createApi}Org/ProcessDeposit/SBPassbook/GetPrintData?${new URLSearchParams({ account_no: String(account_no) }).toString()}`,
  /** `last_sl` is sent empty for a first print. */
  sbGetTransData: (account_id: string, date: string, last_sl?: string | null) =>
    `${createApi}Org/ProcessDeposit/SBPassbook/GetTransData?${new URLSearchParams({
      account_id: String(account_id),
      date: String(date),
      last_sl:
        last_sl === undefined || last_sl === null ? "" : String(last_sl).trim(),
    }).toString()}`,
  sbPushLog: `${createApi}Org/ProcessDeposit/SBPassbook/PushLog`,
  getApprvReceipt: (type: string, type_id: string, rec_id: string) =>
    `${createApi}Org/Approvel/GetApprvReceipt?type=${type}&type_id=${type_id}&rec_id=${rec_id}`,
  getProfile: () => `${createApi}Org/User/GetProfile`,
  updatePasswd: (user_pass: string) =>
    `${createApi}Org/User/UpdatePasswd?user_pass=${user_pass}`,
  getAllUserList: (branchid: string, page_no: string, name: string) =>
    `${createApi}Org/MasterSetup/GetAllUserList?branch_id=${branchid}&page_no=${page_no}&name=${name}`,
  getBranchEmployee: (branchid: string) =>
    `${createApi}Org/MasterSetup/GetBranchEmployee?branch_id=${branchid}`,
  getUserGroup: () => `${createApi}Org/MasterSetup/GetUserGroup`,
  addUser: `${createApi}Org/MasterSetup/AddUser`,
  updateUser: `${createApi}Org/MasterSetup/UpdateUser`,
  deleteUser: (user_id: string | number) =>
    `${createApi}Org/MasterSetup/DeleteUser?user_id=${encodeURIComponent(String(user_id))}`,

  // HO/loginSettings — security policy (login attempts + password rules)
  getSecurityPolicy: `${createApi}Org/MasterSetup/GetSecurityPolicy`,
  updateSecurityPolicy: `${createApi}Org/MasterSetup/UpdateSecurityPolicy`,

  // MIS/installmentDue

  getInstdueMember: (pol_no: string) =>
    `${createApi}Org/MIS/GetInstdueMember?pol_no=${pol_no}`,
  getInstDueList: (pol_id: string) =>
    `${createApi}Org/MIS/GetInstDueList?pol_id=${pol_id}`,
  getInstPaidList: (pol_id: string) =>
    `${createApi}Org/MIS/GetInstPaidList?pol_id=${pol_id}`,

  // MIS/joinigRegister
  getAssocType: `${createApi}Org/MasterSetup/GetAssocType`,
  joinRegister: (
    frm_date: string,
    to_date: string,
    branch_id: string,
    type: string,
  ) =>
    `${createApi}Org/MIS/JoinRegister?frm_date=${frm_date}&to_date=${to_date}&branch_id=${branch_id}&type=${type}`,

  newPolRegister: (
    frm_date: string,
    to_date: string,
    pol_type: string,
    pol_plan: string,
    branch_id: string,
  ) =>
    `${createApi}Org/MIS/NewPolRegister?frm_date=${frm_date}&to_date=${to_date}&pol_type=${pol_type}&pol_plan=${pol_plan}&branch_id=${branch_id}`,

  collectionRegister: (
    frm_date: string,
    to_date: string,
    pol_type: string,
    pol_plan: string,
    branch_id: string,
  ) =>
    `${createApi}Org/MIS/CollectionRegister?frm_date=${frm_date}&to_date=${to_date}&pol_type=${pol_type}&pol_plan=${pol_plan}&branch_id=${branch_id}`,

  // MIS/MaturityRegister
  maturityRegister: (
    from_date: string,
    to_date: string,
    branch_id: string
  ) =>
    `${createApi}Org/FinancialReporting/MaturityRegister?from_date=${from_date}&to_date=${to_date}&branch_id=${branch_id}`,

  // /HO/collectorPayout

  getAgentPayoutList: (
    branch_id: string,
    search: string,
    page_no: string,
    for_month?: string,
    for_year?: string,
  ) => {
    const params = new URLSearchParams({
      branch_id,
      search,
      page_no,
    });
    if (for_month) params.append("for_month", for_month);
    if (for_year) params.append("for_year", for_year);
    return `${createApi}Org/MemberShip/GetAgentPayoutList?${params.toString()}`;
  },
  getPayoutYears: `${createApi}Org/MemberShip/GetPayoutYears`,
  getPayoutDetails: (assoc_id: string, month: string, year: string) =>
    `${createApi}Org/MemberShip/GetPayoutDetails?assoc_id=${assoc_id}&month=${month}&year=${year}`,

  postAgentPayout: `${createApi}Org/MemberShip/PostAgentPayout`,

  // /collectors/eligiblePayoutList
  getEligiblePayoutList: (
    branch_id: string,
    for_month: string,
    for_year: string,
    search: string,
  ) => {
    const params = new URLSearchParams({ branch_id, for_month, for_year });
    if (search?.trim()) params.append("search", search.trim());
    return `${createApi}Org/MemberShip/GetEligiblePayoutList?${params.toString()}`;
  },
  generateAchievementCommission: `${createApi}Org/MemberShip/GenerateAchievementCommission`,
  deleteAgentPayout: (pay_id: string | number) =>
    `${createApi}Org/MemberShip/DeleteAgentPayout?pay_id=${encodeURIComponent(String(pay_id))}`,

  // Deposit Services — Open Savings A/c
  getProdDeposit: `${createApi}Org/ProcessDeposit/GetProdDeposit`,
  addProdDeposit: `${createApi}Org/ProcessDeposit/AddProdDeposit`,
  updateProdDeposit: `${createApi}Org/ProcessDeposit/UpdateProdDeposit`,
  deleteProdDeposit: (product_id: string | number) =>
    `${createApi}Org/ProcessDeposit/DeleteProdDeposit?product_id=${encodeURIComponent(String(product_id))}`,
  getOperationMode: `${createApi}Org/ProcessDeposit/GetOperationMode`,
  getSavingsTransMode: `${createApi}Org/ProcessDeposit/GetSavingsTransMode`,
  openSavingsAccount: `${createApi}Org/ProcessDeposit/OpenSavingsAccount`,
  uploadSavingsSpecimen: `${createApi}Org/ProcessDeposit/UploadSavingsSpecimen`,
  getSavingsSpecimen: (account_no: string | number) =>
    `${createApi}Org/ProcessDeposit/GetSavingsSpecimen?account_no=${encodeURIComponent(String(account_no))}`,
  // depositServices/savingsAcList
  deleteSavingsAccount: (account_id: string | number) =>
    `${createApi}Org/ProcessDeposit/DeleteSavingsAccount?account_id=${encodeURIComponent(String(account_id))}`,
  getSavingsAccountById: (account_id: string | number) =>
    `${createApi}Org/ProcessDeposit/GetSavingsAccountById?account_id=${encodeURIComponent(String(account_id))}`,
  updateSavingsAccount: `${createApi}Org/ProcessDeposit/UpdateSavingsAccount`,

  // Deposit Services — Account Lookup (shared)
  getAccountLookup: (params?: { search?: string; account_no?: string }) => {
    const base = `${createApi}Org/ProcessDeposit/GetAccountLookup`;
    if (!params) return base;
    const query = new URLSearchParams();
    if (params.search) query.set("search", params.search);
    if (params.account_no) query.set("account_no", params.account_no);
    const qs = query.toString();
    return qs ? `${base}?${qs}` : base;
  },

  // Deposit Services — Deposit Receipts
  getSavingsAcDetails: (account_no?: string) =>
    account_no
      ? `${createApi}Org/ProcessDeposit/GetSavingsAcDetails?account_no=${encodeURIComponent(account_no)}`
      : `${createApi}Org/ProcessDeposit/GetSavingsAcDetails`,
  postSavingsReceipt: `${createApi}Org/ProcessDeposit/PostSavingsReceipt`,

  // Deposit Services — Withdrawal Payments
  postSavingsWithdrawal: `${createApi}Org/ProcessDeposit/PostSavingsWithdrawal`,

  // Deposit Services — Account Statement
  getSavingsStatement: (account_no: string) =>
    `${createApi}Org/ProcessDeposit/GetSavingsStatement?account_no=${account_no}`,

  // Deposit Services — Reports
  getSavingsReportType: `${createApi}Org/ProcessDeposit/GetSavingsReportType`,
  getSavingsReport: (
    opt_code: string,
    product_id: string,
    from_date: string,
    to_date: string,
    branch_id: string,
  ) =>
    `${createApi}Org/ProcessDeposit/GetSavingsReport?opt_code=${opt_code}&product_id=${product_id}&from_date=${from_date}&to_date=${to_date}&branch_id=${branch_id}`,

  // ==========================================
  // LOAN SERVICES ENDPOINTS
  // ==========================================
  
  // 1. New Application
  getProdLoan: `${createApi}Org/ProcessLoan/GetProdLoan`,
  addProdLoan: `${createApi}Org/ProcessLoan/AddProdLoan`,
  updateProdLoan: `${createApi}Org/ProcessLoan/UpdateProdLoan`,
  deleteProdLoan: (product_id: string | number) =>
    `${createApi}Org/ProcessLoan/DeleteProdLoan?product_id=${encodeURIComponent(String(product_id))}`,
  getLoanType: `${createApi}Org/ProcessLoan/GetLoanType`,
  getLoanPurpose: `${createApi}Org/ProcessLoan/GetLoanPurpose`,
  getRepayMode: `${createApi}Org/ProcessLoan/GetRepayMode`,
  addLoanApplication: `${createApi}Org/ProcessLoan/AddLoanApplication`,

  // 2. Group Formation
  getLoanApplDetails: (appl_no?: string) =>
    appl_no
      ? `${createApi}Org/ProcessLoan/GetLoanApplDetails?appl_no=${encodeURIComponent(appl_no)}`
      : `${createApi}Org/ProcessLoan/GetLoanApplDetails`,
  getLoanGroup: (group_id?: string | number) =>
    group_id !== undefined && group_id !== null && String(group_id).trim() !== ""
      ? `${createApi}Org/ProcessLoan/GetLoanGroup?group_id=${encodeURIComponent(String(group_id))}`
      : `${createApi}Org/ProcessLoan/GetLoanGroup`,
  formLoanGroup: `${createApi}Org/ProcessLoan/FormLoanGroup`,
  deleteLoanGroup: (group_id: string | number) =>
    `${createApi}Org/ProcessLoan/DeleteLoanGroup?group_id=${encodeURIComponent(String(group_id))}`,

  // 3. Loan Disbursement
  getDisbursePaymentMode: `${createApi}Org/ProcessLoan/GetDisbursePaymentMode`,
  postLoanDisbursement: `${createApi}Org/ProcessLoan/PostLoanDisbursement`,

  // 4. Installment Collection
  getLoanTransMode: `${createApi}Org/ProcessLoan/GetLoanTransMode`,
  getDisbursedLoanList: (params?: {
    appl_no?: string;
    branch_id?: string | number;
  }) => {
    const query = new URLSearchParams();
    const applNo = params?.appl_no?.trim();
    if (applNo) query.set("appl_no", applNo);
    if (
      params?.branch_id !== undefined &&
      params?.branch_id !== null &&
      String(params.branch_id).trim() !== "" &&
      String(params.branch_id).trim() !== "0"
    ) {
      query.set("branch_id", String(params.branch_id).trim());
    }
    const qs = query.toString();
    return qs
      ? `${createApi}Org/ProcessLoan/GetDisbursedLoanList?${qs}`
      : `${createApi}Org/ProcessLoan/GetDisbursedLoanList`;
  },
  getLoanAcDemand: (account_no: string, as_on_date: string) => 
    `${createApi}Org/ProcessLoan/GetLoanAcDemand?account_no=${account_no}&as_on_date=${as_on_date}`,
  postLoanInstallment: `${createApi}Org/ProcessLoan/PostLoanInstallment`,

  // 5. Account Statement
  getLoanStatement: (account_no: string) => 
    `${createApi}Org/ProcessLoan/GetLoanStatement?account_no=${account_no}`,
  getLoanTransAccountList: (params?: {
    keyword?: string;
    branch_id?: string | number | null;
  }) => {
    const query = new URLSearchParams();
    const keyword = params?.keyword?.trim();
    if (keyword) query.set("keyword", keyword);
    const branchId = String(params?.branch_id ?? "").trim();
    if (branchId && branchId !== "0") query.set("branch_id", branchId);
    const qs = query.toString();
    return qs
      ? `${createApi}Org/ProcessLoan/GetLoanTransAccountList?${qs}`
      : `${createApi}Org/ProcessLoan/GetLoanTransAccountList`;
  },

  // 6. Loan Reports
  getLoanReportType: `${createApi}Org/ProcessLoan/GetLoanReportType`,
  getLoanReport: (
    opt_code: string,
    product_id: string,
    from_date: string,
    to_date: string,
    branch_id: string,
  ) =>
    `${createApi}Org/ProcessLoan/GetLoanReport?opt_code=${opt_code}&product_id=${product_id}&from_date=${from_date}&to_date=${to_date}&branch_id=${branch_id}`,

  // Support tickets (proxied by src/app/api/support/tickets to the ticket service)
  getSupportTickets: (query: string) => `/api/support/tickets?${query}`,
  addSupportTicket: `/api/support/tickets`,
  getSupportTicketDetail: (ticketNo: string, phone: string) =>
    `/api/support/tickets/${encodeURIComponent(ticketNo)}?phone=${encodeURIComponent(phone)}`,
  supportTicketMessages: (ticketNo: string, phone: string) =>
    `/api/support/tickets/${encodeURIComponent(ticketNo)}/messages?phone=${encodeURIComponent(phone)}`,
  getSupportRealtime: (query: string) => `/api/support/realtime?${query}`,
  supportRealtimeAuth: `/api/support/realtime/auth`,
  supportSession: `/api/support/session`,
};



