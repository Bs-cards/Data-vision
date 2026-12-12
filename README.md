# DataVision Air

Plataforma web para **convertir datos de calidad del aire en decisiones**: importa mediciones (CSV/Excel), revisa su calidad, analiza patrones, predice las próximas horas e interpreta los resultados con IA.

## Arquitectura

```
┌────────────────────────────┐
│ FRONTEND                   │  React + TypeScript (Vite)
│ Interfaz, formularios,     │  Firebase Auth (login) · Recharts (gráficas)
│ tablas y gráficas          │
└─────────────┬──────────────┘
              │  HTTP + JSON (REST, /api) + ID token de Firebase
┌─────────────▼──────────────┐
│ BACKEND                    │  Python + FastAPI
│ Rutas, servicios y         │  Valida el token y aísla los datos por usuario
│ procesamiento              │
└──────┬──────────────┬──────┘
       │              │
┌──────▼───────┐ ┌────▼─────────────────────┐
│ ANÁLISIS     │ │ DATOS Y SERVICIOS        │
│ Pandas,      │ │ EXTERNOS                 │
│ NumPy,       │ │ Firebase (Auth+Firestore)│
│ Scikit-learn │ │ API de IA (opcional)     │
└──────────────┘ └──────────────────────────┘
```

El frontend inicia sesión con Firebase Auth y envía su ID token al backend en cada petición. El backend lo valida con Firebase Admin, lee y escribe en Firestore **solo dentro de los datos de ese usuario**, pasa los datos a los módulos de análisis y, si hay clave configurada, envía un resumen estadístico a la API de IA.

### Cómo se guardan los datos en Firestore

```
users/{uid}/datasets/{datasetId}            name, rows, created_at
users/{uid}/datasets/{datasetId}/chunks/{n} index, data (500 filas en JSON)
```

Las mediciones se guardan en lotes de 500 filas (texto JSON) para respetar el límite de 1 MiB por documento y evitar miles de escrituras: 1 344 filas = 3 documentos. `firestore.rules` bloquea el acceso directo desde el navegador; solo el backend (Admin SDK) accede.

## Estructura del repositorio

```
datavision-air/
├── frontend/                 React + TypeScript
│   └── src/
│       ├── components/       Gráficas, tarjetas, tablas, carga de archivos, ruta protegida
│       ├── pages/            Login, Dashboard, Importar, Procesar, Analizar, IA, Informes
│       ├── layouts/          Barra lateral y estructura general
│       ├── services/         API (axios), Firebase y autenticación
│       ├── hooks/            useAsync, sesión (AuthContext) y dataset activo
│       ├── types/            Interfaces TypeScript
│       └── assets/           Logo e imágenes
├── backend/                  Python + FastAPI
│   ├── app/
│   │   ├── routes/           Endpoints: datasets, analysis, ai
│   │   ├── services/         Limpieza, estadísticas, predicción, IA, acceso a Firestore
│   │   ├── schemas/          Modelos Pydantic (entrada/salida)
│   │   ├── models/           Documentos de Firestore
│   │   ├── utils/            Lectura de CSV/Excel y serialización en lotes
│   │   ├── data/             CSV de muestra (Barranquilla, 4 estaciones)
│   │   ├── firebase.py       Inicialización de Firebase Admin / Firestore
│   │   └── auth.py           Validación del token de Firebase
│   └── tests/                Pruebas con pytest (incluye un Firestore falso en memoria)
├── .github/workflows/        CI (GitHub Actions)
├── firestore.rules           Reglas de seguridad de Firestore
├── firebase.json
├── docker-compose.yml        Backend + frontend
└── README.md
```

## Requisitos

- Python 3.11 o superior
- Node.js 20 o superior
- Una cuenta de Google y un proyecto de Firebase (el plan gratuito Spark alcanza)

## 1. Configurar Firebase (una sola vez)

1. Entra a https://console.firebase.google.com y crea un proyecto.
2. **Authentication** → «Comenzar» → pestaña «Método de acceso» → activa **Correo electrónico/contraseña** y **Google** (en Google elige un correo de asistencia del proyecto y guarda).
   `localhost` ya viene como dominio autorizado; si publicas la app, agrega tu dominio en Authentication → Configuración → Dominios autorizados.
3. **Firestore Database** → «Crear base de datos» → modo producción → elige una región.
   Luego pestaña «Reglas», pega el contenido de `firestore.rules` y publica.
4. **Configuración del proyecto** (engrane) → pestaña **Cuentas de servicio** → «Generar nueva clave privada».
   Guarda el JSON como `backend/firebase-service-account.json`. **No lo subas a GitHub** (ya está en `.gitignore`).
5. En **Configuración del proyecto** → «Tus apps» → agrega una app **Web** (`</>`). Copia `apiKey`, `authDomain`, `projectId` y `appId` para el frontend.

