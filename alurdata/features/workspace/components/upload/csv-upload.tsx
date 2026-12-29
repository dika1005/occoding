"use client";

import { useRef, useState, type DragEvent } from "react";
import { FileUp, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { cn } from "@/lib/utils";

interface CsvUploadProps {
  busy: boolean;
  onFile: (file: File) => void;
  onError: (message: string) => void;
  compact?: boolean;
}

export function CsvUpload({
  busy,
  onFile,
  onError,
  compact = false,
}: CsvUploadProps) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const dragDepth = useRef(0);

  function acceptFiles(files: FileList | null) {
    if (busy || !files || !files.length) return;
    if (files.length !== 1) {
      onError("Pilih satu berkas CSV setiap kali mengimpor.");
      return;
    }
    onFile(files[0]);
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    dragDepth.current = 0;
    setDragging(false);
    if (busy) return;
    if (!event.dataTransfer.files.length) {
      onError(
        "Jatuhkan satu berkas CSV dari perangkatmu, atau gunakan tombol Pilih CSV.",
      );
      return;
    }
    acceptFiles(event.dataTransfer.files);
  }

  return (
    <div
      className={cn(
        "csv-dropzone",
        compact && "csv-dropzone-compact",
        dragging && !busy && "csv-dropzone-active",
      )}
      onDragEnter={(event) => {
        event.preventDefault();
        dragDepth.current += 1;
        if (!busy) setDragging(true);
      }}
      onDragOver={(event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = busy ? "none" : "copy";
      }}
      onDragLeave={(event) => {
        event.preventDefault();
        dragDepth.current = Math.max(0, dragDepth.current - 1);
        if (!dragDepth.current) setDragging(false);
      }}
      onDrop={onDrop}
      data-testid="csv-dropzone"
    >
      <input
        ref={input}
        type="file"
        accept=".csv,text/csv,application/csv"
        aria-label="Berkas CSV"
        className="sr-only"
        tabIndex={-1}
        disabled={busy}
        onChange={(event) => {
          acceptFiles(event.currentTarget.files);
          event.currentTarget.value = "";
        }}
      />
      {compact ? (
        <Button
          variant="outline"
          disabled={busy}
          onClick={() => input.current?.click()}
        >
          <Upload data-icon="inline-start" aria-hidden="true" />
          Ganti CSV
        </Button>
      ) : (
        <Empty className="min-h-[330px]">
          <EmptyHeader>
            <div className="upload-symbol" aria-hidden="true">
              <FileUp />
            </div>
            <EmptyTitle>
              <h2 className="upload-title">Tarik CSV ke sini</h2>
            </EmptyTitle>
            <EmptyDescription>
              atau pilih satu berkas dari perangkatmu.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              size="lg"
              disabled={busy}
              onClick={() => input.current?.click()}
            >
              <Upload data-icon="inline-start" aria-hidden="true" />
              Pilih CSV
            </Button>
            <p className="upload-hint">
              CSV UTF-8 dengan delimiter koma. Maksimal 5 MiB.
            </p>
          </EmptyContent>
        </Empty>
      )}
    </div>
  );
}
