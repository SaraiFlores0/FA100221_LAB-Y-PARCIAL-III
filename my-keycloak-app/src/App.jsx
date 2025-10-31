import React, { useState } from "react";
import Swal from "sweetalert2";
import "./index.css";

function App() {
  const [view, setView] = useState("login"); // "login" | "register" | "profile"
  const [currentUser, setCurrentUser] = useState(null); // datos mostrados en perfil

  function handleGoLogin() {
    setView("login");
  }

  function handleGoRegister() {
    setView("register");
  }

  function handleLoginSuccess(userInfo) {
    setCurrentUser(userInfo);
    setView("profile");
  }

  function handleLogout() {
    setCurrentUser(null);
    setView("login");
  }

  return (
    <div className="auth-card">
      {/* avatar arriba */}
      <div className="avatar-circle">👤</div>

      {view === "login" && (
        <>
          <h2 className="auth-title">Iniciar sesión</h2>
          <LoginForm onLoginSuccess={handleLoginSuccess} />
        </>
      )}

      {view === "register" && (
        <>
          <h2 className="auth-title">Registro</h2>
          <RegisterForm />
        </>
      )}

      {view === "profile" && (
        <>
          <h2 className="auth-title">Mi perfil</h2>
          <ProfileCard user={currentUser} onLogout={handleLogout} />
          
        </>
        
      )}

      {/* Botones para alternar entre vistas (no se muestran en profile porque ya es "después de login") */}
      {view !== "profile" && (
        <div className="switch-row">
          <button
            className={`switch-btn ${view === "login" ? "active" : ""}`}
            onClick={handleGoLogin}
          >
            Iniciar sesión
          </button>
          <button
            className={`switch-btn ${view === "register" ? "active" : ""}`}
            onClick={handleGoRegister}
          >
            Registrarse
          </button>
        </div>
      )}
    </div>
  );
}

/* ===========================
   LOGIN FORM
   =========================== */
