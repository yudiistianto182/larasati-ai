import { MoreHorizontal, Plus, Search } from "lucide-react";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CardAction, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Table } from "@/components/ui/table";

interface ManagementHeaderProps {
  title: string;
  description: string;
  searchLabel: string;
  query: string;
  onSearch: (value: string) => void;
  addLabel: string;
  onAdd: () => void;
}

export function ManagementHeader({
  title,
  description,
  searchLabel,
  query,
  onSearch,
  addLabel,
  onAdd,
}: ManagementHeaderProps) {
  return (
    <CardHeader className="flex flex-col gap-3 border-b @3xl/management:flex-row @3xl/management:justify-between">
      <div className="flex flex-col gap-1">
        <CardTitle className="text-xl leading-none">
          <h1>{title}</h1>
        </CardTitle>
        <CardDescription className="max-w-md leading-snug">{description}</CardDescription>
      </div>
      <CardAction className="flex w-full flex-col gap-2 @lg:flex-row @3xl/management:w-auto">
        <InputGroup className="h-9 @lg:h-7 @3xl/management:w-64">
          <InputGroupInput
            type="search"
            aria-label={searchLabel}
            placeholder={searchLabel}
            value={query}
            onChange={(event) => onSearch(event.target.value)}
            className="h-full"
          />
          <InputGroupAddon>
            <Search aria-hidden="true" />
          </InputGroupAddon>
        </InputGroup>
        <Button size="sm" className="h-9 @lg:h-7" onClick={onAdd}>
          <Plus data-icon="inline-start" />
          {addLabel}
        </Button>
      </CardAction>
    </CardHeader>
  );
}

export function ManagementTable({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Table
      aria-label={label}
      className="border-t [&_:is(td,th)]:px-2 [&_:is(td,th)]:py-3 [&_th]:font-normal @lg:[&_:is(td,th)]:px-4"
    >
      {children}
    </Table>
  );
}

export function RowActions({ name, children }: { name: string; children: ReactNode }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground"
            aria-label={`Buka aksi untuk ${name}`}
          />
        }
      >
        <MoreHorizontal />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        <DropdownMenuGroup>{children}</DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function StatusBadge({ status }: { status: "Aktif" | "Nonaktif" | "Kedaluwarsa" | "Dicabut" }) {
  if (status === "Aktif") {
    return (
      <Badge
        variant="outline"
        className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
      >
        {status}
      </Badge>
    );
  }
  return <Badge variant={status === "Nonaktif" ? "secondary" : "destructive"}>{status}</Badge>;
}
