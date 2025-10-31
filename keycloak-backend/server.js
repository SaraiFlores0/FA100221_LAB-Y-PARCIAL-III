// server.js
import express from "express";
import fetch from "node-fetch";
import cors from "cors";

const app = express();
app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:5174"],
  })
);
app.use(express.json());

// 1) endpoint para registrar usuario
app.post("/registrar", async (req, res) => {
  try {
    const {
      username,
      firstName,
      lastName,
      email,
      direccion,
      telefono,
      password,
    } = req.body;

    // Paso A: pedir token admin a Keycloak (realm master, como en Postman)
    const tokenRes = await fetch(
      "http://localhost:8080/realms/master/protocol/openid-connect/token",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          grant_type: "password",
          client_id: "admin-cli",
          client_secret: "xSr5gDMovLqoJDBhQqAI99EoBfxydtjK",
          username: "admin",
          password: "admin123",
        }),
      }
    );

    if (!tokenRes.ok) {
      const tErr = await tokenRes.text();
      return res
        .status(500)
        .json({ error: "No se pudo obtener token admin", detalle: tErr });
    }

    const tokenData = await tokenRes.json();
    const accessToken = tokenData.access_token;

    // Paso B: crear el usuario en el realm ufg
    const createRes = await fetch(
      "http://localhost:8080/admin/realms/ufg/users",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          enabled: true,
          firstName,
          lastName,
          email,
          attributes: {
            direccion,
            telefono,
          },
          credentials: [
            {
              type: "password",
              value: password,
              temporary: false,
            },
          ],
        }),
      }
    );

    if (createRes.status === 201) {
      return res.json({ ok: true, msg: "Usuario creado correctamente 🎉" });
    } else {
      const errText = await createRes.text();
      return res
        .status(createRes.status)
        .json({ ok: false, error: "Error creando usuario", detalle: errText });
    }
  } catch (err) {
    return res.status(500).json({ error: "Excepción", detalle: err.message });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log("Backend escuchando en http://localhost:" + PORT);
});
