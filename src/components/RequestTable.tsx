import { useNavigate } from "react-router-dom";
import styles from "../styles/RequestTable.module.css";
import { RequestStatusEnum } from "../types/Request.type";
import { useRequestTable } from "../hooks/useRequestTable.hook";

interface Props {
  userId: string;
  userRole: string;
  rowsPerPage?: number;
}

export default function RequestTable({ userId, userRole, rowsPerPage = 5 }: Props) {
  const navigate = useNavigate();

  const {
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
  } = useRequestTable(userId, userRole, rowsPerPage);

  const clearAllFilters = () => {
    setSearch("");
    setFilterType("");
    setFilterStatus("");
    setFilterRequester("");
  };

  const getStatusClass = (status: RequestStatusEnum) => {
    switch (status) {
      case RequestStatusEnum.PENDIENTE: return `${styles["status-badge"]} ${styles["status-pending"]}`;
      case RequestStatusEnum.APROBADO: return `${styles["status-badge"]} ${styles["status-approved"]}`;
      case RequestStatusEnum.RECHAZADO: return `${styles["status-badge"]} ${styles["status-rejected"]}`;
      default: return styles["status-badge"];
    }
  };

  const getTypeClass = () => `${styles["type-badge"]}`;

  if (!requests || requests.length === 0) {
    return (
      <div className={styles["empty-state"]}>
        <h3>No hay solicitudes</h3>
        <p>No se encontraron solicitudes para mostrar en este momento.</p>
      </div>
    );
  }

  return (
    <>
      <div className={styles.filtersSection}>
        <div className={styles.filtersGrid}>
          {userRole !== "solicitante" && (
            <div className={styles.filterGroup}>
              <label htmlFor="requester" className={styles.filterLabel}>Solicitante</label>
              <select
                id="requester"
                value={filterRequester}
                onChange={(e) => setFilterRequester(e.target.value)}
                className={styles.filterSelect}
              >
                <option value="">Todos</option>
                {[...new Map(requests.map(r => [r.requesterUser.id, r.requesterUser.username]))]
                  .map(([id, username]) => (
                    <option key={id} value={id}>{username}</option>
                  ))}
              </select>
            </div>
          )}
          <div className={styles.filterGroup}>
            <label htmlFor="status" className={styles.filterLabel}>Estado</label>
            <select
              id="status"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as RequestStatusEnum | "")}
              className={styles.filterSelect}
            >
              <option value="">Todos los estados</option>
              <option value={RequestStatusEnum.PENDIENTE}>Pendiente</option>
              <option value={RequestStatusEnum.APROBADO}>Aprobado</option>
              <option value={RequestStatusEnum.RECHAZADO}>Rechazado</option>
            </select>
          </div>
          <div className={styles.filterGroup}>
            <label htmlFor="type" className={styles.filterLabel}>Tipo</label>
            <select
              id="type"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className={styles.filterSelect}
            >
              <option value="">Todos los tipos</option>
              {[...new Set(requests.map(r => r.type))].map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>
        <div className={styles.filtersBottom}>
          <div className={styles.filterGroup}>
            <label htmlFor="search" className={styles.filterLabel}>Buscar en título/descripción</label>
            <input
              id="search"
              type="text"
              placeholder="Escribe para buscar..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={styles.searchInput}
            />
          </div>
          <button onClick={clearAllFilters} className={styles.clearButton} type="button">
            Limpiar
          </button>
        </div>
      </div>
      <div className={styles["table-container"]}>
        <table className={styles["records-table"]}>
          <thead>
            <tr>
              <th>Fecha Creación</th>
              <th>Título</th>
              <th>Descripción</th>
              <th>Tipo</th>
              {userRole !== "solicitante" && <th>Solicitante</th>}
              {userRole !== "aprobador" && <th>Aprobador</th>}
              <th>Estado</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((r) => (
              <tr key={r.id}>
                <td title={new Date(r.createdAt).toLocaleString()}>
                  {new Date(r.createdAt).toLocaleString()}
                </td>
                <td title={r.title}>{r.title}</td>
                <td title={r.description}>{r.description}</td>
                <td><span className={getTypeClass()}>{r.type}</span></td>
                {userRole !== "solicitante" && (
                  <td title={r.requesterUser?.username || "Desconocido"}>
                    {r.requesterUser?.username || "Desconocido"}
                  </td>
                )}
                {userRole !== "aprobador" && (
                  <td title={r.approverUser?.username || "Desconocido"}>
                    {r.approverUser?.username || "Desconocido"}
                  </td>
                )}
                <td><span className={getStatusClass(r.status)}>{r.status}</span></td>
                <td>
                  <button
                    className={styles["action-btn"]}
                    onClick={() => navigate(`/request/${r.id}`, { state: { role: userRole } })}
                    aria-label={`Ver detalles de ${r.title}`}
                  >
                    Ver →
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className={styles.pagination}>
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i + 1}
              className={currentPage === i + 1 ? styles.active : ""}
              onClick={() => goToPage(i + 1)}
              aria-label={`Ir a la página ${i + 1}`}
              aria-current={currentPage === i + 1 ? "page" : undefined}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
