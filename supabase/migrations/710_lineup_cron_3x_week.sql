-- 710: 클럽 라인업 수집 주 3회(월·목·토)로 전환 — Apify 무료 플랜($5) 한도 복귀
--
-- 배경 (2026-11-23)
-- ----------------------------------------------------------------------------
-- 11/16 Apify 사용량이 $5.15/$5.00 로 한도를 넘겨, 11/17 부터 7일 연속 수집이
-- 0건이었다. 액터가 즉시 0건으로 끝나 에러로도 안 잡혔다(실행 10초, 93곳 중
-- 성공 0 · 실패 0 · 게시물 0). 로그만 보면 "정상 종료"로 보인다.
--
-- 실측 비용: 하루 $0.287 (기본 액터 4회 $0.243 + 18+ 보조 액터 1회 $0.022)
--            → 월 $8.6. Migration 684 가 전제한 월 $3.83 의 2.2배.
--
-- 두 배가 된 진짜 원인은 주기가 아니라 **대상 수**다. 683 이 32곳으로 줄여
-- $3.83 을 만들었는데, 그 뒤 신규 클럽이 기본값(lineup_collect 미지정 = 수집)
-- 으로 계속 들어와 81곳이 됐다. 큐레이션·레지스트리까지 93곳.
--
-- 조치 3가지
-- ----------------------------------------------------------------------------
-- ① 60일간 드래프트 0건인 21곳 수집 해제 (아래 UPDATE, 81 → 60곳)
-- ② 수집 주기 매일 → 주 3회 월·목·토 (이 파일, 월 31회 → 13회)
-- ③ CLUB_POST_MAX_AGE_DAYS 2 → 4 (collect-club-events/index.ts)
--    ⚠️ ②와 ③은 한 몸이다. 최대 실행 간격이 3일(월→목)인데 창이 2일이면
--    그 사이 글이 통째로 빠지고, ig_permalink 가 UNIQUE 라 영영 안 들어온다.
--    주기를 다시 바꾸면 창도 같이 바꿔야 한다.
--
-- 예상 비용: 대상 26% 감소 × 실행 13회 → 월 $2.8~3.5.
--
-- 깊이(lineup_post_limit)는 건드리지 않는다. 현재 분포는 2:57 / 3:15 / 4:4 /
-- 5:5 곳인데, 전부 5로 올리자는 안이 있었으나 2026-09-26 실측대로 "드물게
-- 올리는 계정에 깊은 limit 을 주면 빈자리를 남의 글로 채워 그것까지 청구"된다.
-- 깊이는 생산성 높은 계정만 개별로 올리는 게 맞다(Veil·Azit·Club FF 는 이미 5).

-- ① 60일 0건 계정 수집 해제.
--    이미 2026-11-23 에 직접 적용했다. 재적용해도 같은 결과(멱등).
--    다시 켜고 싶으면 해당 클럽만 lineup_collect = true 로 되돌리면 된다.
UPDATE clubs SET lineup_collect = false
WHERE instagram IN (
  '064_lounge.jeju', 'dibs_busan', 'hiphop_chain', 'glow._busan',
  'scramblejeonju', 'clubtheseoul', 'hongdae_xx', 'techno.in.hangang',
  'lionseoul', 'mad_itaewon', 'roots.daegu', 'melt_busan',
  'awesomered_omg', 'groovenspot', 'bermuda_hongdae', 'another_hiphopclub',
  'flac.seoul', 'bbcb.seoul', 'dawn_itaewon', 'macaronifunkyclub'
);

-- ② 수집 주기 — 매일 → 월·목·토
DO $$
DECLARE v_jobid BIGINT;
BEGIN
  FOR v_jobid IN SELECT jobid FROM cron.job WHERE jobname = 'collect-club-events'
  LOOP PERFORM cron.unschedule(v_jobid); END LOOP;
END $$;

SELECT cron.schedule(
  'collect-club-events',
  '0 11 * * 1,4,6', -- 월·목·토 11:00 UTC = 20:00 KST
  $$
  SELECT net.http_post(
    url := 'https://ihqztsakxczzsxfvdkpq.supabase.co/functions/v1/collect-club-events',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'service_role_key' LIMIT 1)
    ),
    body := '{}'::jsonb
  );
  $$
);

-- 적용 후 확인:
--   SELECT jobname, schedule FROM cron.job WHERE jobname = 'collect-club-events';
--   → '0 11 * * 1,4,6'
--   SELECT count(*) FROM clubs WHERE instagram IS NOT NULL AND lineup_collect IS DISTINCT FROM false;
--   → 60
