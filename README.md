# Carga de Informes de PF

Aplicación fullstack para subir archivos al servidor organizados por año.

## Estructura del proyecto

```
backendPf/
├── backend/          Node.js + Express
│   ├── server.js
│   ├── package.json
│   └── uploads/      Archivos guardados (se crea automáticamente)
│       ├── 2024/
│       ├── 2025/
│       └── 2026/
└── frontend/         React + Vite
    ├── src/
    │   ├── App.jsx
    │   └── App.css
    └── .env
```

---

## Backend

### Tecnologías
- Node.js
- Express
- Multer (manejo de archivos multipart)

### Instalación y arranque

```bash
cd backend
npm install
npm start          # producción
npm run dev        # desarrollo con auto-reload (nodemon)
```

El servidor corre en `http://localhost:3001` por defecto.  
Para cambiar el puerto, define la variable de entorno `PORT`:

```bash
PORT=4000 npm start
```

### Endpoint de carga

**POST** `/api/upload`

| Campo (multipart) | Tipo | Descripción |
|---|---|---|
| `year` | texto | Año destino (4 dígitos). Debe enviarse **antes** que los archivos en el FormData. |
| `files` | archivo(s) | Uno o más archivos. Sin restricción de tipo. |

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "files": [
    {
      "originalName": "informe.pdf",
      "savedAs": "informe.pdf",
      "year": "2026",
      "size": 204800
    }
  ]
}
```

**Respuesta de error (400):**
```json
{ "error": "Descripción del error" }
```

Los archivos se guardan en `backend/uploads/<year>/<nombre-original>`.  
Si se sube un archivo con el mismo nombre en el mismo año, el nuevo sobreescribe al anterior.

### Acceso estático a archivos

Los archivos ya subidos son accesibles públicamente en:

```
http://localhost:3001/pf/<año>/<nombre-del-archivo>
```

**Ejemplo:**
```
http://localhost:3001/pf/2026/informe.pdf
```

---

## Frontend

### Tecnologías
- React 18
- Vite

### Instalación y arranque

```bash
cd frontend
npm install
npm run dev
```

La interfaz queda disponible en `http://localhost:5173`.

### Variable de entorno

Crea o edita el archivo `frontend/.env`:

```env
VITE_URL_SERVER=http://localhost:3001/api/upload
```

> Las variables de Vite deben comenzar con `VITE_` para ser accesibles en el código.  
> Se usan con `import.meta.env.VITE_URL_SERVER` — no requieren ningún import adicional.

### Uso de la interfaz

1. **Seleccionar año** — elige el año de destino en el selector (desde el año actual hasta 10 años atrás).
2. **Seleccionar archivos** — arrastra los archivos al área indicada o haz clic para abrir el explorador.
3. **Subir** — presiona el botón *Subir*. Al terminar se muestra la lista de archivos guardados con su ruta en el servidor.

---

## Flujo completo

```
Usuario selecciona año + archivos
        ↓
Frontend envía POST /api/upload (multipart/form-data)
        ↓
Backend valida el año y crea la carpeta si no existe
        ↓
Archivo guardado en uploads/<año>/<nombre>.ext
        ↓
Respuesta JSON con los datos del archivo guardado
        ↓
Frontend muestra confirmación con la ruta
```
