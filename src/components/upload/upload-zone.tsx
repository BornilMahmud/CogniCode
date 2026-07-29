"use client";

import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FileArchive } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatBytes } from "@/lib/utils";
import { MAX_UPLOAD_SIZE } from "@/lib/constants";

interface UploadZoneProps {
  onFileSelected: (file: File) => void;
  isUploading: boolean;
}

export function UploadZone({ onFileSelected, isUploading }: UploadZoneProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onFileSelected(acceptedFiles[0]);
      }
    },
    [onFileSelected]
  );

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: { "application/zip": [".zip"] },
    maxSize: MAX_UPLOAD_SIZE,
    maxFiles: 1,
    disabled: isUploading,
  });

  return (
    <div
      {...getRootProps()}
      className={cn(
        "group relative cursor-pointer rounded-xl border-2 border-dashed p-12 text-center transition-all duration-200",
        isDragActive && !isDragReject && "border-primary bg-primary/5 scale-[1.01]",
        isDragReject && "border-destructive bg-destructive/5",
        isUploading && "pointer-events-none opacity-60",
        !isDragActive && !isDragReject && "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50"
      )}
    >
      <input {...getInputProps()} />

      <div className="flex flex-col items-center gap-4">
        <div
          className={cn(
            "rounded-full p-4 transition-colors",
            isDragActive ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
          )}
        >
          {isDragActive ? (
            <FileArchive className="h-8 w-8" />
          ) : (
            <Upload className="h-8 w-8" />
          )}
        </div>

        <div>
          <p className="text-base font-medium">
            {isDragActive
              ? "Drop your project here"
              : "Drag & drop your project ZIP"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            or click to browse. Maximum {formatBytes(MAX_UPLOAD_SIZE)}.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <FileArchive className="h-3.5 w-3.5" />
          <span>ZIP archives only</span>
        </div>
      </div>
    </div>
  );
}
