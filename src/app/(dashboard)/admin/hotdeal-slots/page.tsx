import { redirect } from "next/navigation";
import { headers } from "next/headers";
import Link from "next/link";
import { ChevronLeft, CalendarCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { AdminHotdealSlotManager } from "@/components/admin/AdminHotdealSlotManager";
import type { ClubRow, PartnerMd, SlotRow } from "@/components/admin/AdminHotdealSlotManager";

export const dynamic = "force-dynamic";

// KST 기준 이번 주 월요일(YYYY-MM-DD)
function getKstThisMonday(): string {
  const kstNow = new Date(Date.now() + 9 * 60 * 60 * 1000);
  const dow = kstNow.getUTCDay(); // 0=일~6=토
  const daysFromMonday = dow === 0 ? 6 : dow - 1;
  const monday = new Date(kstNow);
  monday.setUTCDate(kstNow.getUTCDate() - daysFromMonday);
  return monday.toISOString().slice(0, 10);
}

function addDays(iso: string, days: number): string {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

interface RawPartner {
  md_id: string;
  user: {
    id: string;
    name: string | null;
    display_name: string | null;
    instagram: string | null;
    last_seen_at: string | null;
  } | null;
}

interface RawClub {
  id: string;
  name: string;
  area: string | null;
  partners: RawPartner[] | null;
}

export default async function AdminHotdealSlotsPage({
  searchParams,
}: {
  searchParams: Promise<{ week?: string }>;
}) {
  const supabase = await createClient();

  // 미들웨어가 auth + role 체크를 완료하고 헤더로 전달
  const headersList = await headers();
  const userId = headersList.get("x-user-id");

  if (!userId) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect("/login");
    const { data: ud } = await supabase.from("users").select("role").eq("id", user.id).single();
    if (ud?.role !== "admin") redirect("/");
  }

  const thisMonday = getKstThisMonday();
  const weekOptions = [thisMonday, addDays(thisMonday, 7), addDays(thisMonday, 14)];
  const params = await searchParams;
  const selectedWeek = weekOptions.includes(params.week ?? "")
    ? (params.week as string)
    : thisMonday;

  // 클럽 + 파트너 MD 동시 조회 (삭제 클럽 제외)
  const { data: clubsRaw } = await supabase
    .from("clubs")
    .select(
      "id, name, area, partners:club_partners(md_id, user:users!club_partners_md_id_fkey(id, name, display_name, instagram, last_seen_at))"
    )
    .is("deleted_at", null)
    .order("area", { ascending: true })
    .order("name", { ascending: true });

  // 선택 주차의 기존 슬롯 조회
  const { data: slotsRaw } = await supabase
    .from("weekly_hotdeal_slots")
    .select(
      "id, club_id, md_id, week_start, md:users!weekly_hotdeal_slots_md_id_fkey(id, name, display_name, instagram)"
    )
    .eq("week_start", selectedWeek);

  const pickName = (
    name?: string | null,
    displayName?: string | null,
  ) => (name && name.trim()) || (displayName && displayName.trim()) || "이름없음";

  // 클럽별 파트너 MD 목록 정리 (중복 제거)
  // Supabase 조인 타입이 user/md를 배열로 추론하므로 unknown 경유 캐스팅
  const clubs: ClubRow[] = ((clubsRaw ?? []) as unknown as RawClub[]).map((c) => {
    const seen = new Set<string>();
    const partners: PartnerMd[] = [];
    for (const p of c.partners ?? []) {
      if (!p.user || seen.has(p.md_id)) continue;
      seen.add(p.md_id);
      partners.push({
        id: p.user.id,
        name: pickName(p.user.name, p.user.display_name),
        instagram: p.user.instagram,
        lastSeenAt: p.user.last_seen_at,
      });
    }
    // 최근 접속순 정렬 (접속 기록 없는 MD는 맨 뒤) — 맨 앞이 일괄 자동 배정 대상
    partners.sort((a, b) => (b.lastSeenAt ?? "").localeCompare(a.lastSeenAt ?? ""));
    return { id: c.id, name: c.name, area: c.area, partners };
  });

  // 파트너 MD가 있는 클럽 우선 정렬 (배정 가능한 클럽을 위로).
  // 동순위는 안정 정렬로 DB의 area→name 순서가 보존됨.
  clubs.sort((a, b) => (b.partners.length > 0 ? 1 : 0) - (a.partners.length > 0 ? 1 : 0));

  type RawSlot = {
    id: string;
    club_id: string;
    md_id: string | null;
    md: { id: string; name: string | null; display_name: string | null; instagram: string | null } | null;
  };
  const slots: SlotRow[] = ((slotsRaw ?? []) as unknown as RawSlot[]).map((s) => ({
    id: s.id,
    club_id: s.club_id,
    md_id: s.md_id,
    md_name: s.md ? pickName(s.md.name, s.md.display_name) : null,
    md_instagram: s.md?.instagram ?? null,
  }));

  const slotByClub: Record<string, SlotRow> = {};
  for (const s of slots) slotByClub[s.club_id] = s;

  const weekLabel = (w: string) => {
    const idx = weekOptions.indexOf(w);
    const suffix = idx === 0 ? "이번 주" : idx === 1 ? "다음 주" : idx === 2 ? "다다음 주" : "";
    return `${w}${suffix ? ` (${suffix})` : ""}`;
  };

  return (
    <div className="min-h-screen bg-background text-foreground pt-12 pb-24">
      <div className="max-w-5xl mx-auto px-6 space-y-8">
        <header className="space-y-2">
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="w-10 h-10 rounded-full bg-card flex items-center justify-center border border-border hover:border-border transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-muted-foreground" />
            </Link>
            <div className="flex items-center gap-2 text-muted-foreground font-bold uppercase tracking-widest text-[11px]">
              <CalendarCheck className="w-3.5 h-3.5" />
              Guest Sign Assign
            </div>
          </div>
          <h1 className="text-4xl font-black tracking-tighter">게스트 간판 배정</h1>
          <p className="text-muted-foreground font-medium">
            클럽별 담당 파트너를 미리 배정해요. 빈 슬롯은 그대로 두면 파트너가 선착순으로 차지할 수 있어요.
          </p>
        </header>

        <AdminHotdealSlotManager
          clubs={clubs}
          slotByClub={slotByClub}
          selectedWeek={selectedWeek}
          weekOptions={weekOptions.map((w) => ({ value: w, label: weekLabel(w) }))}
        />
      </div>
    </div>
  );
}
