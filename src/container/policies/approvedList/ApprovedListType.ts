export interface ApprovedListProps {
  form: any;
  onSubmit: (data: any, currentPage?: string) => void;
  approvedListData?: any[];
  page?: number;
  PAGE_SIZE?: number;
  sortKey?: string;
  sortDir?: "asc" | "desc";
  onSort?: (key: string) => void;
  search?: string;
}
