export default function ResumeUploader({ file, onChange }: { file: File | null; onChange: (file: File | null) => void }) {
  return (
    <label className="uploader">
      <input type="file" accept=".pdf,.docx" onChange={(event) => onChange(event.target.files?.[0] || null)} />
      <strong>{file ? file.name : "Upload your resume"}</strong>
      <span>{file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : "PDF or DOCX, maximum 5 MB"}</span>
    </label>
  );
}
