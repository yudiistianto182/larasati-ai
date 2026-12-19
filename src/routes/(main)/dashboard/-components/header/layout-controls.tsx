import { Settings } from "lucide-react";
import { useShallow } from "zustand/react/shallow";

import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Popover, PopoverContent, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { type FontKey, fontOptions } from "@/lib/fonts/registry";
import type { ContentLayout, NavbarStyle, SidebarCollapsible, SidebarVariant } from "@/lib/preferences/layout";
import { THEME_PRESET_OPTIONS, type ThemeMode, type ThemePreset } from "@/lib/preferences/theme";
import { usePreferencesStore } from "@/stores/preferences/preferences-provider";

export function LayoutControls() {
  const { values, resolvedThemeMode, setPreference, resetPreferences } = usePreferencesStore(
    useShallow((state) => ({
      values: state.values,
      resolvedThemeMode: state.resolvedThemeMode,
      setPreference: state.setPreference,
      resetPreferences: state.resetPreferences,
    })),
  );

  const {
    theme_mode: themeMode,
    theme_preset: themePreset,
    content_layout: contentLayout,
    navbar_style: navbarStyle,
    sidebar_variant: variant,
    sidebar_collapsible: collapsible,
    font,
  } = values;

  const themePresetItems = THEME_PRESET_OPTIONS.map((preset) => ({
    value: preset.value,
    label: (
      <span className="flex items-center gap-1.5">
        <span
          className="size-2.5 rounded-full"
          style={{
            backgroundColor: (resolvedThemeMode ?? "light") === "dark" ? preset.primary.dark : preset.primary.light,
          }}
        />
        {preset.label}
      </span>
    ),
  }));
  const fontItems = fontOptions.map((option) => ({
    value: option.key,
    label: option.label,
  }));

  const onThemePresetChange = (preset: ThemePreset) => {
    setPreference("theme_preset", preset);
  };

  const onFontChange = (value: FontKey | "") => {
    if (!value) return;
    setPreference("font", value);
  };

  return (
    <Popover>
      <PopoverTrigger aria-label="Pengaturan tampilan" render={<Button size="icon" />}>
        <Settings />
      </PopoverTrigger>
      <PopoverContent align="end" className="max-h-(--available-height) max-w-[calc(100vw-2rem)] overflow-y-auto">
        <PopoverHeader>
          <PopoverTitle>Pengaturan tampilan</PopoverTitle>
        </PopoverHeader>
        <FieldGroup className="gap-3 **:data-[slot=toggle-group-item]:flex-1 **:data-[slot=toggle-group-item]:text-xs">
          <Field className="gap-1">
            <FieldLabel htmlFor="dashboard-theme" className="text-xs">Tema warna</FieldLabel>
            <Select
              items={themePresetItems}
              value={themePreset}
              onValueChange={(value) => {
                if (!value) return;
                void onThemePresetChange(value as ThemePreset);
              }}
            >
              <SelectTrigger id="dashboard-theme" size="sm" className="w-full text-xs">
                <SelectValue className="items-center" placeholder="Pilih tema" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {THEME_PRESET_OPTIONS.map((preset) => (
                    <SelectItem key={preset.value} className="text-xs" value={preset.value}>
                      <span className="flex items-center gap-2">
                        <span
                          className="size-2.5 rounded-full"
                          style={{
                            backgroundColor:
                              resolvedThemeMode === "dark" ? preset.primary.dark : preset.primary.light,
                          }}
                        />
                        {preset.label}
                      </span>
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>

          <Field className="gap-1">
            <FieldLabel htmlFor="dashboard-font" className="text-xs">Jenis huruf</FieldLabel>
            <Select
              items={fontItems}
              value={font}
              onValueChange={(value) => {
                if (!value) return;
                void onFontChange(value as FontKey);
              }}
            >
              <SelectTrigger id="dashboard-font" size="sm" className="w-full text-xs">
                <SelectValue placeholder="Pilih jenis huruf" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {fontOptions.map((font) => (
                    <SelectItem key={font.key} className="text-xs" value={font.key}>
                      {font.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>

          <Field className="gap-1">
            <FieldLabel id="preference-1" className="text-xs">Mode tema</FieldLabel>
            <ToggleGroup
              aria-labelledby="preference-1"
              size="sm"
              spacing={0}
              variant="outline"
              value={[themeMode]}
              onValueChange={([mode]) => {
                if (!mode) return;
                setPreference("theme_mode", mode as ThemeMode);
              }}
            >
              <ToggleGroupItem value="light">Terang</ToggleGroupItem>
              <ToggleGroupItem value="dark">Gelap</ToggleGroupItem>
              <ToggleGroupItem value="system">Sistem</ToggleGroupItem>
            </ToggleGroup>
          </Field>

          <Field className="gap-1">
            <FieldLabel id="preference-2" className="text-xs">Lebar halaman</FieldLabel>
            <ToggleGroup
              aria-labelledby="preference-2"
              size="sm"
              spacing={0}
              variant="outline"
              value={[contentLayout]}
              onValueChange={([layout]) => {
                if (!layout) return;
                setPreference("content_layout", layout as ContentLayout);
              }}
            >
              <ToggleGroupItem value="centered">Tengah</ToggleGroupItem>
              <ToggleGroupItem value="full-width">Lebar penuh</ToggleGroupItem>
            </ToggleGroup>
          </Field>

          <Field className="gap-1">
            <FieldLabel id="preference-3" className="text-xs">Bilah atas</FieldLabel>
            <ToggleGroup
              aria-labelledby="preference-3"
              size="sm"
              spacing={0}
              variant="outline"
              value={[navbarStyle]}
              onValueChange={([style]) => {
                if (!style) return;
                setPreference("navbar_style", style as NavbarStyle);
              }}
            >
              <ToggleGroupItem value="sticky">Tetap</ToggleGroupItem>
              <ToggleGroupItem value="scroll">Ikut gulir</ToggleGroupItem>
            </ToggleGroup>
          </Field>

          <Field className="gap-1">
            <FieldLabel id="preference-4" className="text-xs">Gaya menu samping</FieldLabel>
            <ToggleGroup
              aria-labelledby="preference-4"
              size="sm"
              spacing={0}
              variant="outline"
              value={[variant]}
              onValueChange={([nextVariant]) => {
                if (!nextVariant) return;
                setPreference("sidebar_variant", nextVariant as SidebarVariant);
              }}
            >
              <ToggleGroupItem value="inset">Berbingkai</ToggleGroupItem>
              <ToggleGroupItem value="sidebar">Biasa</ToggleGroupItem>
              <ToggleGroupItem value="floating">Melayang</ToggleGroupItem>
            </ToggleGroup>
          </Field>

          <Field className="gap-1">
            <FieldLabel id="preference-5" className="text-xs">Saat menu samping dilipat</FieldLabel>
            <ToggleGroup
              aria-labelledby="preference-5"
              size="sm"
              spacing={0}
              variant="outline"
              value={[collapsible]}
              onValueChange={([nextCollapsible]) => {
                if (!nextCollapsible) return;
                setPreference("sidebar_collapsible", nextCollapsible as SidebarCollapsible);
              }}
            >
              <ToggleGroupItem value="icon">Ikon</ToggleGroupItem>
              <ToggleGroupItem value="offcanvas">Sembunyikan</ToggleGroupItem>
            </ToggleGroup>
          </Field>
          <Button type="button" size="sm" variant="outline" onClick={resetPreferences}>
            Kembalikan ke awal
          </Button>
        </FieldGroup>
      </PopoverContent>
    </Popover>
  );
}
