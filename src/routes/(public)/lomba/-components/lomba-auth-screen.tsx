import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Crown,
  KeyRound,
  LayoutDashboard,
  Lock,
  ShieldAlert,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import * as React from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { requiredText, useFieldValidation } from "@/hooks/use-field-validation";
import { getLeaderTeams, isAdminRole, isParticipantRole } from "@/lib/product-access";
import { parseProductDate } from "@/lib/product-datetime";
import { cn } from "@/lib/utils";
import type { Kasus } from "@/routes/(admin)/dashboard/master/kasus/-components/data";
import { authService, logoutToLomba } from "@/services/api/auth-service";
import { mapApiDetailToKasus } from "@/services/api/case-mapper";
import { caseService } from "@/services/api/case-service";
import { trxResponseService } from "@/services/api/trx-response-service";
import { triggerErrorAlert } from "@/stores/error-alert-store";
import { currentLombaTheme, lombaSecondaryButton } from "@/styles/lomba-theme";
import type { ProductSession } from "@/types/api/auth";
import { playCtaClickSound, playTransitionChime } from "./lomba-sound-effects";

const primaryButton = cn(
  currentLombaTheme.btnPrimary,
  currentLombaTheme.borderGold,
  "h-auto min-h-12 w-full cursor-pointer gap-2 rounded-xl py-2 font-serif text-xs font-bold",
  "tracking-widest whitespace-normal uppercase focus-visible:border-amber-300 focus-visible:ring-amber-300/40",
);
const noticePanel = cn(
  currentLombaTheme.cardBg,
  currentLombaTheme.borderGold,
  currentLombaTheme.textGold,
  "rounded-xl border p-3",
);

export interface ContestDateStatus {
  isValid: boolean;
  isOpen: boolean;
  reason: "valid" | "not_started" | "ended" | "invalid_date" | "closed_by_admin";
  statusBadge: "OPEN" | "BELUM DIBUKA" | "SUDAH BERAKHIR" | "TIDAK AKTIF";
  message: string;
}

/**
 * Pengecekan validitas rentang tanggal pelaksanaan lomba.
 * Mengembalikan status apakah lomba sedang buka atau di luar rentang waktu yang valid.
 */
export function checkContestDateStatus(contest?: {
  contest_name?: string;
  contest_datestart?: string;
  contest_dateend?: string;
  contest_datestart_text?: string;
  contest_dateend_text?: string;
  is_open?: boolean;
  status?: string;
}): ContestDateStatus {
  if (!contest || !contest.contest_datestart || !contest.contest_dateend) {
    return {
      isValid: false,
      isOpen: false,
      reason: "invalid_date",
      statusBadge: "TIDAK AKTIF",
      message: "Rentang tanggal lomba belum ditentukan atau tidak valid.",
    };
  }

  const start = new Date(parseProductDate(contest.contest_datestart));
  const end = new Date(parseProductDate(contest.contest_dateend));

  if (isNaN(start.getTime()) || isNaN(end.getTime()) || start > end) {
    return {
      isValid: false,
      isOpen: false,
      reason: "invalid_date",
      statusBadge: "TIDAK AKTIF",
      message: "Rentang tanggal pelaksanaan lomba tidak valid.",
    };
  }

  const now = new Date();
  if (now < start) {
    const startText = contest.contest_datestart_text || start.toLocaleString("id-ID");
    const endText = contest.contest_dateend_text || end.toLocaleString("id-ID");
    return {
      isValid: true,
      isOpen: false,
      reason: "not_started",
      statusBadge: "BELUM DIBUKA",
      message: `Lomba "${contest.contest_name || "Lomba"}" belum dibuka. Jadwal pelaksanaan: ${startText} s/d ${endText}.`,
    };
  }

  if (now > end) {
    const endText = contest.contest_dateend_text || end.toLocaleString("id-ID");
    return {
      isValid: true,
      isOpen: false,
      reason: "ended",
      statusBadge: "SUDAH BERAKHIR",
      message: `Lomba "${contest.contest_name || "Lomba"}" telah berakhir pada ${endText}. Anda tidak dapat mengikuti lomba ini.`,
    };
  }

  if (contest.is_open === false || contest.status?.toUpperCase() === "CLOSED") {
    return {
      isValid: true,
      isOpen: false,
      reason: "closed_by_admin",
      statusBadge: "TIDAK AKTIF",
      message: `Lomba "${contest.contest_name || "Lomba"}" saat ini sedang dinonaktifkan oleh panitia.`,
    };
  }

  return {
    isValid: true,
    isOpen: true,
    reason: "valid",
    statusBadge: "OPEN",
    message: "Lomba sedang berlangsung dan dapat diikuti.",
  };
}

