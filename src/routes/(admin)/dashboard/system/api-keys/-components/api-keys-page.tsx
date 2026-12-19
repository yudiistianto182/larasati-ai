import { useRouter } from "@tanstack/react-router";
import { Ban, CheckCircle2, CircleAlert, KeyRound, Pencil, Power } from "lucide-react";
import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Spinner } from "@/components/ui/spinner";
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  ManagementHeader,
  ManagementTable,
  RowActions,
  StatusBadge,
} from "@/routes/(admin)/dashboard/-components/management-table";
import { type ProductApiKey, PROVIDER_LABELS } from "@/types/product-api-key";
import { useApiKeys } from "./api-key-accounts";
import { ApiKeyEditor } from "./api-key-editor";
import { IssuedKeyDialog } from "./issued-key-dialog";

type KeyAction = "activate" | "deactivate" | "revoke";
const actionText: Record<KeyAction, string> = {
  activate: "Aktifkan",
  deactivate: "Nonaktifkan",
  revoke: "Cabut",
};
const actionDescription: Record<KeyAction, string> = {
  activate: "Fitur AI akan memakai key ini dan menggantikan key aktif untuk provider yang sama.",
  deactivate: "Fitur AI akan berhenti memakai key ini.",
  revoke: "Akses key ini akan dihentikan. Nama dan statusnya tetap tercatat.",
};

function keyStatus(key: ProductApiKey) {
  if (key.state === "revoked") return "Dicabut";
  if (key.expires_at !== null && key.expires_at <= Date.now()) return "Kedaluwarsa";
  return key.state === "active" ? "Aktif" : "Nonaktif";
}

