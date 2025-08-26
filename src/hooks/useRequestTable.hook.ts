import { useState, useEffect } from "react";
import type { RequestInterface } from "../types/Request.type";
import { RequestStatusEnum } from "../types/Request.type";
import { fetchRequestsByFilter } from "../service/Request.api";

export function useRequestTable(userId: string, role: string, rowsPerPage: number = 5) {
  const [requests, setRequests] = useState<RequestInterface[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<RequestStatusEnum | "">("");
  const [filterRequester, setFilterRequester] = useState<string>("");

  const loadRequests = async () => {
    const params = {
      userId,
      role,
      page: currentPage,
      limit: rowsPerPage,
      search: search || undefined,
      type: filterType || undefined,
      status: filterStatus || undefined,
      requesterId: filterRequester || undefined,
    };
    try {
      const data = await fetchRequestsByFilter(params);
      console.log("Fetched requests data:", data);
      setRequests(data.data);
      setTotalPages(data.totalPages);
    } catch (err) {
      console.error("Error fetching requests:", err);
    }
  };

  useEffect(() => {
    loadRequests();
  }, [currentPage, search, filterType, filterStatus, filterRequester, userId, role]);

  const goToPage = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  return {
    requests,
    currentPage,
    totalPages,
    search,
    setSearch,
    filterType,
    setFilterType,
    filterStatus,
    setFilterStatus,
    filterRequester,
    setFilterRequester,
    goToPage,
  };
}
