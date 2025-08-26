import { useRequestDetail } from "../hooks/useRequestDetail.hook";
import styles from "../styles/RequestDetail.module.css";
import { RequestStatusEnum } from "../types/Request.type";
import { useNavigate } from "react-router-dom";


export default function RequestDetail() {
  const navigate = useNavigate();
  const {
    request,
    loading,
    error,
    role,
    editMode,
    editTitle,
    setEditTitle,
    editDescription,
    setEditDescription,
    handleAction,
    comment,
    setComment,
    actionToDo,
    setActionToDo,
  } = useRequestDetail();

  if (loading) return <p>Cargando...</p>;
  if (error) return <p>Error: {error}</p>;
  if (!request) return <p>No se encontró la solicitud.</p>;

  return (
    <div className={styles.container}>
      <h2>
        {editMode ? (
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            className={styles.inputEdit}
          />
        ) : (
          request.title
        )}
      </h2>
      <p>
        <strong>Descripción:</strong>{" "}
        {editMode ? (
          <textarea
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            className={styles.textareaEdit}
          />
        ) : (
          request.description
        )}
      </p>
      <p><strong>Solicitante:</strong> {request.requesterUser?.username || "Sin asignar"}</p>
      <p><strong>Aprobador:</strong> {request.approverUser?.username || "Sin asignar"}</p>
      <p><strong>Tipo:</strong> {request.type}</p>
      <p><strong>Estado:</strong> {request.status}</p>
      <p><strong>Fecha creación:</strong> {new Date(request.createdAt).toLocaleString()}</p>
      {request.history.length > 0 && (
        <p>
          <strong>Comentario:</strong>{" "}
          {request.history[request.history.length - 1].comment || ""}
        </p>
      )}
      {role === "aprobador" && request.status === "Pendiente" && (
        <div className={styles.actions}>
          <div className={styles.actionButtons}>
            <button
              className={`${styles["action-btn"]} ${styles.approve} ${actionToDo === RequestStatusEnum.APROBADO ? styles.selected : ""
                }`}
              onClick={() => setActionToDo(RequestStatusEnum.APROBADO)}
            >
              ✓ Aprobar
            </button>
            <button
              className={`${styles["action-btn"]} ${styles.reject} ${actionToDo === RequestStatusEnum.RECHAZADO ? styles.selected : ""
                }`}
              onClick={() => setActionToDo(RequestStatusEnum.RECHAZADO)}
            >
              ✗ Rechazar
            </button>
          </div>
          <textarea
            placeholder="Agrega un comentario (opcional)..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className={styles.commentTextarea}
            maxLength={500}
          />
          <button
            className={`${styles["action-btn"]} ${actionToDo === RequestStatusEnum.APROBADO ? styles.approve :
                actionToDo === RequestStatusEnum.RECHAZADO ? styles.reject : ""
              }`}
            disabled={!actionToDo}
            onClick={() => {
              if (!actionToDo) return;
              handleAction(actionToDo, comment);
              setComment("");
              setActionToDo(null);
            }}
          >
            {actionToDo ?
              `Confirmar` :
              "Selecciona una acción"
            }
          </button>
        </div>
      )}
      {role === "solicitante" && request.status === "Rechazado" && (
        <div className={styles.actions}>
          <button
            className={styles["action-btn"]}
            onClick={() =>
              navigate("/create-request", { state: { request } })
            }
          >
            Modificar solicitud ✏️
          </button>
        </div>
      )}
      <h3>Historial</h3>
      <ul className={styles.historyList}>
        {request.history.map((h, index) => (
          <li key={index}>
            <strong>{h.action}</strong> por {h.user?.username}{" "}
            {h.comment ? `- Comentario: ${h.comment}` : ""} (
            {new Date(h.updateAt).toLocaleString()})
          </li>
        ))}
      </ul>
      <button className={styles.backBtn} onClick={() => history.back()}>
        ← Volver
      </button>
    </div>
  );
}
