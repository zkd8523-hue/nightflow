-- ============================================================================
-- Migration 715: 손님 리뷰(booking_reviews) 도착 시 관리자 푸시
--
-- 배경(2026-12-15): 손님 리뷰가 클럽 상세·홈 패널에 "바로" 공개된다(코드 0132d82a).
--   욕설은 화면에서 자동 가림이지만, 그 밖에 내려야 할 리뷰를 운영자가 바로 알아야 한다.
-- 새 리뷰(INSERT)일 때만 보낸다 — 손님이 같은 리뷰를 고쳐 쓰는 UPDATE(upsert)는 제외.
-- notify_admins_push(Mig 311): vault 인증 없으면 조용히 스킵, 실패도 호출자에 전파 X.
--   여기서도 한 번 더 감싸서 푸시 문제로 리뷰 저장이 롤백되는 일이 절대 없게 한다.
-- ============================================================================

CREATE OR REPLACE FUNCTION notify_admins_booking_review()
RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_club TEXT;
  v_body TEXT;
BEGIN
  BEGIN
    SELECT COALESCE(NULLIF(trim(name_en), ''), name) INTO v_club FROM clubs WHERE id = NEW.club_id;

    v_body := repeat('★', NEW.rating) || COALESCE(' · ' || v_club, '');
    IF NEW.comment IS NOT NULL AND trim(NEW.comment) <> '' THEN
      v_body := v_body || ' · ' || left(regexp_replace(trim(NEW.comment), '\s+', ' ', 'g'), 80);
    END IF;

    PERFORM notify_admins_push(
      '⭐ 새 손님 리뷰',
      v_body,
      jsonb_build_object('type', 'booking_review', 'id', NEW.id::text, 'url', '/admin')
    );
  EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'notify_admins_booking_review failed: %', SQLERRM;
  END;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS booking_review_admin_push ON booking_reviews;
CREATE TRIGGER booking_review_admin_push
  AFTER INSERT ON booking_reviews
  FOR EACH ROW EXECUTE FUNCTION notify_admins_booking_review();
