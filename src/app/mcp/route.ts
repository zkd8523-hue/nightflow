// ChatGPT 앱(MCP 서버) — POST /mcp (2026-12-14)
// ChatGPT가 Lion 영어 페이지를 꾸준히 인용해 신청까지 오는 게 가장 전환 높은 통로였다(10/16~11/19 10명 중 4명).
// 링크 인용을 기다리지 않고 ChatGPT 대화 안에서 클럽 찾기 → 가격 → 예약 요청까지 끝내게 한다.
//
// 도구 3개, 화면(위젯) 없음, 로그인 없음(공개). 무상태(stateless) — 요청마다 서버·전송을 새로 만든다(OpenAI 퀵스타트 방식).
//   search_clubs  : 예약 가능한 서울 클럽 + 테이블 최소 금액(실제 메뉴판 기준, tablePricing.ts 단일 소스)
//   get_club      : 클럽 하나의 가격·영업일·페이지 링크
//   request_table : 폼과 같은 foreign_requests INSERT(예산만 고른 요청 = md_recommend). 운영자 푸시·자동 배정·손님 메일은
//                   기존 INSERT 트리거(455·703·691)가 그대로 처리한다. 같은 연락처 24시간 1건 제한(489)도 그대로.
// 지키는 것: 보장 표현 X("확정" 대신 접수·예약 내용 안내), VIP 표현 X, 개인정보는 이름·이메일·메모만(심사 기준 4.2 최소 수집).
// 유입 추적: utm_source=chatgpt_app, utm_medium=mcp, landing_path=/mcp

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";
import { fetchRealTablePrices } from "@/components/foreign/RealTablePrices";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatWon } from "@/lib/clubs/tablePricing";
import { isClubOpenOn } from "@/lib/utils/clubOpenDays";

export const dynamic = "force-dynamic";

const SITE = "https://nightflow.kr";
// 예약 가능 지역 = RealTablePrices의 SEOUL_AREAS(압구정·청담 클럽은 강남으로 묶여 있다)
const AREAS = { gangnam: "강남", hongdae: "홍대", itaewon: "이태원" } as const;
type AreaKey = keyof typeof AREAS;

type Row = Awaited<ReturnType<typeof fetchRealTablePrices>>[number];

const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** clubs.open_dows — 비어 있으면(null) 영업 요일 미입력 = 매일로 본다(isClubOpenOn과 같은 규칙). */
async function fetchOpenDows(ids: string[]): Promise<Map<string, number[] | null>> {
  if (ids.length === 0) return new Map();
  const { data } = await createAdminClient().from("clubs").select("id, open_dows").in("id", ids);
  return new Map((data ?? []).map((c) => [c.id as string, (c.open_dows as number[] | null) ?? null]));
}

function clubOut(r: Row, groupSize?: number, openDows?: number[] | null) {
  return {
    club_id: r.id,
    name: r.name,
    area: r.areaLabel,
    table_minimum_krw: r.from,
    table_minimum: formatWon(r.from),
    per_person_krw: groupSize ? Math.round(r.from / groupSize / 1000) * 1000 : null,
    cheapest_menu_item: r.cheapest ? { name: r.cheapest.name, contents: r.cheapest.description, price_krw: r.cheapest.price } : null,
    page_url: r.href ? `${SITE}${r.href}` : null,
    booking_form_url: `${SITE}${r.bookHref}&utm_source=chatgpt_app&utm_medium=mcp`,
    open_nights: openDows && openDows.length ? openDows.map((d) => DOW[d]).filter(Boolean) : null,
  };
}

/** 영업일(KST, 새벽 6시 경계) */
function todayKst(): string {
  return new Date(Date.now() + (9 - 6) * 3600_000).toISOString().slice(0, 10);
}

const HOW_IT_WORKS =
  "How NightFlow works: a club table is booked against a minimum spend for the whole group, filled with items from the club's own menu. " +
  "You pay the club directly at the venue (card or cash). No deposit, no NightFlow fee to the guest. " +
  "After a request, NightFlow checks with the club and emails the table and final price in writing before the night. Everyone must be 19+ with a physical passport.";

