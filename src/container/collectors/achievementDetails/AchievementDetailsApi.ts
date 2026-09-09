// import { doGetApiCall } from "@/src/utils/apiConfig";

// // ============================================================================
// // 🧠 SMART MOCK DATA GENERATOR (Simulates Backend & Standard Pagination)
// // ============================================================================
// const generateMockData = (agentCode: string, pageNo: number) => {
//   const PAGE_SIZE = 10; // 10 items per page as requested

//   // SCENARIO 1: BRANCH OVERVIEW (No Agent Code entered)
//   if (!agentCode || agentCode.trim() === "") {
//     const allBranchAgents = Array.from({ length: 125 }).map((_, i) => {
//       if (i === 0) return { name: "Rajesh Sharma (Top Performer)", code: "AGT-001", amount: 2500000 }; 
//       if (i === 1) return { name: "Sneha Patel", code: "AGT-002", amount: 800000 };
//       if (i === 2) return { name: "Amit Kumar", code: "AGT-003", amount: 650000 };
//       return { 
//         name: `Branch Agent ${i + 1}`, 
//         code: `AGT-${String(i + 1).padStart(3, '0')}`, 
//         amount: Math.floor(Math.random() * 50000) + 10000 
//       };
//     });

//     const totalBranchBusiness = allBranchAgents.reduce((sum, agent) => sum + agent.amount, 0);

//     const startIndex = (pageNo - 1) * PAGE_SIZE;
//     const paginatedAgents = allBranchAgents.slice(startIndex, startIndex + PAGE_SIZE);

//     return {
//       data: {
//         agent_name: "Head Office Branch",
//         agent_code: "ALL AGENTS",
//         rank: "Branch Overview",
//         total_business: totalBranchBusiness,
//         contributors: paginatedAgents,
//       },
//       pagination: {
//         current_page: pageNo,
//         total_pages: Math.ceil(allBranchAgents.length / PAGE_SIZE),
//         total_records: allBranchAgents.length
//       }
//     };
//   }

//   // SCENARIO 2: SPECIFIC AGENT SEARCH
//   const allDownlineAgents = Array.from({ length: 75 }).map((_, i) => {
//     if (i === 0) return { name: "Ravi Kumar (Downline Whale)", code: "AGT-7891", amount: 3500000 }; 
//     if (i === 1) return { name: "Anita Desai (Downline)", code: "AGT-7892", amount: 150000 };  
//     if (i === 2) return { name: "Self Business", code: agentCode, amount: 50000 };
//     return {
//       name: `Downline Contributor ${i + 1}`,
//       code: `AGT-78${90 + i}`,
//       amount: Math.floor(Math.random() * 20000) + 5000
//     };
//   });

//   const totalAgentBusiness = allDownlineAgents.reduce((sum, agent) => sum + agent.amount, 0);

//   const startIndex = (pageNo - 1) * PAGE_SIZE;
//   const paginatedAgents = allDownlineAgents.slice(startIndex, startIndex + PAGE_SIZE);

//   return {
//     data: {
//       agent_name: "Vikram Singh",
//       agent_code: agentCode,
//       rank: "Development Officer",
//       total_business: totalAgentBusiness,
//       contributors: paginatedAgents, 
//     },
//     pagination: {
//       current_page: pageNo,
//       total_pages: Math.ceil(allDownlineAgents.length / PAGE_SIZE),
//       total_records: allDownlineAgents.length
//     }
//   };
// };

// export const getAchievementDetailsApi = async (
//   agentCode: string,
//   fromDate: string,
//   toDate: string,
//   pageNo: string 
// ) => {
//   return new Promise<any>((resolve) => {
//     setTimeout(() => {
//       const mockResult = generateMockData(agentCode, Number(pageNo) || 1);
//       resolve({
//         status: 200,
//         data: {
//           message: "Success",
//           data: mockResult.data,
//           pagination: mockResult.pagination
//         }
//       });
//     }, 800);
//   });
// };


import { doGetApiCall } from "@/src/utils/apiConfig";
import { endPoints } from "@/src/utils/endPoints";

/**
 * Achievement Details API
 *
 * Backend:
 * GET /api/Org/FinancialReporting/AchievementDetails
 *
 * Parameters:
 * agent_code - optional
 * from_date  - required
 * to_date    - required
 */
export const getAchievementDetailsApi = async (
  agentCode: string,
  fromDate: string,
  toDate: string,
) => {
  const url = endPoints.achievementDetails(
    agentCode,
    fromDate,
    toDate,
  );

  console.log("Achievement Details API URL:", url);

  return await doGetApiCall({
    url,
  });
};