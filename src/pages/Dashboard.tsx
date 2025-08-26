import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FiLogOut, FiX, FiPlus } from "react-icons/fi";
import { fetchRequestsByFilter } from "../service/Request.api";
import styles from "../styles/Dashboard.module.css";
import RequestTable from "../components/RequestTable";

interface IRequest {
  id: string;
  status: string;
  history: Array<{ updateAt: string }>;
  [key: string]: any;
}

export default function Dashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [message, setMessage] = useState<{
    text: string;
    type: "success" | "error";
    requestId?: string;
  } | null>(null);

  const [requests, setRequests] = useState<IRequest[]>([]);
  const [seenRequests, setSeenRequests] = useState<Record<string, string>>(() => {
    const stored = localStorage.getItem("seenRequests");
    return stored ? JSON.parse(stored) : {};
  });

  useEffect(() => {
    if (user.role === "aprobador") {
      const checkUpdates = async () => {
        try {
          const res = await fetchRequestsByFilter({
            userId: user.id,
            role: user.role,
            page: 1,
            limit: 5
          });
          const allRequests: IRequest[] = res.data;
          setRequests(allRequests);

          const pending = allRequests.filter((r: IRequest) => r.status === "Pendiente");

          const newOrUpdated = pending.filter((r: IRequest) => {
            const lastUpdate = r.history && r.history.length > 0
              ? r.history.slice(-1)[0].updateAt
              : null;
            const lastSeenUpdate = seenRequests[r.id];
            return !lastSeenUpdate || (lastUpdate && lastSeenUpdate !== lastUpdate);
          });

          if (newOrUpdated.length > 0) {
            const first = newOrUpdated[0];
            setMessage({
              text: `🔔 Tienes ${newOrUpdated.length} solicitud(es) nuevas o modificadas`,
              type: "success",
              requestId: first.id,
            });

            const updatedMap = { ...seenRequests };
            pending.forEach((r: IRequest) => {
              const lastUpdate = r.history && r.history.length > 0
                ? r.history.slice(-1)[0].updateAt
                : null;
              if (lastUpdate) {
                updatedMap[r.id] = lastUpdate;
              }
            });
            setSeenRequests(updatedMap);
            localStorage.setItem("seenRequests", JSON.stringify(updatedMap));
          }
        } catch (error) {
          console.error("Error al buscar solicitudes:", error);
          setMessage({ text: "Error al cargar las notificaciones.", type: "error" });
        }
      };
      checkUpdates();
    }
  }, [user.role, user.id, seenRequests]);

  useEffect(() => {
    const loadRequests = async () => {
      try {
        const res = await fetchRequestsByFilter({
          userId: user.id,
          role: user.role,
          page: 1,
          limit: 5
        });
        const allRequests: IRequest[] = res.data;
        setRequests(allRequests);
      } catch (error) {
        console.error("Error al cargar las solicitudes:", error);
        setMessage({ text: "Error al cargar las solicitudes.", type: "error" });
      }
    };
    loadRequests();
  }, [user.id, user.role]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const closeMessage = () => {
    setMessage(null);
  };

  useEffect(() => {
    if (location.state?.message) {
      setMessage({
        text: location.state.message,
        type: location.state.type || "success",
      });
      const timer = setTimeout(() => setMessage(null), 4000);
      navigate(location.pathname, { replace: true, state: {} });
      return () => clearTimeout(timer);
    }
  }, [location.state, location.pathname, navigate]);

  return (
    <div className={styles.dashboardContainer}>
      {message && (
        <div className={styles.messageOverlay} onClick={closeMessage}>
          <div className={styles.messageBox} onClick={(e) => e.stopPropagation()}>
            <button className={styles.closeButton} onClick={closeMessage}>
              <FiX />
            </button>
            <p
              className={
                message.type === "success"
                  ? styles.messageSuccess
                  : styles.messageError
              }
            >
              {message.text}
            </p>
            {message.requestId && (
              <button
                className={styles.viewBtn}
                onClick={() => navigate(`/request/${message.requestId}`)}
              >
                Ver solicitud
              </button>
            )}
          </div>
        </div>
      )}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <h1>
            {user.role === "solicitante"
              ? "Mis solicitudes"
              : user.role === "aprobador"
                ? "Solicitudes a aprobar"
                : "Todas las solicitudes"}
          </h1>
          <div className={styles.userInfo}>
            <span className={styles.userName}>
              Bienvenido, {user.username || user.name || "Usuario"}
            </span>
            <span className={styles.userRole}>{user.role}</span>
          </div>
        </div>
        <div className={styles.headerButtons}>
          {user.role === "solicitante" && (
            <button
              className={styles.createBtn}
              onClick={() => navigate("/create-request")}
            >
              <FiPlus size={20} style={{ marginRight: 8 }} />
              Nueva solicitud
            </button>
          )}
          <button className={styles.logoutBtn} onClick={handleLogout}>
            <FiLogOut size={20} style={{ marginRight: 8 }} />
            Salir
          </button>
        </div>
      </div>
      <div className={styles.mainContent}>
        <RequestTable userId={user.id} userRole={user.role} />
      </div>
    </div>
  );
}
