import { useEffect, useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { FiArrowLeft, FiUser, FiType, FiFileText, FiCheck } from "react-icons/fi";
import styles from "../styles/CreateRequest.module.css";
import { createRequest, updateRequest } from "../service/Request.api";
import { fetchApprovers } from "../service/User.api";
import { RequestInterface } from "../types/Request.type";

export default function CreateRequest() {
  const navigate = useNavigate();
  const location = useLocation();
  const editingRequest: RequestInterface | null = location.state?.request || null;
  const isEditing = !!editingRequest;

  const [title, setTitle] = useState(editingRequest?.title || "");
  const [description, setDescription] = useState(editingRequest?.description || "");
  const [type, setType] = useState(editingRequest?.type || "");
  const [approverId, setApproverId] = useState(editingRequest?.approverUser?.id || "");
  const [approvers, setApprovers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    const loadApprovers = async () => {
      try {
        const data = await fetchApprovers();
        setApprovers(data);
      } catch (err) {
        setError("Error al cargar los aprobadores");
      }
    };
    loadApprovers();
  }, []);

useEffect(() => {
  if (editingRequest) {
    setTitle(editingRequest.title || "");
    setDescription(editingRequest.description || "");
    setType(editingRequest.type || "");
    setApproverId(editingRequest.approverUser?.id || "");
  }
}, [editingRequest]);

  const validateForm = () => {
    if (!title.trim()) {
      setError("El título es obligatorio");
      return false;
    }
    if (!type) {
      setError("Debe seleccionar un tipo");
      return false;
    }
    if (!approverId) {
      setError("Debe seleccionar un aprobador");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!validateForm()) return;
    setLoading(true);

    try {
      if (isEditing && editingRequest) {
        await updateRequest(
          editingRequest.id,  
          user.id,            
          {
            title: title.trim(),
            description: description.trim(),
            type,
            approverUser: { id: approverId },
          }                   
        );
        navigate("/dashboard", { 
          state: { message: "Solicitud actualizada exitosamente", type: "success" } 
        });
      } else {
        await createRequest({
          title: title.trim(),
          description: description.trim(),
          type,
          requesterUser: { id: user.id },
          approverUser: { id: approverId },
        });

        navigate("/dashboard", { 
          state: { message: "Solicitud creada exitosamente", type: "success" } 
        });
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Error al guardar la solicitud. Intenta nuevamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <Link to="/dashboard" className={styles.backBtn}>
        <FiArrowLeft size={18} />
        Volver al Dashboard
      </Link>

      <h2>{isEditing ? "Modificar Solicitud" : "Nueva Solicitud"}</h2>

      <form onSubmit={handleSubmit} className={styles.form}>
        {error && <div className={styles.errorMessage}>{error}</div>}

        <div className={styles.fieldGroup}>
          <label htmlFor="title">Título</label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ingresa el título de la solicitud"
            required
            disabled={loading}
          />
          <FiFileText className={styles.fieldIcon} />
        </div>

        <div className={styles.fieldGroup}>
          <label htmlFor="description">Descripción</label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe los detalles de tu solicitud (opcional)"
            disabled={loading}
          />
        </div>

        <div className={styles.fieldGroup}>
          <label htmlFor="type">Tipo</label>
          <select
            id="type"
            value={type}
            onChange={(e) => setType(e.target.value)}
            required
            disabled={loading}
          >
            <option value="">Selecciona un tipo</option>
            <option value="Despliegue">Despliegue</option>
            <option value="Acceso">Acceso</option>
            <option value="Cambio Técnico">Cambio Técnico</option>
            <option value="Mantenimiento">Mantenimiento</option>
          </select>
          <FiType className={styles.fieldIcon} />
        </div>

        <div className={styles.fieldGroup}>
          <label htmlFor="approver">Aprobador</label>
          <select
            id="approver"
            value={approverId}
            onChange={(e) => setApproverId(e.target.value)}
            required
            disabled={loading}
          >
            <option value="">Selecciona un aprobador</option>
            {approvers.map((approver) => (
              <option key={approver.id} value={approver.id}>
                {approver.username}
              </option>
            ))}
          </select>
          <FiUser className={styles.fieldIcon} />
        </div>

        <button type="submit" className={styles.submitBtn} disabled={loading}>
          {loading ? (
            <div className={styles.loading}>
              <div className={styles.spinner}></div>
              Guardando...
            </div>
          ) : (
            <>
              <FiCheck size={18} style={{ marginRight: 8 }} />
              {isEditing ? "Actualizar Solicitud" : "Crear Solicitud"}
            </>
          )}
        </button>
      </form>
    </div>
  );
}
