# AnswerSheetPDFSplitter Project Plan

## 1) What this project does

This project automates answer-sheet handling with an AI-assisted workflow:

1. Upload either:
   1. A single PDF containing answer sheets, or
   2. A ZIP file containing multiple PDFs.
2. Use an LLM (Claude via Anthropic SDK) to extract student names.
3. Let the user review and correct names/page ranges.
4. Generate one final ZIP with student-wise PDFs.

The system has two parts:

- `frontend/` (React + Vite + Tailwind): user interface
- `backend/` (Express): upload/process/store/download APIs

---

## 2) High-level architecture

### Frontend responsibilities

- File selection and upload
- Processing state/progress UI
- Review/edit student list
- Trigger final ZIP download

### Backend responsibilities

- Persist uploaded files in `backend/uploads/`
- Process file based on mode (`pdf` or `zip`)
- Call LLM for name extraction
- Keep temporary review state in memory
- Produce ZIP stream for download

---

## 3) End-to-end data flow

1. User uploads file on `UploadPage`.
2. Frontend posts file to `POST /api/upload`.
3. Backend stores uploaded file and returns stored filename.
4. Frontend navigates to processing page and calls `POST /api/process` with filename.
5. Backend processing:
   1. If upload is ZIP:
      1. Extract each PDF to `uploads/`.
      2. Call LLM once per extracted PDF to read student name.
      3. Return student array in `mode: "zip"`.
   2. If upload is single PDF:
      1. Read PDF metadata/page count.
      2. Call LLM to extract name info.
      3. Return student array in `mode: "pdf"`.
6. Frontend creates `sessionId` and saves students via `PUT /api/students`.
7. On review page, user can edit names/ranges and save updates to `/api/students`.
8. User clicks download:
   1. Frontend posts to `POST /api/download`.
   2. Backend returns ZIP file stream.

---

## 4) Where the LLM is called and where prompts are defined

Main integration file:

- `backend/services/anthropicService.js`

### API key usage

- Reads `ANTHROPIC_API_KEY` from `backend/.env`.
- Client created in `getClient()`.

### LLM call points

1. `extractName(textSnippet)`
   - Model: `claude-haiku-4-5-20251001`
   - Input: text snippet (for text-based extraction path)
   - Prompt location: `system` message + user content in this function.

2. `extractNamesFromPdf(pdfBuffer)`
   - Model: `claude-sonnet-4-6`
   - Input: PDF document as base64 (`type: "document"` message content)
   - Prompt location: multiline text block under `type: "text"` in this function.
   - Returns strict JSON like `{"name":"Full Name"}`.

### Who calls LLM service

- `backend/services/pdfService.js` calls `anthropicService.extractNamesFromPdf(...)`.
- `backend/routes/process.js` also calls `extractNamesFromPdf(...)` in ZIP flow.

---

## 5) Backend file-by-file explanation

### Core bootstrap

- `backend/server.js`
  - Starts Express app.
  - Configures CORS and body limits.
  - Ensures `uploads/` and `output/` folders exist.
  - Mounts routes:
    - `/api/upload`
    - `/api/process`
    - `/api/students`
    - `/api/download`
  - Exposes static files at `/uploads`.

### Route layer

- `backend/routes/upload.js`
  - Uses `multer` disk storage.
  - Accepts only PDF/ZIP.
  - Saves file to `uploads/` with timestamped name.

- `backend/routes/process.js`
  - Receives uploaded filename.
  - ZIP mode:
    - Extracts PDFs from zip (`adm-zip`).
    - Writes extracted PDFs into `uploads/`.
    - Calls LLM for each file to extract name.
    - Returns normalized student list + `mode: "zip"`.
  - PDF mode:
    - Delegates to `pdfService.processPdf(...)`.
    - Returns student list + `mode: "pdf"`.

- `backend/routes/students.js`
  - In-memory session store (`studentsStore` object).
  - `GET /api/students?sessionId=...` returns saved list.
  - `PUT /api/students` updates list.

- `backend/routes/download.js`
  - Creates downloadable ZIP response.
  - ZIP mode:
    - Re-zips already separated student PDFs from `uploads/`.
  - PDF mode:
    - Calls `zipService.generateZip(...)` to split and zip by page ranges.

### Service layer

- `backend/services/anthropicService.js`
  - Anthropic SDK client creation.
  - Retry helper for `429` rate-limit errors.
  - Prompt + parsing logic for name extraction from text/PDF.

