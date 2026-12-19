import { useEffect, useState } from "react";

import { useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import type { NavGroup, NavSubItem } from "@/navigation/sidebar/sidebar-items";

export function SearchDialog({ items }: { readonly items: readonly NavGroup[] }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      if (event.key === "j" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((previous) => !previous);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const handleSelect = (item: NavSubItem) => {
    setOpen(false);
    if (item.newTab) {
      window.open(item.url, "_blank", "noopener,noreferrer");
    } else {
      void navigate({ to: item.url });
    }
  };

  return (
    <>
      <Button
        aria-label="Cari menu"
        onClick={() => setOpen(true)}
        variant="ghost"
        size="sm"
        className="text-muted-foreground"
      >
        <Search data-icon="inline-start" />
        <span className="hidden sm:inline">Cari menu</span>
        <kbd className="hidden select-none items-center rounded border bg-muted px-1.5 font-medium text-xs sm:inline-flex">
          Ctrl J
        </kbd>
      </Button>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Cari menu"
        description="Pilih halaman yang ingin dibuka."
      >
        <Command>
          <CommandInput placeholder="Cari menu…" />
          <CommandList>
            <CommandEmpty>Menu tidak ditemukan.</CommandEmpty>
            {items.map((group) => (
              <CommandGroup key={group.id} heading={group.label}>
                {group.items.map((item) => {
                  if (item.disabled) return null;
                  const links: NavSubItem[] = item.subItems ? item.subItems : [item];
                  return links.map((link) => {
                    if (link.disabled) return null;
                    const Icon = link.icon ?? item.icon;
                    return (
                      <CommandItem key={link.id} keywords={link.url.split("/")} onSelect={() => handleSelect(link)}>
                        {Icon && <Icon />}
                        {item.subItems && <span className="text-muted-foreground">{item.title} /</span>}
                        <span className="truncate">{link.title}</span>
                      </CommandItem>
                    );
                  });
                })}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
