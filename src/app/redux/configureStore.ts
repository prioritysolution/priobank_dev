"use client";

import { configureStore } from "@reduxjs/toolkit";
import authReducer from "@/src/container/auth/login/LoginReducer";
import sidebarReducer from "@/src/container/sidebar/sidebarReducer";
import addNewReducer from "@/src/container/members/addNew/AddNewReducer";
import addNewCollectorReducer from "@/src/container/collectors/addNew/AddNewReducer";
import membersPendingReducer from "@/src/container/members/pending/PendingReducer";
import collectorPendingReducer from "@/src/container/collectors/pending/PendingReducer";
import collectorEditRankReducer from "@/src/container/collectors/editRank/EditRankReducer";
import membersApprovedReducer from "@/src/container/members/approvedList/approvedListReducer";
import CollectorApprovedReducer from "@/src/container/collectors/approvedList/approvedListReducer";
import dashboardReducer from "@/src/container/dashboard/DashboardReducer";
import PoliciesApprovedListReducer from "@/src/container/policies/approvedList/ApprovedListReducer";
import PoliciesMaturedListReducer from "@/src/container/policies/maturedList/MaturedListReducer";
import newBranchReducer from "@/src/container/branches/newBranch/NewBarnchReducer";
import designationReducer from "@/src/container/branches/designation/DesignationReducer";
import addEmployeeReducer from "@/src/container/branches/addEmployee/AddEmployeeReducer";
import newPolicyReducer from "@/src/container/policies/newPolicy/NewPolicyReducer";
import pendingListReducer from "@/src/container/policies/pendingList/pendingListReducer";
import collectionpendingListReducer from "@/src/container/collectionApproval/pendingList/pendingListReducer";
import collectionapprovedListReducer from "@/src/container/collectionApproval/approvedList/ApprovedListReducer";
import collectionrejectionListReducer from "@/src/container/collectionApproval/rejectionList/RejectionListReducer";
import addInstallmentReducer from "@/src/container/collection/addInstallment/AddInstallmentReducer";
import otherVoucherReducer from "@/src/container/payments/otherVoucher/otherVoucherReducer";
import voucherApprovalReducer from "@/src/container/HO/voucherApproval/voucherApprovalReducer";
import PolicySearchFormReducer from "@/src/common/form/policySearchForm/PolicySearchFormReducer";
import introducerSearchReducer from "@/src/common/form/IntroducerSearchForm/IntroducerSearchFormReducer";
import receiptPaymentReducer from "@/src/container/accountingReports/receiptPayment/ReceiptPaymentReducer";
import misVoucherReducer from "@/src/container/payments/misVoucher/MisVoucherReducer";
import maturityReducer from "@/src/container/payments/maturity/MaturityReducer";
import memberSearchReducer from "@/src/common/form/memberSearchForm/MemberSearchFormReducer";
import printPassbookReducer from "@/src/container/printPassbook/printPassbookReducer";
import TeamReducer from "@/src/container/collectors/team/TeamReducer";
import profileReducer from "@/src/container/profile/ProfileReducer";
import newUserReducer from "@/src/container/HO/newUser/NewUserReducer";
import installmentDueReducer from "@/src/container/MIS/installmentDue/InstallmentDueReducer";
import teamBusinessReducer from "@/src/container/collectors/teamBusiness/TeamBusinessReducer";
import joinigRegisterReducer from "@/src/container/MIS/joinigRegister/JoinigRegisterReducer";
import newPolRegisterReducer from "@/src/container/MIS/newPoliciesRegister/NewPoliciesRegisterReducer";
import collectionRegisterReducer from "@/src/container/MIS/collectionRegister/CollectionRegisterReducer";
import collectorPayoutReducer from "@/src/container/HO/collectorPayout/CollectorPayoutReducer";
import receiptPaymentSummeryReducer from "@/src/container/accountingReports/receiptPaymentSummery/ReceiptPaymentSummeryReducer";
import maturityRegisterReducer from "@/src/container/MIS/maturityRegister/MaturityRegisterReducer";
import achievementDetailsReducer from "@/src/container/collectors/achievementDetails/AchievementDetailsReducer";
import eligiblePayoutReducer from "@/src/container/collectors/eligiblePayoutList/EligiblePayoutReducer";
import openSavingsAcReducer from "@/src/container/depositServices/openSavingsAc/openSavingsAcReducer";
import depositReceiptsReducer from "@/src/container/depositServices/depositReceipts/depositReceiptsReducer";
import withdrawalPaymentsReducer from "@/src/container/depositServices/withdrawalPayments/withdrawalPaymentsReducer";
import accountStatementReducer from "@/src/container/depositServices/accountStatement/accountStatementReducer";
import depositReportsReducer from "@/src/container/depositServices/reports/reportsReducer";
import savingsAcListReducer from "@/src/container/depositServices/savingsAcList/SavingsAcListReducer";
import loanNewApplicationReducer from "@/src/container/loanServices/newApplication/NewApplicationReducer";
import loanGroupFormationReducer from "@/src/container/loanServices/groupFormation/GroupFormationReducer";
import loanDisbursementReducer from "@/src/container/loanServices/loanDisbursement/DisbursementReducer";
import loanInstallmentReducer from "@/src/container/loanServices/installmentCollection/InstallmentCollectionReducer";
import loanAccountStatementReducer from "@/src/container/loanServices/accountStatement/AccountStatementReducer";
import loanReportsReducer from "@/src/container/loanServices/reports/LoanReportsReducer";
import depositeSchemeReducer from "@/src/container/HO/depositeScheme/depositeSchemeReducer";
import loanSchemeReducer from "@/src/container/HO/loanScheme/loanSchemeReducer";
import ratioMasterReducer from "@/src/container/HO/ratioMaster/RatioMasterReducer";
import performanceBonusReducer from "@/src/container/HO/performanceBonus/PerformanceBonusReducer";
import supportNotifyReducer from "@/src/container/support/SupportReducer";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    dashboard: dashboardReducer,
    sidebar: sidebarReducer,
    addNewSlice: addNewReducer,
    addNewCollectorSlice: addNewCollectorReducer,
    membersPendingSlice: membersPendingReducer,
    collectorPendingSlice: collectorPendingReducer,
    collectorEditRankSlice: collectorEditRankReducer,
    membersApprovedSlice: membersApprovedReducer,
    CollectorApprovedSlice: CollectorApprovedReducer,
    PoliciesApprovedListSlice: PoliciesApprovedListReducer,
    PoliciesMaturedListSlice: PoliciesMaturedListReducer,
    newBranchSlice: newBranchReducer,
    designationSlice: designationReducer,
    addEmployeeSlice: addEmployeeReducer,
    newPolicySlice: newPolicyReducer,
    pendingListSlice: pendingListReducer,
    collectionpendingListSlice: collectionpendingListReducer,
    collectionapprovedListSlice: collectionapprovedListReducer,
    collectionrejectionListSlice: collectionrejectionListReducer,
    addInstallmentSlice: addInstallmentReducer,
    otherVoucherSlice: otherVoucherReducer,
    voucherApprovalSlice: voucherApprovalReducer,
    PolicySearchFormSlice: PolicySearchFormReducer,
    introducerSearchSlice: introducerSearchReducer,
    receiptPaymentSlice: receiptPaymentReducer,
    misVoucherSlice: misVoucherReducer,
    maturitySlice: maturityReducer,
    memberSearchSlice: memberSearchReducer,
    printPassbookSlice: printPassbookReducer,
    TeamSlice: TeamReducer,
    profile: profileReducer,
    newUserSlice: newUserReducer,
    installmentDueSlice: installmentDueReducer,
    teamBusinessSlice: teamBusinessReducer,
    joinigRegisterSlice: joinigRegisterReducer,
    newPolRegisterSlice: newPolRegisterReducer,
    collectionRegisterSlice: collectionRegisterReducer,
    collectorPayoutSlice: collectorPayoutReducer,
    receiptPaymentSummerySlice: receiptPaymentSummeryReducer,
    maturityRegisterSlice: maturityRegisterReducer,
    achievementDetailsSlice: achievementDetailsReducer,
    eligiblePayoutSlice: eligiblePayoutReducer,
    openSavingsAcSlice: openSavingsAcReducer,
    depositReceiptsSlice: depositReceiptsReducer,
    withdrawalPaymentsSlice: withdrawalPaymentsReducer,
    accountStatementSlice: accountStatementReducer,
    depositReportsSlice: depositReportsReducer,
    savingsAcListSlice: savingsAcListReducer,
    loanNewApplicationSlice: loanNewApplicationReducer,
    loanGroupFormationSlice: loanGroupFormationReducer,
    loanDisbursementSlice: loanDisbursementReducer,
    loanInstallmentSlice: loanInstallmentReducer,
    loanAccountStatementSlice: loanAccountStatementReducer,
    loanReportsSlice: loanReportsReducer,
    depositeSchemeSlice: depositeSchemeReducer,
    loanSchemeSlice: loanSchemeReducer,
    ratioMasterSlice: ratioMasterReducer,
    performanceBonusSlice: performanceBonusReducer,
    supportNotify: supportNotifyReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
