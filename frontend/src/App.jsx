import { useState, useRef } from 'react';
import './App.css';

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 10 }, (_, i) => currentYear - i);

export default function App() {
  const [year, setYear] = useState(String(currentYear));
  const [files, setFiles] = useState([]);
  const [status, setStatus] = useState(null); // null | 'uploading' | 'success' | 'error'
  const [message, setMessage] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const inputRef = useRef(null);

  const handleFileChange = (e) => {
    setFiles(Array.from(e.target.files));
    setStatus(null);
    setMessage('');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setFiles(Array.from(e.dataTransfer.files));
    setStatus(null);
    setMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (files.length === 0) {
      setStatus('error');
      setMessage('Primero selecciona uno o mas archivos');
      return;
    }

    const formData = new FormData();
    formData.append('year', year);
    files.forEach((f) => formData.append('files', f));

    setStatus('uploading');
    setMessage('');

    try {
      const res = await fetch(import.meta.env.VITE_URL_SERVER, {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Upload fallo');

      setStatus('success');
      setMessage(`${data.files.length} archivo(s) subidos a la carpeta ${year}/`);
      setUploadedFiles(data.files);
      setFiles([]);
      if (inputRef.current) inputRef.current.value = '';
    } catch (err) {
      setStatus('error');
      setMessage(err.message);
    }
  };

  return (
    <div className="upload-container">
      <h1>Carga de informes de PF</h1>

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="year">Selecciona el año de los informes a subir</label>
          <select
            id="year"
            value={year}
            onChange={(e) => setYear(e.target.value)}
          >
            {years.map((y) => (
              <option 
              
              key={y} value={String(y)} >
                {y}
              </option>
            ))}
          </select>
        </div>

        <div
          className={`dropzone${files.length > 0 ? ' has-files' : ''}`}
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
        >
          {files.length > 0 ? (
            <ul className="file-list">
              {files.map((f, i) => (
                <li key={i}>
                  <span className="filename">{f.name}</span>
                  <span className="filesize">{(f.size / 1024).toFixed(1)} KB</span>
                </li>
              ))}
            </ul>
          ) : (
            <p>Arrastra aqui tus archivos o haz click para seleccionar desde carpeta
            </p>
          )}
          <input
            ref={inputRef}
            type="file"
            multiple
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
        </div>

        <button type="submit" disabled={status === 'uploading'}>
          {status === 'uploading' ? 'Subiendo...' : 'Subir'}
        </button>
      </form>

      {message && <div className={`message ${status}`}>{message}</div>}

      {status === 'success' && uploadedFiles.length > 0 && (
        <div className="result">
          <h2>Subidos:</h2>
          <ul>
            {uploadedFiles.map((f, i) => (
              <li key={i}>
                <span className="filename">{f.originalName}</span>
                <span className="path">uploads/{f.year}/{f.savedAs}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