/** Shape yang dikirim ke parent setelah auth berhasil & kasus di-resolve */
export interface LombaAuthResult {
  contestTeamId: number;
  contestTeamName: string;
  contestId: number;
  contestName: string;
  contestDesc: string;
  contestDatestart: string;
  contestDateend: string;
  kasus: Kasus;
  caseId?: number;
  patientId?: number;
  responseId: number;
}

interface LombaAuthScreenProps {
  session: ProductSession | null;
  preferredContestId?: string;
  sessionExpired: boolean;
  onSessionChange: (session: ProductSession) => void;
  onLoginSuccess: (result: LombaAuthResult) => void;
}

export function LombaAuthScreen({
  session,
  preferredContestId,
  sessionExpired,
  onSessionChange,
  onLoginSuccess,
}: LombaAuthScreenProps) {
  const [username, setUsername] = React.useState("");
  const [password, setPassword] = React.useState("");
  const form = useFieldValidation({
    username:
      requiredText(username, "Username") ?? (username.trim().length > 150 ? "Username maksimal 150 karakter." : undefined),
    password:
      requiredText(password, "Password") ?? (password.length > 256 ? "Password maksimal 256 karakter." : undefined),
  });
  const [errorMsg, setErrorMsg] = React.useState(sessionExpired ? "Sesi telah berakhir. Silakan masuk kembali." : "");
  const [isLoading, setIsLoading] = React.useState(false);
  const [isLoadingKasus, setIsLoadingKasus] = React.useState(false);
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);
  const [selectedTeam, setSelectedTeamId] = React.useState("");
  const loggedInUser = session?.user;
  const isPeserta = isParticipantRole(loggedInUser?.role_id);
  const canOpenDashboard = isAdminRole(loggedInUser?.role_id);
  const loginStep = session ? "select-lomba" : "form";
  const availableTeams = isPeserta ? getLeaderTeams(session?.contest_team ?? []) : [];
  const initialTeam = availableTeams.find((team) => String(team.contest.contest_id) === preferredContestId)
    ?? availableTeams.find((team) => checkContestDateStatus(team.contest).isOpen)
    ?? availableTeams[0];
  const selectedTeamId = selectedTeam || (initialTeam ? String(initialTeam.contestteam_id) : "");

  async function handleLogout() {
    setIsLoggingOut(true);
    setErrorMsg("");
    try {
      await logoutToLomba();
    } catch {
      setErrorMsg("Sesi belum bisa diakhiri. Silakan coba lagi.");
      setIsLoggingOut(false);
    }
  }

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (isLoading || !form.validate()) return;

    playCtaClickSound();
    setIsLoading(true);

    try {
      const profile = await authService.login({ user_name: username.trim(), user_password: password });
      form.reset();
      setPassword("");
      onSessionChange(profile);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan saat masuk ke sirkuit.";
      setErrorMsg(msg);
      console.warn("[Auth Error]", msg);
    } finally {
      setIsLoading(false);
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  // STEP 2: Pilih lomba → tekan Next → fetch detail kasus → callback parent
  // ─────────────────────────────────────────────────────────────────────────
  const handleSelectLomba = async () => {
    if (!selectedTeamId) return;

    const selectedTeam = availableTeams.find((t) => String(t.contestteam_id) === selectedTeamId);
    if (!selectedTeam) return;

    // Validasi ketat rentang tanggal lomba (jangan allow jika di luar rentang waktu lomba)
    const dateStatus = checkContestDateStatus(selectedTeam.contest);
    if (!dateStatus.isOpen) {
      setErrorMsg(dateStatus.message);
      triggerErrorAlert("Jadwal Lomba Tidak Aktif", dateStatus.message);
      return;
    }

    setErrorMsg("");
    setIsLoadingKasus(true);
    playCtaClickSound();

    try {
      // Fetch detail kasus dari case_id yang sudah ada di response login
      const caseId = selectedTeam.case?.case_id;
      if (!caseId) {
        throw new Error("Tidak ada kasus yang ditautkan ke tim ini.");
      }

      const caseRes = await caseService.getDetail(caseId);
      if (!caseRes.status || !caseRes.data) {
        throw new Error(caseRes.message || "Gagal memuat detail kasus.");
      }

      // Map API detail ke model Kasus frontend
      const kasus = mapApiDetailToKasus(caseRes.data);

      // Ambil patient_id dari relasi kasus
      const patientId =
        caseRes.data.patient?.[0]?.casepatient_patient_id ||
        caseRes.data.patient?.[0]?.patient?.patient_id ||
        1;

      // Ambil existing response_id dari server via GET /v1/trx_response (tanpa membuat POST baru)
      let resolvedResponseId = 0;
      try {
        const allTrx = await trxResponseService.getAll(selectedTeam.contest.contest_id);
        const matched = Array.isArray(allTrx.data)
          ? allTrx.data.find(
            (r) => String(r.response_contestteam_id) === String(selectedTeam.contestteam_id),
          )
          : null;
        if (matched?.response_id) resolvedResponseId = Number(matched.response_id);
      } catch (err) {
        console.warn("[Auth Screen] Gagal memuat existing trx_response:", err);
      }

      playTransitionChime();

      onLoginSuccess({
        contestTeamId: selectedTeam.contestteam_id,
        contestTeamName: selectedTeam.contestteam_name,
        contestId: selectedTeam.contest.contest_id,
        contestName: selectedTeam.contest.contest_name,
        contestDesc: selectedTeam.contest.contest_desc ?? "",
        contestDatestart: selectedTeam.contest.contest_datestart,
        contestDateend: selectedTeam.contest.contest_dateend,
        kasus,
        caseId,
        patientId,
        responseId: resolvedResponseId,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan saat memuat kasus.";
      setErrorMsg(msg);
      console.warn("[Kasus Error]", msg);
    } finally {
      setIsLoadingKasus(false);
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────────────────────
  const team = availableTeams.find((item) => String(item.contestteam_id) === selectedTeamId);
  const dateStatus = team && checkContestDateStatus(team.contest);
  const changeAccountButton = (
    <Button
      type="button"
      variant="ghost"
      onClick={handleLogout}
      disabled={isLoggingOut}
      className={cn(lombaSecondaryButton, "h-11 text-xs")}
    >
      {isLoggingOut ? <Spinner data-icon="inline-start" /> : <ArrowLeft data-icon="inline-start" />}
      Masuk dengan Akun Lain
    </Button>
  );

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center p-3 sm:p-6 lg:p-10 select-none overflow-hidden">
      {/* Dynamic Keyframes for Float & Breathing Animation */}
      <style>{`
        @keyframes floatLarasatiHero {
          0%, 100% {
            transform: translateY(0px) scale(1);
          }
          50% {
            transform: translateY(-10px) scale(1.03);
          }
        }
        @keyframes glowPulse {
          0%, 100% {
            opacity: 0.35;
            transform: scale(0.96);
          }
          50% {
            opacity: 0.7;
            transform: scale(1.04);
          }
        }
      `}</style>

      {/* Top Kemenkes Poltekkes Capsule Badge */}
      <div className="relative z-20 mb-4 flex items-center justify-center">
        <div className="flex items-center justify-center bg-white px-5 py-1.5 rounded-full border-[3px] border-white shadow-[0_0_25px_rgba(255,255,255,0.5)]">
          <img
            src="/images/kemenkes.jpeg"
            alt="Kemenkes Poltekkes Yogyakarta"
            className="h-7 sm:h-8.5 w-auto object-contain"
          />
        </div>
      </div>

      {/* Main 2-Column Split Card Container */}
      <div className="relative z-10 grid w-full max-w-6xl grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-3xl border-2 border-[#8c6d23]/50 bg-[#120d08]/95 shadow-[0_0_50px_rgba(0,0,0,0.85)] backdrop-blur-md">

        {/* ============================================================ */}
        {/* KOLOM KIRI (HERO SECTION LARASATI DENGAN FOTO OVAL FULL WIDTH) */}
        {/* ============================================================ */}
        <div className="relative lg:col-span-7 flex flex-col justify-between overflow-hidden border-b lg:border-b-0 lg:border-r border-[#8c6d23]/40 bg-gradient-to-br from-[#261a0e] via-[#1a1209] to-[#0d0905] p-6 sm:p-10 text-[#f3e5ab]">

          {/* Radial Ambient Gold Light Behind Avatar */}
          <div
            style={{ animation: "glowPulse 4s ease-in-out infinite" }}
            className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 size-96 rounded-full bg-[radial-gradient(circle,_#d4af37_0%,_transparent_70%)] opacity-35 blur-3xl pointer-events-none"
          />

          {/* Top Tag & Badge */}
          <div className="relative z-10 flex items-center justify-between mb-4">
            <Badge className="bg-[#d4af37] text-[#14100c] font-serif font-extrabold text-[11px] px-2.5 py-0.5 shadow-md uppercase tracking-wider">
              LARASATI JOURNEY
            </Badge>
          </div>

          {/* Center / Side-by-Side: Larasati Photo on Left + Acronym Breakdown on Right */}
          <div className="relative z-10 my-auto flex flex-col sm:flex-row items-center gap-5 sm:gap-6">
            {/* Larasati Oval Photo Frame */}
            <div
              style={{ animation: "floatLarasatiHero 4.5s ease-in-out infinite" }}
              className="relative flex items-center justify-center shrink-0"
            >
              {/* Grand Golden Oval Frame */}
              <div className="relative rounded-[50%/40%] border-2 border-[#d4af37] bg-gradient-to-b from-[#3a2512] via-[#20150a] to-[#120d07] shadow-[0_0_35px_rgba(212,175,55,0.45)] ring-2 ring-[#d4af37]/50 overflow-hidden w-44 sm:w-48 md:w-52 aspect-[4/5] flex items-center justify-center">
                <img
                  src="/images/larasati.png"
                  alt="Larasati"
                  className="w-full h-full object-cover object-top filter brightness-105"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "/images/ny_ani_patient_torso.jpg";
                  }}
                />
              </div>
            </div>

            {/* Samping Foto: Grand Title & Breakdown Acronym */}
            <div className="flex flex-col text-left flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-3xl sm:text-4xl font-serif font-black tracking-widest bg-gradient-to-b from-[#fff8db] via-[#d4af37] to-[#997a15] bg-clip-text text-transparent drop-shadow-md">
                  LARASATI
                </h1>
              </div>

              <div className="w-20 h-0.5 bg-gradient-to-r from-[#d4af37] to-transparent mb-3" />

              {/* Breakdown Acronym Text */}
              <div className="text-xs sm:text-[13px] text-[#f3e5ab] leading-relaxed font-serif">
                <p>
                  <span className="font-extrabold text-[#fde047] text-sm">L</span>earning through virtual{" "}
                  <span className="font-extrabold text-[#fde047] text-sm">A</span>namnesis,{" "}
                  <span className="font-extrabold text-[#fde047] text-sm">R</span>isk factor,{" "}
                  <span className="font-extrabold text-[#fde047] text-sm">A</span>rrangement of Procedure,{" "}
                  <span className="font-extrabold text-[#fde047] text-sm">S</span>creening,{" "}
                  <span className="font-extrabold text-[#fde047] text-sm">A</span>ssessment and{" "}
                  <span className="font-extrabold text-[#fde047] text-sm">T</span>ransition to{" "}
                  <span className="font-extrabold text-[#fde047] text-sm">I</span>ntegrated Midwifery Care
                </p>
              </div>

              {/* Subtitle Motto Card */}
              <div className="mt-3.5 p-3 rounded-xl border border-[#8c6d23]/50 bg-[#1a1209]/85 shadow-sm">
                <p className="text-[11px] font-serif italic text-[#f9f586]/90 leading-snug">
                  &ldquo;An Interactive Clinical Journey for Cervical Cancer Screening through IVA in Midwifery Students.&rdquo;
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* KOLOM KANAN (FORM LOGIN TIM & AUTENTIKASI PESERTA)          */}
        {/* ============================================================ */}
        <div
          className={cn(
            "flex min-w-0 flex-col justify-between p-6 sm:p-10 lg:col-span-5",
            currentLombaTheme.textGold,
          )}
        >

          {/* Form Header */}
          <div className="flex flex-col gap-1.5 border-b border-[#8c6d23]/30 pb-5">
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/40">
                {isPeserta ? <Trophy className="size-4" /> : <Lock className="size-4" />}
              </div>
              <h2 className="font-serif font-bold text-lg text-[#fff8db]">
                {loginStep === "form" ? "Autentikasi Tim Peserta" : isPeserta ? "Pilih Lomba" : "Akses Akun"}
              </h2>
            </div>
            {(loginStep === "form" || availableTeams.length > 0) && (
              <p className="text-xs leading-relaxed opacity-80">
                {loginStep === "select-lomba"
                  ? "Pilih lomba yang ingin Anda ikuti, lalu tekan Masuk ke Arena Ujian."
                  : "Silakan masukkan username dan password ketua tim untuk membuka stase ujian sirkuit."}
              </p>
            )}
          </div>

          {errorMsg && (
            <Alert className="mt-4 rounded-xl border-red-500/40 bg-red-500/10 text-red-200">
              <ShieldAlert />
              <AlertDescription className="min-w-0 wrap-anywhere text-current text-xs">
                {errorMsg}
              </AlertDescription>
            </Alert>
          )}

          {/* ── STEP 1: FORM LOGIN ────────────────────────────────────────── */}
          {loginStep === "form" && (
            <form
              noValidate
              onSubmit={handleLoginSubmit}
              onChange={() => setErrorMsg("")}
              className="my-6 flex flex-col gap-5"
            >
              {/* Input Username */}
              <Field data-invalid={form.invalid("username")} className="gap-2">
                <FieldLabel htmlFor="auth-username" className="font-serif text-xs font-semibold text-[#fff8db] flex items-center gap-1.5">
                  <Users className="size-3.5 text-[#d4af37]" />
                  Username <span className="text-red-400">*</span>
                </FieldLabel>
                <Input
                  id="auth-username"
                  {...form.props("username")}
                  maxLength={150}
                  placeholder="Masukkan username akun"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="h-11 bg-[#1d140b] border-[#8c6d23]/60 text-xs text-[#fff8db] placeholder:text-[#e6d59c]/40 focus:border-[#d4af37] focus:ring-1 focus:ring-[#d4af37]"
                  required
                  autoComplete="username"
                />
                {form.error("username", "text-xs text-red-200")}
              </Field>

              {/* Input Password */}
              <Field data-invalid={form.invalid("password")} className="gap-2">
                <FieldLabel htmlFor="auth-password" className="font-serif text-xs font-semibold text-[#fff8db] flex items-center gap-1.5">
                  <KeyRound className="size-3.5 text-[#d4af37]" />
                  Password <span className="text-red-400">*</span>
                </FieldLabel>
                <Input
                  id="auth-password"
                  {...form.props("password")}
                  maxLength={256}
                  type="password"
                  placeholder="Masukkan password akun"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 bg-[#1d140b] border-[#8c6d23]/60 text-xs text-[#fff8db] placeholder:text-[#e6d59c]/40 focus:border-[#d4af37] focus:ring-1 focus:ring-[#d4af37]"
                  required
                  autoComplete="current-password"
                />
                {form.error("password", "text-xs text-red-200")}
              </Field>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={isLoading}
                className={cn(primaryButton, "mt-2")}
              >
                {isLoading ? (
                  <>
                    <Spinner data-icon="inline-start" />
                    <span>Memverifikasi akun…</span>
                  </>
                ) : (
                  <>
                    <span>Masuk</span>
                    <ArrowRight data-icon="inline-end" />
                  </>
                )}
              </Button>
            </form>
          )}

          {/* ── STEP 2: PILIH LOMBA ATAU AKSES DASHBOARD ────────────────── */}
          {loginStep === "select-lomba" && (
            <div className="my-6 flex flex-col gap-5">
              {!isPeserta ? (
                <div className="flex flex-col gap-4 text-center py-2 animate-in fade-in">
                  <div className={cn(noticePanel, "flex flex-col gap-2 p-4 text-left")}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs text-[#d4af37] font-serif font-bold flex items-center gap-1.5">
                        <LayoutDashboard className="size-4 text-[#d4af37]" />
                        Hak Akses Sistem
                      </span>
                      <Badge className="bg-[#d4af37] text-slate-950 font-bold text-[10px] px-2 py-0">
                        {loggedInUser?.role_name || "NON-PESERTA"}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs font-semibold wrap-anywhere">
                      Selamat datang, <strong>{loggedInUser?.user_name || "Pengguna"}</strong>
                    </p>
                    {canOpenDashboard && (
                      <p className="text-xs leading-relaxed opacity-80">
                        Buka Dashboard untuk mengelola lomba, data master, dan penilaian.
                      </p>
                    )}
                  </div>

                  {canOpenDashboard ? (
                    <Button
                      size="lg"
                      className={primaryButton}
                      nativeButton={false}
                      render={<Link to="/dashboard" />}
                    >
                      <LayoutDashboard data-icon="inline-start" />
                      <span>Menuju Dashboard</span>
                      <ArrowRight data-icon="inline-end" />
                    </Button>
                  ) : (
                    <Alert className={noticePanel}>
                      <ShieldAlert />
                      <AlertDescription className="text-xs leading-relaxed text-current">
                        Hanya Administrator dan Root yang dapat membuka Dashboard.
                      </AlertDescription>
                    </Alert>
                  )}

                  {changeAccountButton}
                </div>
              ) : !availableTeams.length ? (
                <>
                  <Empty className={noticePanel}>
                    <EmptyHeader>
                      <EmptyTitle className="font-serif font-bold">Belum ada lomba</EmptyTitle>
                      <EmptyDescription className="text-xs text-current">
                        Akun ini belum terdaftar sebagai ketua tim. Hubungi panitia untuk memeriksa keanggotaan Anda.
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                  {changeAccountButton}
                </>
              ) : (
                <>
                  {/* Pilih lomba */}
                  <div className="grid min-w-0 gap-2">
                    <Label htmlFor="select-lomba" className="font-serif text-xs font-semibold text-[#fff8db] flex items-center gap-1.5">
                      <Crown className="size-3.5 text-[#d4af37]" />
                      Pilih Lomba <span className="text-red-400">*</span>
                    </Label>
                    <Select
                      value={selectedTeamId}
                      onValueChange={(val) => {
                        if (val) {
                          setErrorMsg("");
                          setSelectedTeamId(val);
                        }
                      }}
                    >
                      <SelectTrigger
                        id="select-lomba"
                        className={cn(
                          noticePanel,
                          "w-full min-w-0 text-xs focus-visible:ring-amber-300/40 data-[size=default]:h-11",
                        )}
                      >
                        <SelectValue className="min-w-0" placeholder="Pilih lomba...">
                          {team && (
                            <span className="truncate">
                              {team.contest.contest_name} ({team.contestteam_name})
                            </span>
                          )}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent className={cn(noticePanel, "p-0")}>
                        <SelectGroup>
                          {availableTeams.map((team) => {
                            const dateStatus = checkContestDateStatus(team.contest);

                            return (
                              <SelectItem
                                key={team.contestteam_id}
                                value={String(team.contestteam_id)}
                                label={`${team.contest.contest_name} (${team.contestteam_name})`}
                                className={cn(
                                  "cursor-pointer text-xs focus:bg-amber-400/15 focus:text-amber-50",
                                  "*:min-w-0 [--accent-foreground:var(--color-amber-50)]",
                                )}
                              >
                                <div className="flex min-w-0 flex-1 flex-col gap-0.5 py-0.5">
                                  <div className="flex items-center gap-1.5">
                                    <Crown className="size-3 text-[#d4af37] shrink-0" />
                                    <span className="font-semibold truncate">{team.contest.contest_name}</span>
                                    <Badge
                                      className={cn(
                                        "ml-auto px-1.5 text-[10px] font-bold",
                                        dateStatus.isOpen
                                          ? "bg-emerald-500/20 text-emerald-300"
                                          : dateStatus.reason === "not_started"
                                            ? "bg-amber-500/20 text-amber-200"
                                            : "bg-red-500/20 text-red-200",
                                      )}
                                    >
                                      {dateStatus.isOpen ? "DIBUKA" : dateStatus.statusBadge}
                                    </Badge>
                                  </div>
                                  <span className="ml-4.5 truncate text-[11px] opacity-80">{team.contestteam_name}</span>
                                </div>
                              </SelectItem>
                            );
                          })}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>

                  {team && dateStatus && (
                    <div className="flex flex-col gap-3">
                      {!dateStatus.isOpen && (
                        <Alert
                          className={cn(
                            noticePanel,
                            dateStatus.reason !== "not_started" && "border-red-500/40 bg-red-500/10 text-red-200",
                          )}
                        >
                          {dateStatus.reason === "not_started" ? <CalendarClock /> : <ShieldAlert />}
                          <AlertTitle className="font-serif text-xs font-bold tracking-wider">
                            {dateStatus.statusBadge}
                          </AlertTitle>
                          <AlertDescription className="text-xs leading-relaxed wrap-anywhere text-current">
                            {dateStatus.message}
                          </AlertDescription>
                        </Alert>
                      )}

                      <div className={cn(noticePanel, "flex flex-col gap-2 text-xs")}>
                        <div className="flex items-center gap-1.5 font-serif font-semibold tracking-wider uppercase">
                          <Sparkles className="size-3" />
                          Skenario Kasus Terhubung
                        </div>
                        <div className="flex flex-col gap-0.5 wrap-anywhere">
                          <span className="font-semibold leading-snug">
                            {team.case?.case_name || "Kasus belum ditautkan"}
                          </span>
                          {team.case?.case_desc && (
                            <span className="line-clamp-2 leading-relaxed opacity-80">{team.case.case_desc}</span>
                          )}
                        </div>
                        {team.contest.contest_datestart_text && team.contest.contest_dateend_text && (
                          <div className="flex items-center gap-1 text-[11px]">
                            {dateStatus.isOpen ? (
                              <CheckCircle2 className="size-3 shrink-0 text-emerald-400" />
                            ) : (
                              <CalendarClock className="size-3 shrink-0" />
                            )}
                            <span>{team.contest.contest_datestart_text} s/d {team.contest.contest_dateend_text}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="mt-1 flex flex-wrap gap-3">
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={handleLogout}
                      disabled={isLoggingOut}
                      className={cn(lombaSecondaryButton, "h-11 flex-auto text-xs")}
                    >
                      {isLoggingOut ? <Spinner data-icon="inline-start" /> : <ArrowLeft data-icon="inline-start" />}
                      Kembali
                    </Button>
                    <Button
                      type="button"
                      variant={dateStatus?.isOpen ? "default" : "ghost"}
                      disabled={!selectedTeamId || isLoadingKasus || !dateStatus?.isOpen}
                      onClick={handleSelectLomba}
                      className={cn(
                        dateStatus?.isOpen ? primaryButton : lombaSecondaryButton,
                        "h-auto min-h-11 w-auto flex-auto basis-52 text-xs tracking-wider whitespace-normal uppercase",
                        "disabled:opacity-75",
                      )}
                    >
                      {isLoadingKasus ? (
                        <>
                          <Spinner data-icon="inline-start" />
                          Memuat Kasus…
                        </>
                      ) : !dateStatus?.isOpen ? (
                        <>
                          <Lock data-icon="inline-start" />
                          Lomba tidak tersedia
                        </>
                      ) : (
                        <>
                          <span>Masuk ke Arena Ujian</span>
                          <ArrowRight data-icon="inline-end" />
                        </>
                      )}
                    </Button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Form Footer Note */}
          <div className="border-t border-[#8c6d23]/30 pt-3 text-center">
            <p className="text-[11px] text-[#e6d59c]/60">
              Pastikan mikrofon dan audio perangkat Anda telah terhubung dengan baik sebelum memulai stase interaktif.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
