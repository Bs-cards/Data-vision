import { useRef, useState } from "react";

interface Props {
  onFile: (file: File) => void;
  disabled?: boolean;
}

export function FileDropzone({ onFile, disabled }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  const pick = (files: FileList | null) => {
    if (files && files[0]) onFile(files[0]);
  };

  return (
    <div
      className={`dropzone ${over ? "over" : ""}`}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        if (!disabled) pick(e.dataTransfer.files);
      }}
    >
      <p><strong>Arrastra tu CSV o Excel aquí</strong></p>
      <p className="muted small">Columnas: estacion, fecha, pm25, pm10, o3, no2, temperatura, humedad</p>
      <button className="btn secondary" disabled={disabled} onClick={() => input.current?.click()}>
        Elegir archivo
      </button>
      <input
        ref={input}
        type="file"
        accept=".csv,.xlsx,.xls"
        hidden
        onChange={(e) => {
          pick(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