function buildServer() {
  const server = new McpServer({ name: "nightflow", version: "1.0.0" });

  server.registerTool(
    "search_clubs",
    {
      title: "Find bookable Seoul clubs",
      description:
        "List Seoul nightclubs that NightFlow can book a table at, with each club's real table minimum spend in Korean won (from the club's own menu). Use when someone asks about booking a club table in Seoul (Gangnam incl. Apgujeong/Cheongdam, Hongdae, Itaewon).",
      inputSchema: {
        area: z.enum(["gangnam", "hongdae", "itaewon"]).optional().describe("Seoul district (Apgujeong and Cheongdam clubs are under gangnam). Omit for all."),
        group_size: z.number().int().min(1).max(40).optional().describe("Number of people, to show the price per person."),
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().describe("Night of the visit, YYYY-MM-DD (Korea time). If given, clubs closed that night are left out."),
      },
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false, idempotentHint: true },
    },
    async ({ area, group_size, date }) => {
      const rows = (await fetchRealTablePrices("en")).filter((r) => !area || r.area === AREAS[area as AreaKey]);
      const dows = await fetchOpenDows(rows.map((r) => r.id));
      const list = rows
        .filter((r) => !date || isClubOpenOn(dows.get(r.id) ?? null, date))
        .map((r) => clubOut(r, group_size, dows.get(r.id)));
      const note = date
        ? `Clubs closed on ${date} are already left out.`
        : "open_nights lists the nights each club opens (null = not listed). Pass date to leave out clubs closed that night.";
      return {
        content: [{ type: "text", text: `${list.length} bookable clubs${area ? ` in ${area}` : ""}${date ? ` open on ${date}` : ""}. ${note} ${HOW_IT_WORKS}` }],
        structuredContent: { clubs: list, how_it_works: HOW_IT_WORKS },
      };
    },
  );

  server.registerTool(
    "get_club",
    {
      title: "Club table price and details",
      description: "Get one bookable Seoul club's table minimum spend, cheapest menu item, open nights and page link. Pass the club_id from search_clubs or the club's name.",
      inputSchema: {
        club: z.string().min(1).describe("club_id from search_clubs, or the club name (e.g. 'Lion Super Club')."),
        group_size: z.number().int().min(1).max(40).optional(),
      },
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false, idempotentHint: true },
    },
    async ({ club, group_size }) => {
      const rows = await fetchRealTablePrices("en");
      const key = club.trim().toLowerCase();
      const r = rows.find((x) => x.id === club.trim()) ?? rows.find((x) => x.name.toLowerCase() === key) ?? rows.find((x) => x.name.toLowerCase().includes(key));
      if (!r) {
        return {
          content: [{ type: "text", text: `NightFlow can't book "${club}". Use search_clubs to see the clubs it can book.` }],
          structuredContent: { found: false },
        };
      }
      const openDows = (await fetchOpenDows([r.id])).get(r.id) ?? null;
      const open = (openDows ?? []).map((d) => DOW[d]).filter(Boolean);
      const out = { found: true, ...clubOut(r, group_size, openDows) };
      return {
        content: [{ type: "text", text: `${r.name} (${r.areaLabel}): table minimum ${formatWon(r.from)}${open.length ? `, open ${open.join(", ")}` : ""}. ${HOW_IT_WORKS}` }],
        structuredContent: out,
      };
    },
  );

  server.registerTool(
    "request_table",
    {
      title: "Send a table request",
      description:
        "Send a table request to NightFlow for one club and night. Only call after the user has confirmed the club, date, group size, budget, their name and email. " +
        "NightFlow then checks with the club and emails the table and final price before the night. Nothing is charged.",
      inputSchema: {
        club_id: z.string().uuid().describe("club_id from search_clubs"),
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).describe("Night of the visit, YYYY-MM-DD (Korea time)."),
        group_size: z.number().int().min(1).max(40),
        budget_krw: z.number().int().positive().describe("Total table budget in won for the whole group. Must be at least the club's table minimum."),
        name: z.string().min(1).max(80).describe("Name for the booking (as on passport)."),
        email: z.string().email().max(200).describe("Email where NightFlow sends the booking details."),
        notes: z.string().max(500).optional().describe("Occasion or requests, e.g. birthday, arrival time."),
      },
      annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true, idempotentHint: false },
    },
    async ({ club_id, date, group_size, budget_krw, name, email, notes }) => {
      const fail = (text: string, code: string) => ({ content: [{ type: "text" as const, text }], structuredContent: { ok: false, error: code }, isError: true });

      const rows = await fetchRealTablePrices("en");
      const r = rows.find((x) => x.id === club_id);
      if (!r) return fail("NightFlow can't book that club. Use search_clubs to pick one.", "club_not_bookable");
      if (date < todayKst()) return fail("That date has passed. Pick tonight or a later night.", "date_past");
      if (budget_krw < r.from) return fail(`${r.name} needs at least ${formatWon(r.from)} for a table. Ask the user to raise the budget or pick another club.`, "under_minimum");

      const sb = createAdminClient();
      const { data: c } = await sb.from("clubs").select("open_dows").eq("id", club_id).maybeSingle();
      if (!isClubOpenOn((c?.open_dows as number[] | null) ?? null, date)) return fail(`${r.name} is closed on ${date}. Pick another night.`, "club_closed");

      const id = crypto.randomUUID();
      const { error } = await sb.from("foreign_requests").insert({
        id,
        user_id: null,
        lang: "en",
        area: r.area,
        event_date: date,
        group_size,
        budget: budget_krw,
        selected_menu: { items: [], md_recommend: { budget: budget_krw } },
        selected_menu_total: budget_krw,
        club_ids: [club_id],
        guest_name: name.trim(),
        contact_type: "email",
        contact_value: email.trim(),
        backup_email: null,
        notes: notes?.trim() || null,
        utm_source: "chatgpt_app",
        utm_medium: "mcp",
        utm_campaign: null,
        landing_path: "/mcp",
      });
      if (error) {
        if ((error.message || "").includes("duplicate_foreign_request_within_24h")) {
          return fail("NightFlow already has a request from this email in the last 24 hours. It will reply to that one.", "duplicate");
        }
        console.error("[mcp] request_table insert 실패", error);
        return fail("The request didn't go through. Please try again, or use the booking form link.", "insert_failed");
      }
      const ref = `NF-${id.slice(0, 6).toUpperCase()}`;
      const text =
        `Request ${ref} received for ${r.name} on ${date}, ${group_size} people, budget ${formatWon(budget_krw)}. ` +
        `NightFlow will check with the club and email ${email.trim()} with the table and final price before the night. Nothing is charged now; the group pays the club at the venue.`;
      return { content: [{ type: "text", text }], structuredContent: { ok: true, ref, club: r.name, date, group_size, budget_krw } };
    },
  );

  return server;
}

async function handle(req: Request) {
  const server = buildServer();
  const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  await server.connect(transport);
  return transport.handleRequest(req);
}

export async function POST(req: Request) {
  return handle(req);
}

export async function GET(req: Request) {
  return handle(req);
}

export async function DELETE(req: Request) {
  return handle(req);
}