- `backend/services/pdfService.js`
  - Reads uploaded PDF bytes.
  - Uses `pdf-parse` for page count.
  - Uses LLM extraction service.
  - Maps output to frontend student format (`id`, `name`, `startPage`, `endPage`).

- `backend/services/zipService.js`
  - Loads source PDF via `pdf-lib`.
  - Creates per-student PDFs from `startPage/endPage`.
  - Streams final ZIP with `archiver`.

### Runtime folders

- `backend/uploads/`
  - Stores uploaded originals and extracted PDFs from ZIP.

- `backend/output/`
  - Reserved output directory; current implementation mostly streams directly.

### Config files

- `backend/package.json`
  - Dependencies, scripts (`start`, `dev`).

- `backend/.env`
  - `PORT`
  - `ANTHROPIC_API_KEY`

---

## 6) Frontend file-by-file explanation

### App shell and routing

- `frontend/src/main.jsx`
  - React entry point.
  - Configures PDF.js worker for `react-pdf`.
  - Renders `<App />`.

- `frontend/src/App.jsx`
  - Route definitions:
    - `/` -> Upload page
    - `/process` -> Processing page
    - `/review` -> Review page
  - Holds shared state:
    - `filename`
    - `sessionId`
    - `uploadMode` (`pdf` or `zip`)

- `frontend/src/api.js`
  - Central backend base URL:
    - `http://localhost:5000`

### Pages

- `frontend/src/pages/UploadPage.jsx`
  - Handles file selection and upload progress.
  - Calls `POST /api/upload`.
  - Stores returned filename in app state.

- `frontend/src/pages/ProcessingPage.jsx`
  - Calls `POST /api/process`.
  - Receives student list + mode.
  - Creates `sessionId`, stores data via `PUT /api/students`.
  - Navigates to review page.

- `frontend/src/pages/ReviewPage.jsx`
  - Fetches student data from `GET /api/students`.
  - Lets user edit/add/delete splits.
  - Sends updates to `PUT /api/students`.
  - Calls `POST /api/download` and downloads ZIP blob.

### Components

- `frontend/src/components/UploadBox.jsx`
  - Drag-and-drop file input (`react-dropzone`).

- `frontend/src/components/StudentTable.jsx`
  - Editable table for names/page ranges.
  - Actions: edit/save, split above, delete.

- `frontend/src/components/ProgressBar.jsx`
  - Reusable progress bar for upload/processing.

- `frontend/src/components/PdfPreview.jsx`
  - In-app PDF preview (`react-pdf`) with page navigation.

- `frontend/src/components/Navbar.jsx`
  - Top navigation branding/header.

### Styling/build config

- `frontend/src/index.css`
  - Global styles and scrollbar style.

- `frontend/tailwind.config.js`
  - Tailwind theme and custom color tokens.

- `frontend/postcss.config.js`
  - Tailwind + autoprefixer plugin setup.

- `frontend/vite.config.js`
  - Vite build setup with React plugin.

- `frontend/index.html`
  - HTML host template for Vite.

- `frontend/package.json`
  - Frontend scripts (`dev`, `build`, `preview`) and dependencies.

---

## 7) Why this structure is used

1. Separation of concerns:
   1. Routes handle HTTP contracts.
   2. Services handle business logic (LLM, PDF, ZIP).
   3. Frontend pages map cleanly to workflow stages.
2. Flexibility:
   1. Supports both single PDF and ZIP-of-PDF input modes.
3. Human-in-the-loop:
   1. LLM output is reviewed/edited before final export.
4. Simplicity:
   1. Session state is in-memory for quick iteration.

---

## 8) Current limitations and improvement plan

1. Session storage is in-memory (`studentsStore`), so restart loses sessions.
   - Improvement: persist in DB or Redis.
2. Upload/output cleanup is manual.
   - Improvement: scheduled cleanup job + retention policy.
3. API key presence is not strictly validated at startup.
   - Improvement: fail fast if `ANTHROPIC_API_KEY` is missing in production.
4. Single-PDF boundary inference is currently simplified.
   - Improvement: stronger schema + multi-page boundary extraction strategy.
5. No automated tests yet.
   - Improvement: add backend route tests + service tests + frontend integration tests.

---

## 9) Quick run instructions

### Backend

1. Go to `backend/`.
2. Install deps: `npm install`
3. Set `.env` with:
   - `PORT=5000`
   - `ANTHROPIC_API_KEY=...`
4. Start server:
   - dev: `npm run dev`
   - prod: `npm start`

### Frontend

1. Go to `frontend/`.
2. Install deps: `npm install`
3. Start: `npm run dev`
4. Open Vite local URL and use app flow.