## 2. Ejecutar en local

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate          # En Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env               # confirma FIREBASE_CREDENTIALS_PATH
uvicorn app.main:app --reload
```

git init
git add README.md
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/Bs-cards/Data-vision.git
git push -u origin main

Documentación interactiva: http://localhost:8000/docs (las rutas piden el token de Firebase; usa la app web).

### Frontend

```bash
cd frontend
cp .env.example .env               # pega los 4 valores VITE_FIREBASE_* de tu app web
npm install
npm run dev
```

Abre http://localhost:5173, crea tu cuenta y entra (Vite redirige `/api` al backend en el puerto 8000).

### Con Docker

Crea un `.env` en la raíz con los `VITE_FIREBASE_*`, deja la clave en `backend/firebase-service-account.json` y ejecuta:

```bash
docker compose up --build
```

## Primeros pasos en la app

1. Inicia sesión (o crea tu cuenta) y ve a **Importar datos** y pulsa **Cargar datos de muestra** (o sube tu CSV).
2. En **Procesar datos** revisa faltantes y atípicos; la limpieza automática se puede desactivar.
3. En **Analizar** explora la evolución, el ritmo por hora y las correlaciones; pulsa **Predecir** para las próximas 72 h.
4. En **Inteligencia artificial** pregunta sobre tus datos.
5. En **Informes** exporta el resumen en CSV o imprímelo como PDF.

### Formato del archivo

Columnas reconocidas (mayúsculas, tildes y unidades entre paréntesis se ignoran):
`estacion`, `fecha` (o `timestamp`), `pm25`, `pm10`, `o3`, `no2`, `temperatura`, `humedad`.
Solo `fecha` y al menos una variable son obligatorias.

## API

Todas las rutas, salvo `/api/health`, requieren el encabezado `Authorization: Bearer <ID token de Firebase>`.

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/health` | Estado del servicio |
| GET | `/api/datasets` | Lista de conjuntos importados |
| POST | `/api/datasets/upload` | Sube CSV/Excel y devuelve el informe de calidad |
| POST | `/api/datasets/sample` | Carga los datos de muestra |
| GET | `/api/datasets/{id}/quality` | Faltantes, duplicados y atípicos |
| GET | `/api/datasets/{id}/preview` | Primeras filas |
| DELETE | `/api/datasets/{id}` | Elimina el conjunto |
| GET | `/api/analysis/{id}/summary` | Estadísticas y estado del aire |
| GET | `/api/analysis/{id}/timeseries` | Serie temporal (`variable`, `station`, `freq=h\|D`) |
| GET | `/api/analysis/{id}/by-station` | Promedio y máximo por estación |
| GET | `/api/analysis/{id}/hourly` | Perfil promedio por hora del día |
| GET | `/api/analysis/{id}/correlations` | Correlaciones entre variables |
| GET | `/api/analysis/{id}/forecast` | Predicción (`hours` de 6 a 168) |
| POST | `/api/ai/interpret` | Interpretación con IA (o por reglas si no hay clave) |

Los endpoints de análisis aceptan `clean=true|false` para aplicar o no la limpieza.

## Análisis y predicción

- **Limpieza** (`services/cleaning.py`): duplicados, negativos, humedad fuera de 0–100, atípicos con 3×IQR e interpolación temporal de huecos de hasta 6 h.
- **Estado del aire** (`services/statistics.py`): categorías por PM2.5 (Bueno ≤ 12, Moderado ≤ 35.4, Dañino para sensibles ≤ 55.4, Dañino ≤ 150.4, Muy dañino > 150.4 µg/m³).
- **Predicción** (`services/forecasting.py`): `GradientBoostingRegressor` con ciclo diario, día de la semana y rezagos de 1 h y 24 h, predicción recursiva y banda de incertidumbre basada en el error de validación.

## Pruebas

```bash
cd backend && pytest
```

## Git y GitHub

```bash
git init
git add .
git commit -m "feat: proyecto inicial DataVision Air"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/datavision-air.git
git push -u origin main
```

El workflow de `.github/workflows/ci.yml` ejecuta las pruebas del backend y compila el frontend en cada push y pull request. **Nunca subas tu archivo `.env` ni la clave `firebase-service-account.json`** (ya están en `.gitignore`).

## Configuración

| Variable | Dónde | Descripción |
|---|---|---|
| `FIREBASE_CREDENTIALS_PATH` | backend/.env | Ruta a la clave de cuenta de servicio |
| `FIREBASE_PROJECT_ID` | backend/.env | Opcional, si la clave no incluye el proyecto |
| `REQUIRE_AUTH` | backend/.env | `true` exige login (recomendado); `false` solo para pruebas locales |
| `CORS_ORIGINS` | backend/.env | Orígenes permitidos, separados por coma |
| `MAX_UPLOAD_MB` | backend/.env | Tamaño máximo de archivo |
| `ANTHROPIC_API_KEY` | backend/.env | Clave de la API de IA (opcional) |
| `AI_MODEL` | backend/.env | Modelo de IA a usar |
| `VITE_FIREBASE_*` | frontend/.env | Configuración de la app web de Firebase |
| `VITE_API_URL` | frontend/.env | URL de la API en producción |

## Próximos pasos sugeridos

- Informe en PDF generado en el servidor.
