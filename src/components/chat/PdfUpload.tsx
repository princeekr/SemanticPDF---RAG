import React, { useRef, useState, DragEvent } from 'react';
import { useChat } from '@/context/ChatContext';
import { useToast } from '@/hooks/use-toast';
import { Upload, CheckCircle, Loader2 } from 'lucide-react';
import { uploadPdf } from '@/services/api';

const PdfUpload = () => {
  const { uploadedPdf, setUploadedPdf } = useChat();
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFile = async (file: File) => {
    if (file.type !== 'application/pdf') {
      toast({ title: 'Invalid file', description: 'Please upload a PDF file only.', variant: 'destructive' });
      return;
    }

    setUploading(true);
    try {
      const result = await uploadPdf(file);
      setUploadedPdf(result.pdf_name);
      toast({
        title: 'PDF uploaded ✅',
        description: `${result.pdf_name} indexed into ${result.num_chunks} chunks.`,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Upload failed. Is the backend running?';
      toast({ title: 'Upload failed', description: message, variant: 'destructive' });
    } finally {
      setUploading(false);
      // Reset input so the same file can be re-selected
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  if (uploadedPdf) {
    return (
      <div className="px-4 py-3 border-b border-border">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-primary/5 border border-primary/20 animate-fade-up">
            <CheckCircle className="w-5 h-5 text-primary shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{uploadedPdf}</p>
              <p className="text-xs text-muted-foreground">PDF uploaded &amp; indexed successfully</p>
            </div>
            <button
              onClick={() => {
                setUploadedPdf(null);
                toast({ title: 'PDF removed', description: 'Upload a new PDF to continue.' });
              }}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Remove
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 py-3 border-b border-border">
      <div className="max-w-3xl mx-auto">
        <div
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => !uploading && inputRef.current?.click()}
          className={`flex flex-col items-center justify-center gap-2 px-6 py-6 rounded-2xl border-2 border-dashed transition-all ${uploading
              ? 'border-primary/40 bg-primary/5 cursor-wait'
              : dragging
                ? 'border-primary bg-primary/5 cursor-copy'
                : 'border-border hover:border-muted-foreground/30 hover:bg-muted/30 cursor-pointer'
            }`}
        >
          {uploading ? (
            <>
              <Loader2 className="w-6 h-6 text-primary animate-spin" />
              <p className="text-sm font-medium text-foreground">Indexing PDF…</p>
              <p className="text-xs text-muted-foreground">Building FAISS index, please wait</p>
            </>
          ) : (
            <>
              <Upload className={`w-6 h-6 transition-colors ${dragging ? 'text-primary' : 'text-muted-foreground'}`} />
              <div className="text-center">
                <p className="text-sm font-medium text-foreground">
                  {dragging ? 'Drop your PDF here' : 'Upload a PDF to get started'}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">Drag &amp; drop or click to browse · PDF only</p>
              </div>
            </>
          )}
          <input ref={inputRef} type="file" accept=".pdf" onChange={handleChange} className="hidden" disabled={uploading} />
        </div>
      </div>
    </div>
  );
};

export default PdfUpload;
