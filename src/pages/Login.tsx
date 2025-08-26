import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../service/User.api";
import styles from "../styles/Login.module.css";


export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const user = await login(username, password);
      console.log(user);
      localStorage.setItem("user", JSON.stringify(user));
      navigate("/dashboard");
    } catch (err: any) {
      setError("Credenciales inválidas");
    }
  };

  return (
    <div className={styles.loginContainer}>
      <form onSubmit={handleSubmit} className={styles.loginForm}>
        <h1 className={styles.loginTitle}>Inicio de Sesión</h1>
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
        {error && <p className={styles.loginError}>{error}</p>}
        <button type="submit" className={styles.loginButton}>
          Ingresar
        </button>
        <div className={styles.loginLinksContainer}>
          <Link to="/register" className={styles.loginLink}>
            Crear cuenta
          </Link>
        </div>
      </form>
    </div>
  );
}
