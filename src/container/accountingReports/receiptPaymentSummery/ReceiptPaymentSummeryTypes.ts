export interface ReceiptPaymentRow {
  Purp_Id: number;
  Purpose: string;
  Cash_Value: string;
  Bank_Value: string;
}

export interface ReceiptPaymentTotals {
  Total_Receipt_Cash: string;
  Total_Receipt_Bank: string;
  Total_Payment_Cash: string;
  Total_Payment_Bank: string;
}

export interface ReceiptPaymentSummaryData {
  from_date: string;
  to_date: string;
  branch_id: number;

  receipts: ReceiptPaymentRow[];

  payments: ReceiptPaymentRow[];

  totals: ReceiptPaymentTotals;
}

export interface ReceiptPaymentFormValues {
  branchId: string;
  fromDate: Date;
  toDate: Date;
}