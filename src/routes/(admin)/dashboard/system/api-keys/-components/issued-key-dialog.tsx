import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

interface IssuedKeyDialogProps {
  issuedKey: string;
  isDemo: boolean;
  onClose: () => void;
}

export function IssuedKeyDialog({ issuedKey, isDemo, onClose }: IssuedKeyDialogProps) {
  const [feedback, setFeedback] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(issuedKey);
      setFeedback("Key disalin.");
    } catch {
      setFeedback("Pilih nilai key untuk menyalinnya secara manual.");
    }
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isDemo ? "API Key Contoh" : "Simpan API Key"}</DialogTitle>
          <DialogDescription>
            {isDemo
              ? "Key simulasi ini tidak memberikan akses ke API."
              : "Salin key sekarang. Nilai lengkap hanya muncul sekali."}
          </DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel htmlFor="issued-key">Key baru</FieldLabel>
          <Input
            id="issued-key"
            className="bg-muted/30 font-mono"
            value={issuedKey}
            readOnly
            onFocus={(event) => event.target.select()}
          />
        </Field>
        {feedback && (
          <p role="status" className="text-sm text-muted-foreground">
            {feedback}
          </p>
        )}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={copy}>
            <Copy data-icon="inline-start" />
            Salin
          </Button>
          <Button type="button" onClick={onClose}>
            <Check data-icon="inline-start" />
            Selesai
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
