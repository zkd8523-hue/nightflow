-- ============================================================================
-- Migration 711: 강남 외국인 목록 고정 순서 Ace → DM SEOUL → Lion
--
-- 배경(2026-12-04 운영자 결정): 강남을 장르로 양분(EDM = Club Ace, 힙합 = DM SEOUL)하고
-- 순서는 Ace → DM → Lion, 나머지는 기존 정렬. DM은 중개료 10%(기본의 두 배)라 2번에 고정.
--
-- Ace는 이미 area_pick(Mig 670)이라 0번. pinFeatured는 pick 다음 칸부터 featured_rank를
-- 1-base 자리로 끼우므로 DM=2, Lion=3. 기존 +82=3 은 4로 한 칸 내린다(Lion과 충돌 방지).
-- 예약 폼 목록·쇼트리스트는 코드(gangnamPicks.withGangnamOrder)가 같은 순서를 건다.
-- ============================================================================

BEGIN;

UPDATE clubs SET featured_rank = 2 WHERE id = 'cc7db051-b75d-4c1f-9f95-29f7d8ce70d7';  -- DM SEOUL
UPDATE clubs SET featured_rank = 3 WHERE id = 'd2f51061-2095-4732-a999-654a1ab98905';  -- Lion Super Club
UPDATE clubs SET featured_rank = 4 WHERE id = '6a19815e-c22b-4bc5-8bb5-dd84b872a7b4';  -- +82

COMMIT;

-- 확인: SELECT name, area_pick, featured_rank FROM clubs WHERE area = '강남' AND (area_pick OR featured_rank > 0) ORDER BY featured_rank;
