import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { register } from "../service/User.api";
import styles from "../styles/Login.module.css"; 

export default function Register() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("solicitante");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await register(username, password, role);
      setSuccess("Cuenta creada con éxito");
      setTimeout(() => navigate("/"), 1500); 
    } catch (err: any) {
      setError("Error al crear la cuenta");
    }
  };

  return (
    <div className={styles.loginContainer}>
      <form onSubmit={handleSubmit} className={styles.loginForm}>
        <h1 className={styles.loginTitle}>Crear cuenta</h1>
        <input
          type="text"
          placeholder="Usuario"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className={styles.loginInput}
        />
        <input
          type="password"
          placeholder="Contraseña"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={styles.loginInput}
        />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className={styles.loginInput}
        >
          <option value="solicitante">Solicitante</option>
          <option value="aprobador">Aprobador</option>
        </select>
        {error && <p className={styles.loginError}>{error}</p>}
        {success && <p style={{ color: "green" }}>{success}</p>}
        <button type="submit" className={styles.loginButton}>
          Registrarse
        </button>
        <div className={styles.loginLinksContainer}>
          <a href="/" className={styles.loginLink}>
            Ya tengo cuenta
          </a>
        </div>
      </form>
    </div>
  );
}
