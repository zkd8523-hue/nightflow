# D. 호텔 컨시어지·여행사 소개 통로

작성 2026-12-14 · 월 50건 계획 중 통로 D · 목표 월 10건

## 1. 누구를 노리나 (외부 크리틱 반영)

- **노리지 않음: 대형 글로벌 체인 호텔.** 이미 클럽 MD와 현금 리베이트로 엮여 있을 가능성이 크고, 직원의 수수료 수령·나이트클럽 추천을 금지하는 곳이 있습니다.
- **노림 1: 강남·신사·삼성 부티크 호텔과 레지던스.** 리베이트에 덜 묶여 있고, 손님이 "근처 클럽"을 자주 묻습니다.
- **노림 2: 인바운드 단체 여행사(행사·출장·인센티브 여행 담당).** 실제 손님층(4~10명, 팀모임·생일·출장)과 겹칩니다. 한 곳이 반복해서 보냅니다.
- **노림 3: 외국인 대상 게스트하우스·호스텔 중 강남권.** 단, 저예산 손님이 많아 우선순위는 가장 낮습니다.

### 첫 접촉 후보 (이름만, 운영 여부·연락처는 대표님이 확인)

| 구분 | 후보 |
|---|---|
| 부티크·중급 호텔 | Hotel Cappuccino(강남), Hotel PEYTO Gangnam, Glad Gangnam COEX Center, L7 Gangnam, Mercure Ambassador Seoul Gangnam Sodowe, Hotel Riviera Cheongdam |
| 레지던스 | Oakwood Premier COEX Center |
| 단체 여행사 | 영어권·홍콩·대만 기업 단체를 받는 서울 인바운드 여행사(행사·인센티브 담당자). 검색어 예: "Seoul DMC incentive travel", "서울 인바운드 MICE 여행사" |

## 2. 소개처가 하는 일과 받는 것

- **하는 일:** 손님에게 소개처 전용 주소를 건넵니다. 예: `nightflow.kr/r/cappuccino` (일본어는 `?l=ja`, 중국어 `?l=zh`, 대만·홍콩 `?l=zh-tw`)
- **기록:** 그 주소로 들어온 손님의 신청은 자동으로 "소개: cappuccino"로 남습니다. 주간 집계 `node scripts/foreign-channel-report.mjs`의 "D 소개" 칸과 소개처별 줄에 나옵니다.
- **받는 것 (대표님 결정):** 손님이 실제로 방문한 건만 지급합니다.
  - 안 1: 방문 1건당 ₩30,000
  - 안 2: 방문 1건당 ₩50,000
  - 안 3: 나플 중개료의 30%
- **세금:** 개인(직원)에게 주면 원천징수 3.3%와 증빙이 필요합니다. 가능하면 호텔·여행사 법인에 세금계산서로 지급하는 쪽이 깔끔합니다. 세무사 확인을 권합니다.

### 짧은 주소 만드는 규칙
- 영문 소문자·숫자·하이픈, 2~40자 (예: `peyto-samseong`, `abc-travel`)
- 등록 절차는 없습니다. 아무 이름이나 붙이면 바로 동작하고, 그 이름으로 집계됩니다.

## 3. 접촉 문구 (대표님용, 한국어)

> 안녕하세요, 외국인 손님 강남 클럽 테이블 예약을 영어로 대신 처리하는 나이트플로우(nightflow.kr)입니다.
> 손님이 "근처 클럽 테이블 잡아줄 수 있냐"고 물으실 때 저희 주소 하나만 건네주시면, 예약 확인부터 입장 안내까지 저희가 영어로 응대합니다. 손님은 클럽에서 메뉴판 가격 그대로 결제하고, 데스크에서 따로 하실 일은 없습니다.
> 손님이 실제로 다녀가시면 건당 소개비를 드립니다. 전용 주소와 데스크용 안내문 한 장을 보내드려도 될까요?

## 4. 데스크용 안내문 (영어, 한 장 · 인쇄용)

---

**Want a table at a Gangnam club tonight?**

NightFlow books club tables in Gangnam for international guests — in English.

- Clubs: Club Ace, DM SEOUL and other Gangnam clubs
- Tables from ₩550,000 (DM SEOUL) and ₩1,400,000 at most Gangnam clubs, from each club's real menu
- Nothing to pay now. You pay the club on the night, at its menu prices.
- We send your booking details in English and tell you what to expect at the door: age rule (19+ by birth year), passport, dress code

**How to book:** open the link below, pick your date and group size, and leave your email.

**nightflow.kr/r/〈소개처〉**

[QR 코드 자리]

Questions: WhatsApp +82 10-2205-1052 · maddawids@gmail.com (사이트와 같은 번호 — src/lib/foreign/contact.ts)

---

규칙 확인: 보장 표현 없음("confirmed" 대신 "booking details"), 기본 테이블을 VIP라 부르지 않음, 결제 중개 없음.

## 5. 판정 기준 (2주)

- 접촉 10곳 중 안내문을 실제로 비치하거나 주소를 쓰기로 한 곳이 몇 곳인지
- 소개 주소로 들어온 세션 수(user_events의 utm_source=concierge)
- **접기:** 10곳 중 동의 2곳 미만이거나, 2주 동안 소개 주소로 들어온 세션이 0이면 중단
