import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import RequestTable from "./RequestTable";
import { RequestStatusEnum } from "../types/Request.type";
import { useRequestTable } from "../hooks/useRequestTable.hook";

// src/components/RequestTable.test.tsx

// Mock CSS module
vi.mock("../styles/RequestTable.module.css", () => ({
  default: {
    "empty-state": "empty-state",
    filtersSection: "filtersSection",
    filtersGrid: "filtersGrid",
    filterGroup: "filterGroup",
    filterLabel: "filterLabel",
    filterSelect: "filterSelect",
    filtersBottom: "filtersBottom",
    searchInput: "searchInput",
    clearButton: "clearButton",
    "table-container": "table-container",
    "records-table": "records-table",
    "status-badge": "status-badge",
    "status-pending": "status-pending",
    "status-approved": "status-approved",
    "status-rejected": "status-rejected",
    "type-badge": "type-badge",
    "action-btn": "action-btn",
    pagination: "pagination",
    active: "active",
  },
}));

// Mock useNavigate
const mockNavigate = vi.fn();
vi.mock("react-router-dom", () => ({
  useNavigate: () => mockNavigate,
}));

// Mock useRequestTable
const mockSetSearch = vi.fn();
const mockSetFilterType = vi.fn();
const mockSetFilterStatus = vi.fn();
const mockSetFilterRequester = vi.fn();
const mockGoToPage = vi.fn();

const baseRequest = {
  id: "1",
  createdAt: new Date("2024-01-01T12:00:00Z").toISOString(),
  title: "Solicitud 1",
  description: "Descripción 1",
  type: "TipoA",
  status: RequestStatusEnum.PENDIENTE,
  requesterUser: { id: "u1", username: "user1" },
  approverUser: { id: "a1", username: "approver1" },
  history: [], // <-- agrega esto
};

const requests = [
  baseRequest,
  {
    ...baseRequest,
    id: "2",
    title: "Solicitud 2",
    type: "TipoB",
    status: RequestStatusEnum.APROBADO,
    requesterUser: { id: "u2", username: "user2" },
    approverUser: { id: "a2", username: "approver2" },
    history: [], // <-- agrega esto
  },
  {
    ...baseRequest,
    id: "3",
    title: "Solicitud 3",
    type: "TipoA",
    status: RequestStatusEnum.RECHAZADO,
    requesterUser: { id: "u1", username: "user1" },
    approverUser: { id: "a1", username: "approver1" },
    history: [], // <-- agrega esto
  },
];

vi.mock("../hooks/useRequestTable.hook", () => ({
  useRequestTable: vi.fn(),
}));

const mockedUseRequestTable = vi.mocked(useRequestTable);

function setupTable({
  userRole = "admin",
  requestsData = requests,
  currentPage = 1,
  totalPages = 2,
  search = "",
  filterType = "",
  filterStatus = "",
  filterRequester = "",
} = {}) {
  mockedUseRequestTable.mockReturnValue({
    requests: requestsData,
    currentPage,
    totalPages,
    search,
    setSearch: mockSetSearch,
    filterType,
    setFilterType: mockSetFilterType,
    filterStatus : filterStatus as "",
    setFilterStatus: mockSetFilterStatus,
    filterRequester,
    setFilterRequester: mockSetFilterRequester,
    goToPage: mockGoToPage,
  });
  return render(
    <RequestTable userId="u1" userRole={userRole} rowsPerPage={2} />
  );
}

describe("RequestTable", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

//   it("renders empty state if no requests", () => {
//     setupTable({ requestsData: [] });
//     expect(screen.getByText(/No hay solicitudes/i)).toBeInTheDocument();
//     expect(
//       screen.getByText(/No se encontraron solicitudes/i)
//     ).toBeInTheDocument();
//   });

//   it("renders table with correct columns for admin", () => {
//     setupTable({ userRole: "admin" });
//     expect(screen.getByText("Fecha Creación")).toBeInTheDocument();
//     expect(screen.getByText("Título")).toBeInTheDocument();
//     expect(screen.getByText("Solicitante")).toBeInTheDocument();
//     expect(screen.getByText("Aprobador")).toBeInTheDocument();
//     expect(screen.getByText("Estado")).toBeInTheDocument();
//     expect(screen.getByText("Acción")).toBeInTheDocument();
//   });

//   it("renders table with correct columns for solicitante", () => {
//     setupTable({ userRole: "solicitante" });
//     expect(screen.queryByText("Solicitante")).not.toBeInTheDocument();
//     expect(screen.getByText("Aprobador")).toBeInTheDocument();
//   });

//   it("renders table with correct columns for aprobador", () => {
//     setupTable({ userRole: "aprobador" });
//     expect(screen.getByText("Solicitante")).toBeInTheDocument();
//     expect(screen.queryByText("Aprobador")).not.toBeInTheDocument();
//   });

  it("renders correct number of rows", () => {
    setupTable();
    expect(screen.getAllByRole("row")).toHaveLength(requests.length + 1); // +1 for header
  });

  it("renders filters and allows changing them", () => {
    setupTable();
    const searchInput = screen.getByPlaceholderText(/Escribe para buscar/i);
    fireEvent.change(searchInput, { target: { value: "test" } });
    expect(mockSetSearch).toHaveBeenCalledWith("test");

    const statusSelect = screen.getByLabelText("Estado");
    fireEvent.change(statusSelect, { target: { value: RequestStatusEnum.APROBADO } });
    expect(mockSetFilterStatus).toHaveBeenCalledWith(RequestStatusEnum.APROBADO);

    const typeSelect = screen.getByLabelText("Tipo");
    fireEvent.change(typeSelect, { target: { value: "TipoA" } });
    expect(mockSetFilterType).toHaveBeenCalledWith("TipoA");
  });

  it("clears all filters when Limpiar is clicked", () => {
    setupTable({ search: "abc", filterType: "TipoA", filterStatus: RequestStatusEnum.PENDIENTE, filterRequester: "u1" });
    const clearBtn = screen.getByText("Limpiar");
    fireEvent.click(clearBtn);
    expect(mockSetSearch).toHaveBeenCalledWith("");
    expect(mockSetFilterType).toHaveBeenCalledWith("");
    expect(mockSetFilterStatus).toHaveBeenCalledWith("");
    expect(mockSetFilterRequester).toHaveBeenCalledWith("");
  });

  it("calls navigate with correct params when Ver is clicked", () => {
    setupTable();
    const verBtns = screen.getAllByRole("button", { name: /Ver/i });
    fireEvent.click(verBtns[0]);
    expect(mockNavigate).toHaveBeenCalledWith("/request/1", { state: { role: "admin" } });
  });

  it("renders pagination and handles page change", () => {
    setupTable({ totalPages: 3, currentPage: 2 });
    const pageBtns = screen.getAllByRole("button", { name: /Ir a la página/i });
    expect(pageBtns).toHaveLength(3);
    fireEvent.click(pageBtns[0]);
    expect(mockGoToPage).toHaveBeenCalledWith(1);
  });

  it("renders status and type badges with correct classes", () => {
    setupTable();
    expect(screen.getAllByText(RequestStatusEnum.PENDIENTE)[0].className).toMatch(/status-badge/);
    expect(screen.getAllByText("TipoA")[0].className).toMatch(/type-badge/);
  });

//   it("search input updates value", () => {
//     setupTable({ search: "busqueda" });
//     const searchInput = screen.getByPlaceholderText(/Escribe para buscar/i);
//     expect(searchInput).toHaveValue("busqueda");
//   });
});