"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Hash, Table2, Type } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { isMissing } from "@/core/dataset/infer-types";
import { DATASET_LIMITS } from "@/core/dataset/limits";
import type { DatasetSource } from "@/core/dataset/types";
import { formatCount, formatNumber } from "../../format";

export function DatasetPreview({
  source,
  title = "Pratinjau sumber",
  badgeLabel = "Data asli",
  regionLabel = "Tabel data sumber",
  emptyTitle = "Header terbaca, belum ada baris data",
  emptyDescription = "Dataset ini valid. Tambahkan baris pada CSV lalu impor kembali untuk melihat datanya.",
}: {
  source: Pick<DatasetSource, "table" | "summary">;
  title?: string;
  badgeLabel?: string;
  regionLabel?: string;
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  const [page, setPage] = useState(0);
  const { table, summary } = source;
  const start = page * DATASET_LIMITS.pageSize;
  const pageCount = Math.max(
    1,
    Math.ceil(table.rows.length / DATASET_LIMITS.pageSize),
  );
  const visibleRows = table.rows.slice(start, start + DATASET_LIMITS.pageSize);

  return (
    <section className="preview-panel" aria-label="Pratinjau dataset">
      <div className="preview-heading">
        <div className="flex items-center gap-2.5">
          <Table2 className="size-4 text-primary" aria-hidden="true" />
          <h2>{title}</h2>
        </div>
        <Badge variant="secondary">{badgeLabel}</Badge>
      </div>
      <Tabs defaultValue="table">
        <div className="preview-tabs">
          <TabsList variant="line" aria-label="Tampilan dataset">
            <TabsTrigger value="table">Tabel</TabsTrigger>
            <TabsTrigger value="summary">Ringkasan kolom</TabsTrigger>
          </TabsList>
          <span className="preview-count">
            {formatCount(summary.rowCount)} baris
          </span>
        </div>
        <TabsContent value="table">
          <div
            className="data-scroll"
            role="region"
            aria-label={regionLabel}
            tabIndex={0}
          >
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">
                    <span className="record-label">Record</span>
                  </TableHead>
                  {table.columns.map((column) => (
                    <TableHead scope="col" key={column.id}>
                      <span className="column-heading">
                        {column.kind === "NUMBER" ? (
                          <Hash aria-label="Angka" />
                        ) : (
                          <Type aria-label="Teks" />
                        )}
                        <span>{column.name}</span>
                      </span>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleRows.map((row) => (
                  <TableRow key={row.sourceRecordIndex}>
                    <TableCell>
                      <span className="record-number">
                        {formatCount(row.sourceRecordIndex)}
                      </span>
                    </TableCell>
                    {row.cells.map((value, index) => (
                      <TableCell key={table.columns[index].id}>
                        {isMissing(value) ? (
                          <span className="missing-cell">kosong</span>
                        ) : (
                          <span className="cell-value">{value}</span>
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {!table.rows.length && (
            <Empty className="min-h-48">
              <EmptyHeader>
                <EmptyTitle>{emptyTitle}</EmptyTitle>
                <EmptyDescription>{emptyDescription}</EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}
          <div className="table-pagination">
            <p>
              {table.rows.length
                ? formatCount(start + 1) +
                  "–" +
                  formatCount(
                    Math.min(
                      start + DATASET_LIMITS.pageSize,
                      table.rows.length,
                    ),
                  )
                : "0"}{" "}
              dari {formatCount(table.rows.length)} baris
            </p>
            <div className="flex items-center gap-2">
              <span>
                Halaman {formatCount(page + 1)} / {formatCount(pageCount)}
              </span>
              <Button
                variant="outline"
                size="icon-sm"
                aria-label="Halaman sebelumnya"
                disabled={page === 0}
                onClick={() => setPage((current) => current - 1)}
              >
                <ChevronLeft aria-hidden="true" />
              </Button>
              <Button
                variant="outline"
                size="icon-sm"
                aria-label="Halaman berikutnya"
                disabled={page >= pageCount - 1}
                onClick={() => setPage((current) => current + 1)}
              >
                <ChevronRight aria-hidden="true" />
              </Button>
            </div>
          </div>
          <p className="table-footnote">
            Record dimulai dari header sebagai 1. Baris fisik kosong diabaikan;
            nilai asli tetap disimpan.
          </p>
        </TabsContent>
        <TabsContent value="summary">
          <div
            className="data-scroll"
            role="region"
            aria-label="Statistik setiap kolom"
            tabIndex={0}
          >
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">Kolom</TableHead>
                  <TableHead scope="col">Tipe</TableHead>
                  <TableHead scope="col">Kosong</TableHead>
                  <TableHead scope="col">Unik</TableHead>
                  <TableHead scope="col">Min.</TableHead>
                  <TableHead scope="col">Maks.</TableHead>
                  <TableHead scope="col">Rata-rata</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {table.columns.map((column, index) => {
                  const stats = summary.columns[index];
                  return (
                    <TableRow key={column.id}>
                      <TableCell>
                        <span className="cell-value">{column.name}</span>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            column.kind === "NUMBER" ? "secondary" : "outline"
                          }
                        >
                          {column.kind === "NUMBER" ? "Angka" : "Teks"}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatCount(stats.missingCount)}</TableCell>
                      <TableCell>{formatCount(stats.uniqueCount)}</TableCell>
                      <TableCell>
                        {stats.numeric ? formatNumber(stats.numeric.min) : "—"}
                      </TableCell>
                      <TableCell>
                        {stats.numeric ? formatNumber(stats.numeric.max) : "—"}
                      </TableCell>
                      <TableCell>
                        {stats.numeric ? formatNumber(stats.numeric.mean) : "—"}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
          <p className="summary-footnote">
            Dihitung dari seluruh {formatCount(table.rows.length)} baris. Nilai
            unik dihitung tanpa sel kosong. Tipe kolom adalah metadata; nilai
            sel asli tetap terjaga.
          </p>
        </TabsContent>
      </Tabs>
    </section>
  );
}
