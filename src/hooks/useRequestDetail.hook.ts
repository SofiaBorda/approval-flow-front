import { useEffect, useState } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { fetchRequestDetail, updateRequestStatus, updateRequest } from "../service/Request.api";
import { RequestStatusEnum, RequestInterface } from "../types/Request.type";

export function useRequestDetail() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const state = (location.state as { role?: string }) ?? {};
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const role = state.role ?? user?.role ?? "aprobador";

  const [request, setRequest] = useState<RequestInterface | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editMode, setEditMode] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [comment, setComment] = useState("");
  const [actionToDo, setActionToDo] = useState<RequestStatusEnum.APROBADO | RequestStatusEnum.RECHAZADO | null>(null);

  const loadRequest = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const data = await fetchRequestDetail(id);
      setRequest(data);
      setEditTitle(data.title);
      setEditDescription(data.description || "");
    } catch (err: any) {
      setError(err.message || "Error al cargar la solicitud");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequest();
  }, [id]);

  const handleAction = async (status: RequestStatusEnum.APROBADO | RequestStatusEnum.RECHAZADO, comment?: string) => {
    if (!request) return;
    try {
      const userId = JSON.parse(localStorage.getItem("user") || "{}").id;
      await updateRequestStatus(request.id, userId, status, comment);
      navigate("/dashboard", {
        state: {
          message:
            status === RequestStatusEnum.APROBADO
              ? "La solicitud fue aprobada con éxito ✅"
              : "La solicitud fue rechazada ❌",
        },
      });
    } catch (err: any) {
      setError(err.message || "Error al actualizar el estado");
    }
  };

  const handleSaveChanges = async () => {
    if (!request) return;
    try {
      const userId = JSON.parse(localStorage.getItem("user") || "{}").id;
      const updated = await updateRequest(
        request.id,
        userId,
        {
          title: editTitle,
          description: editDescription,
        }
      );

      setRequest(updated);
      setEditMode(false);
      navigate("/dashboard", {
        state: { message: "Solicitud actualizada y reenviada 🚀" },
      });
    } catch (err: any) {
      setError(err.message || "Error al guardar los cambios");
    }
  };

  return {
    request,
    loading,
    error,
    role,
    editMode,
    setEditMode,
    editTitle,
    setEditTitle,
    editDescription,
    setEditDescription,
    handleAction,
    handleSaveChanges,
    comment,
    setComment,
    actionToDo,
    setActionToDo,
  };
}
