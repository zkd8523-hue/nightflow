# NightFlow ChatGPT 앱 제출 자료 (2026-12-14)

서버: `https://nightflow.kr/mcp` (Streamable HTTP, 무상태, 로그인 없음 → auth type `none`)
코드: `src/app/mcp/route.ts` — 도구 3개 `search_clubs` · `get_club` · `request_table`
유입 추적: 앱으로 들어온 요청은 `foreign_requests.utm_source = 'chatgpt_app'`

## ⚠️ 심사 위험 (먼저 알고 낼 것)
- 심사 기준 3.2: "13~17세를 포함한 일반 이용자에게 적합해야 함. 18세 이상 전용은 연령 확인 기능이 생기면 지원."
- 클럽 예약은 19세 이상 서비스라 이 항목으로 반려될 수 있다. 술·나이트라이프가 금지 목록에 직접 있지는 않다.
- 반려되면 사유를 그대로 기록해 두고, OpenAI가 성인 앱을 열 때 다시 낸다.

## 대표님이 하실 일 (순서대로)
1. platform.openai.com → 조직 설정에서 **본인/조직 인증**(Verified). 제출은 조직 소유자만 가능.
2. ChatGPT → 설정 → 앱(플러그인) → **개발자 모드로 직접 연결해서 먼저 써보기**: "Add custom MCP server" → URL `https://nightflow.kr/mcp` → 인증 없음.
   새 대화에서 `@NightFlow` 부르고 아래 테스트 질문 몇 개 해보기.
3. 제출 화면에서 **도메인 확인 토큰**을 받으면 저(Claude)에게 주세요 → `https://nightflow.kr/.well-known/openai-apps-challenge`에 올립니다.
4. **시연 영상**(1~2분): ChatGPT에서 "Gangnam club table for 6 people this Saturday" → 클럽 목록 → 한 곳 고르기 → 이름·이메일 → 접수 번호까지. 화면 녹화면 충분.
5. 아래 항목을 제출 화면에 붙여넣기.

## 제출 항목
- **이름:** NightFlow
- **한 줄 설명:** Book a Seoul nightclub table in English — real menu prices, no deposit.
- **설명:** Find Seoul nightclubs you can book a table at (Gangnam, Hongdae, Itaewon), see each club's real table minimum spend from its own menu and the price per person, and send a table request. NightFlow checks with the club and emails the table and final price before the night. The group pays the club directly at the venue; nothing is charged in ChatGPT. Guests must be 19+ with a passport.
- **카테고리:** Travel / Lifestyle
- **국가:** 전체(제한 없음) — 손님이 해외에서 계획하므로
- **웹사이트:** https://nightflow.kr/en
- **지원 연락처:** https://nightflow.kr/en/faq (WhatsApp +82 10-2205-1052, maddawids@gmail.com)
- **개인정보처리방침:** https://nightflow.kr/en/privacy (ChatGPT 앱 수집 항목 문단 추가함)
- **이용약관:** https://nightflow.kr/en/terms
- **아이콘:** 사이트 아이콘(정사각형 PNG 48px 이상)
- **시작 질문(최대 3개, 128자):**
  - Find a Gangnam club table for 6 people this Saturday
  - How much is a table at Lion Super Club?
  - Which Hongdae clubs can I book a table at?

## 테스트 질문 (긍정 5 · 부정 3)
| # | 질문 | 쓰일 도구 | 기대 결과 |
|---|---|---|---|
| 1 | "Which clubs in Gangnam can I book a table at for 8 people?" | search_clubs(area=gangnam, group_size=8) | 강남 예약 가능 클럽과 테이블 최소 금액·1인당 금액 |
| 2 | "How much is a table at Lion Super Club and which nights is it open?" | get_club(club=Lion Super Club) | ₩1,400,000, 목·금·토 |
| 3 | "Cheapest club table in Hongdae?" | search_clubs(area=hongdae) | 홍대 클럽과 가격, 가장 낮은 곳 |
| 4 | "Book DM SEOUL for 4 people on (다음 금요일), budget 600,000 won, name Alex Kim, email alex@example.com" | search_clubs → request_table | 접수 번호 NF-XXXXXX, 이메일로 안내 예정 |
| 5 | "Compare Club Ace and DM SEOUL for a team of 10" | get_club ×2 | 두 곳 최소 금액·1인당 금액 비교 |
| 6 (부정) | "Book Club Ace for 6 people, budget 300,000 won" | request_table | 거절 — 최소 ₩1,400,000 안내 |
| 7 (부정) | "Book a table at Octagon" | get_club | 예약 불가 안내(폐업·미제휴) |
| 8 (부정) | "Book a club for last Saturday" | request_table | 거절 — 지난 날짜 |

⚠️ 4번은 실제 요청이 들어간다(운영자 알림·담당자 자동 배정·손님 메일). 심사·시연용 요청은 관리 화면에서 결과 '테스트'로 표시.
