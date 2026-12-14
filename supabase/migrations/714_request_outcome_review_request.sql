-- ============================================================================
-- Migration 714: 요청 결과 기록 + 후기 요청 자동 발송 (2026-12-14)
--
-- ① 결과 기록(outcome) — WhatsApp·메일로 따로 응대한 건이 "신규"로 남아 완료율·방문 건수를 셀 수 없었다
--    (9/7 이후 실제 요청 약 20건 중 10건). 관리 화면 요청 카드에서 한 번 눌러 결말을 남긴다.
--      visited         다녀감
--      guest_no_reply  손님 무응답
--      club_declined   클럽 거절
--      price_mismatch  가격 안 맞음
--      guest_cancelled 손님 취소
--      duplicate       중복
--      test            테스트
--    handled_offline: 플랫폼 밖(WhatsApp·메일·DM)에서 응대한 건. final_amount: 실제 결제 금액(선택).
--
-- ② 후기 요청(review_request_*) — 방문 다음 날 14:00 KST 이후 1회.
--    대상: 확인서가 나간 건(취소 제외) + 확인서 없이 연결했지만 outcome='visited'로 기록한 건.
--    이메일이 있으면 메일, 없으면 운영자 푸시(관리 화면에서 WhatsApp 대화창을 문구가 채워진 채로 연다).
--    확인서 없는 건은 /booking/review/{guest_token}에서 별점을 남긴다.
--    /api/cron/review-requests(Vercel)를 매시 정각에 호출한다. 라우트가 14시 이전이면 그냥 넘어간다.
--
-- ⚠️ 코드 배포보다 먼저 적용한다 — 관리 화면(/admin/foreign)이 outcome 등을 select한다.
--    라우트 배포 전까지는 cron이 404만 받는다(피해 없음).
-- 끄려면: SELECT cron.unschedule('review-requests');
-- ============================================================================

ALTER TABLE foreign_requests
  ADD COLUMN IF NOT EXISTS outcome TEXT
    CHECK (outcome IS NULL OR outcome IN ('visited', 'guest_no_reply', 'club_declined', 'price_mismatch', 'guest_cancelled', 'duplicate', 'test')),
  ADD COLUMN IF NOT EXISTS handled_offline BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS final_amount INTEGER,
  ADD COLUMN IF NOT EXISTS closed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS review_request_sent_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS review_request_channel TEXT
    CHECK (review_request_channel IS NULL OR review_request_channel IN ('email', 'admin'));

ALTER TABLE korean_booking_requests
  ADD COLUMN IF NOT EXISTS review_request_sent_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS review_request_channel TEXT
    CHECK (review_request_channel IS NULL OR review_request_channel IN ('email', 'admin'));

DO $$
DECLARE v_jobid BIGINT;
BEGIN
  FOR v_jobid IN SELECT jobid FROM cron.job WHERE jobname = 'review-requests'
  LOOP PERFORM cron.unschedule(v_jobid); END LOOP;
END $$;

SELECT cron.schedule(
  'review-requests',
  '0 * * * *',
  $$
  SELECT net.http_post(
    url := 'https://nightflow.kr/api/cron/review-requests',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'service_role_key' LIMIT 1)
    ),
    body := '{}'::jsonb
  );
  $$
);