export function ApiKeysPage({ keys: initial, loadError }: { keys: ProductApiKey[]; loadError: string | null }) {
  const router = useRouter();
  const { keys, save, change, isDemo } = useApiKeys(initial);
  const [query, setQuery] = useState("");
  const [editor, setEditor] = useState<ProductApiKey | "new" | null>(null);
  const [dialog, setDialog] = useState<{ key: ProductApiKey; action: KeyAction } | null>(null);
  const [issuedKey, setIssuedKey] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const matches = keys.filter(
    (key) => key.kind === "provider" && key.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  function refresh(text: string, token: string | null) {
    setIssuedKey(token);
    setNotice(text);
    if (isDemo) return;
    void router.invalidate().catch(() => setError("Perubahan tersimpan. Muat ulang untuk memperbarui daftar."));
  }

  async function confirmAction() {
    if (!dialog) return;
    setPending(true);
    setError("");
    try {
      const result = await change({ data: { id: dialog.key.id, action: dialog.action } });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setDialog(null);
      refresh("Status API key diperbarui.", result.issuedKey);
    } catch {
      setError("Perubahan API key gagal. Silakan coba lagi.");
    } finally {
      setPending(false);
    }
  }

  function askAction(key: ProductApiKey, action: KeyAction) {
    setError("");
    setDialog({ key, action });
  }

  return (
    <div className="flex min-w-0 flex-col gap-4 md:gap-6">
      <Card className="@container/management">
        <ManagementHeader
          title="API Key"
          description={
            isDemo
              ? "Data contoh. Perubahan hilang saat Anda meninggalkan halaman ini."
              : "Kelola API key provider AI."
          }
          searchLabel="Cari nama API key"
          query={query}
          onSearch={setQuery}
          addLabel="Tambah API Key"
          onAdd={() => {
            setEditor("new");
            setError("");
          }}
        />
        <CardContent className="flex min-w-0 flex-col gap-4 px-0">
          {notice && !error && (
            <div className="px-4">
              <Alert role="status">
                <CheckCircle2 />
                <AlertDescription>{notice}</AlertDescription>
              </Alert>
            </div>
          )}
          {error && !dialog && (
            <div className="px-4">
              <Alert variant="destructive">
                <CircleAlert />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            </div>
          )}
          <p className="px-4 text-muted-foreground text-xs">
            Hanya satu key yang bisa aktif untuk setiap provider.
          </p>
          <div className="min-w-0">
            {loadError ? (
              <div className="px-4">
                <Alert variant="destructive">
                  <CircleAlert />
                  <AlertDescription>{loadError}</AlertDescription>
                </Alert>
              </div>
            ) : matches.length ? (
              <ManagementTable label="Kredensial provider AI">
                <TableHeader>
                  <TableRow>
                    <TableHead>Nama</TableHead>
                    <TableHead className="hidden @2xl:table-cell">Provider</TableHead>
                    <TableHead className="hidden @2xl:table-cell">Key</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-14 text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {matches.map((key) => {
                    const action = key.state === "active" ? "deactivate" : "activate";
                    const detail = key.provider ? PROVIDER_LABELS[key.provider] : "—";
                    return (
                      <TableRow key={key.id} className="border-border/60 hover:bg-muted/30">
                        <TableCell className="whitespace-normal">
                          <div className="flex flex-col gap-0.5 wrap-anywhere">
                            <span className="font-semibold">{key.name}</span>
                            <span className="text-muted-foreground text-xs @2xl:hidden">{detail}</span>
                            <span className="font-mono text-muted-foreground text-xs @2xl:hidden">
                              ••••{key.hint}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="hidden text-muted-foreground @2xl:table-cell">{detail}</TableCell>
                        <TableCell className="hidden font-mono text-muted-foreground text-xs @2xl:table-cell">
                          ••••{key.hint}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={keyStatus(key)} />
                        </TableCell>
                        <TableCell className="text-right">
                          {key.state !== "revoked" && (
                            <RowActions name={key.name}>
                              <DropdownMenuItem onClick={() => setEditor(key)}>
                                <Pencil /> Ubah
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => askAction(key, action)}>
                                <Power />
                                {actionText[action]}
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem variant="destructive" onClick={() => askAction(key, "revoke")}>
                                <Ban /> Cabut
                              </DropdownMenuItem>
                            </RowActions>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </ManagementTable>
            ) : (
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <KeyRound />
                  </EmptyMedia>
                  <EmptyTitle>{query.trim() ? "Key tidak ditemukan" : "Belum ada API key"}</EmptyTitle>
                  <EmptyDescription>
                    {query.trim() ? "Coba kata kunci lain." : "Tambahkan key untuk mulai mengatur integrasi."}
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            )}
          </div>
        </CardContent>
      </Card>
      {editor && (
        <ApiKeyEditor
          isDemo={isDemo}
          keys={keys}
          onSave={save}
          kind="provider"
          record={editor === "new" ? undefined : editor}
          onClose={() => setEditor(null)}
          onSaved={(token) => {
            if (editor === "new") setQuery("");
            setEditor(null);
            refresh("API key tersimpan.", token);
          }}
        />
      )}
      {issuedKey && <IssuedKeyDialog issuedKey={issuedKey} isDemo={isDemo} onClose={() => setIssuedKey(null)} />}
      {dialog && (
        <AlertDialog
          open
          onOpenChange={(open) => {
            if (!open && !pending) setDialog(null);
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="wrap-anywhere">
                {actionText[dialog.action]} {dialog.key.name}?
              </AlertDialogTitle>
              <AlertDialogDescription>
                {isDemo
                  ? "Tindakan ini hanya mengubah data contoh. Layanan AI tetap sama."
                  : actionDescription[dialog.action]}
              </AlertDialogDescription>
            </AlertDialogHeader>
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <AlertDialogFooter>
              <Button variant="outline" disabled={pending} onClick={() => setDialog(null)}>
                Batal
              </Button>
              <Button
                variant={dialog.action === "revoke" ? "destructive" : "default"}
                disabled={pending}
                onClick={confirmAction}
              >
                {pending && <Spinner data-icon="inline-start" />}
                {actionText[dialog.action]}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}