function LoginForm({ onLoginSuccess }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [status, setStatus] = useState("");

  async function handleLogin(e) {
    e.preventDefault();
    setStatus("Iniciando sesión...");

    try {
      // pedir token directo al realm ufg (password grant)
      const res = await fetch(
        "http://localhost:8080/realms/ufg/protocol/openid-connect/token",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({
            grant_type: "password",
            client_id: "app-react", // tu client público en el realm ufg
            username,
            password,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        Swal.fire({
          icon: "error",
          title: "Credenciales inválidas",
          text:
            data.error_description ||
            data.error ||
            "Usuario o contraseña incorrectos.",
          confirmButtonColor: "#d33",
          confirmButtonText: "Cerrar",
        });
        setStatus("");
        return;
      }

      // token correcto
      Swal.fire({
        icon: "success",
        title: "Sesión iniciada",
        text: `Hola ${username}!`,
        confirmButtonColor: "#3085d6",
        timer: 2000,
        timerProgressBar: true,
      });

      setStatus("");

      // ahora normalmente llamarías /userinfo
      // aquí simulo info básica
        const fakeUserInfo = {
      username,
      firstName: "Sarai",
      lastName: "Flores",
      email: `${username}@gmail.com`,
      direccion: "Calle 123",
      telefono: "7777-7777",
      };


      onLoginSuccess(fakeUserInfo);
    } catch (err) {
      Swal.fire({
        icon: "warning",
        title: "Error de conexión",
        text: err.message,
        confirmButtonColor: "#f39c12",
      });

      setStatus("");
    }
  }

  return (
    <form onSubmit={handleLogin}>
      {/* usuario */}
      <div className="form-group">
        <label className="form-label">Usuario</label>
        <div className="input-wrapper">
          <span className="input-icon">👤</span>
          <input
            className="input-field"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Usuario
            "
            required
          />
        </div>
      </div>

      {/* password */}
      <div className="form-group">
        <label className="form-label">Contraseña</label>
        <div className="input-wrapper">
          <span className="input-icon">🔒</span>
          <input
            className="input-field"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />
        </div>
      </div>

      <div className="login-row">
        <label className="remember-me">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
          />
          <span>Recordarme</span>
        </label>
        <a className="link-small">¿Olvidaste tu contraseña?</a>
      </div>

      <button type="submit" className="primary-btn">
        LOGIN
      </button>

      <div className="status-msg">{status}</div>
    </form>
  );
}

/* ===========================
   REGISTER FORM
   =========================== */
function RegisterForm() {
  const [formData, setFormData] = useState({
    username: "",
    firstName: "",
    lastName: "",
    email: "",
    direccion: "",
    telefono: "",
    password: "",
  });

  const [status, setStatus] = useState("");

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  }

  async function handleRegister(e) {
    e.preventDefault();
    setStatus("Registrando usuario...");

    try {
      // le pegamos al backend proxy que ya montaste en Node (puerto 3000)
      const resp = await fetch("http://localhost:3000/registrar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await resp.json();

      if (!resp.ok) {
        Swal.fire({
          icon: "error",
          title: "No se pudo crear el usuario",
          text:
            data.detalle ||
            data.error ||
            "Ocurrió un error inesperado al registrar.",
          confirmButtonColor: "#d33",
        });
        setStatus("");
        return;
      }

      Swal.fire({
        icon: "success",
        title: "Usuario creado 🎉",
        text: `Se registró "${formData.username}" correctamente.`,
        confirmButtonColor: "#3085d6",
        timer: 2500,
        timerProgressBar: true,
      });

      setStatus("");

      // limpiar formulario
      setFormData({
        username: "",
        firstName: "",
        lastName: "",
        email: "",
        direccion: "",
        telefono: "",
        password: "",
      });
    } catch (err) {
      Swal.fire({
        icon: "warning",
        title: "Error de conexión",
        text: err.message,
        confirmButtonColor: "#f39c12",
      });
      setStatus("");
    }
  }

  return (
    <form onSubmit={handleRegister}>
      {/* usuario */}
      <div className="form-group">
        <label className="form-label">Usuario</label>
        <div className="input-wrapper">
          <span className="input-icon">👤</span>
          <input
            className="input-field"
            name="username"
            placeholder="Usuario"
            value={formData.username}
            onChange={handleChange}
            required
          />
        </div>
      </div>

      {/* nombre */}
      <div className="form-group">
        <label className="form-label">Nombre</label>
        <div className="input-wrapper">
          <span className="input-icon">👤</span>
          <input
            className="input-field"
            name="firstName"
            placeholder="Nombre"
            value={formData.firstName}
            onChange={handleChange}
            required
          />
        </div>
      </div>

      {/* apellido */}
      <div className="form-group">
        <label className="form-label">Apellido</label>
        <div className="input-wrapper">
          <span className="input-icon">👤</span>
          <input
            className="input-field"
            name="lastName"
            placeholder="Apellido"
            value={formData.lastName}
            onChange={handleChange}
            required
          />
        </div>
      </div>

      {/* correo */}
      <div className="form-group">
        <label className="form-label">Correo</label>
        <div className="input-wrapper">
          <span className="input-icon">✉️</span>
          <input
            className="input-field"
            name="email"
            type="email"
            placeholder="correo@ejemplo.com"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>
      </div>

      {/* dirección */}
      <div className="form-group">
        <label className="form-label">Dirección</label>
        <div className="input-wrapper">
          <span className="input-icon">🏠</span>
          <input
            className="input-field"
            name="direccion"
            placeholder="Calle 123"
            value={formData.direccion}
            onChange={handleChange}
          />
        </div>
      </div>

      {/* teléfono */}
      <div className="form-group">
        <label className="form-label">Teléfono</label>
        <div className="input-wrapper">
          <span className="input-icon">📞</span>
          <input
            className="input-field"
            name="telefono"
            placeholder="7777-1234"
            value={formData.telefono}
            onChange={handleChange}
          />
        </div>
      </div>

      {/* contraseña */}
      <div className="form-group">
        <label className="form-label">Contraseña</label>
        <div className="input-wrapper">
          <span className="input-icon">🔒</span>
          <input
            className="input-field"
            name="password"
            type="password"
            placeholder="Contraseña segura"
            value={formData.password}
            onChange={handleChange}
            required
          />
        </div>
      </div>

      <button type="submit" className="primary-btn">
        Crear cuenta
      </button>

      <div className="status-msg">{status}</div>
    </form>
  );
}

/* ===========================
   PROFILE CARD (después de login)
   =========================== */
function ProfileCard({ user, onLogout }) {
  if (!user) {
    return (
        <div className="status-msg">
          (No hay info de usuario cargada todavía)
        </div>
        
    );
    
  }

  return (
    <div className="profile-wrapper">
      <div className="profile-row">
        <div className="profile-label">Usuario</div>
        <div>{user.username}</div>
      </div>

      <div className="profile-row">
        <div className="profile-label">Nombre</div>
        <div>{user.firstName} {user.lastName}</div>
      </div>

      <div className="profile-row">
        <div className="profile-label">Correo</div>
        <div>{user.email}</div>
      </div>

      <div className="profile-row">
        <div className="profile-label">Dirección</div>
        <div>{user.direccion}</div>
      </div>

      <div className="profile-row">
        <div className="profile-label">Teléfono</div>
        <div>{user.telefono}</div>
      </div>
      <button type="button" className="logout-btn" onClick={onLogout}>
  🔙 Cerrar sesión
</button>

    </div>

  


    
  );

  
}

export default App;
