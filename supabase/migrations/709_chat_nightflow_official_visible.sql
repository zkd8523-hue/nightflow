-- Migration 709: 공식 계정(NightFlow.kr)의 와글 채팅 글을 프로덕션에 노출
-- 배경: 이 계정은 users.is_test=true(깃발 등 다른 데이터는 계속 숨겨야 함)라서
--       트리거가 chat_messages.is_test=true를 찍어 프로덕션에서 안 보였음.
-- 변경: 이 계정의 "앞으로 쓰는 글"만 is_test=false로 저장.
--       기존 row는 이미 is_test=true로 저장돼 있으므로 그대로 숨김 유지(UPDATE 없음).
-- 영향 범위: chat_messages INSERT 트리거만. users.is_test는 건드리지 않음.

CREATE OR REPLACE FUNCTION mark_chat_message_is_test()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  -- 공식 계정 NightFlow.kr: 테스트 계정이지만 채팅은 실제 노출
  IF NEW.author_id = 'a65329d2-da8a-48ad-aa96-2bf1d77ae275'::uuid THEN
    NEW.is_test := FALSE;
    RETURN NEW;
  END IF;

  NEW.is_test := COALESCE(
    (SELECT is_test FROM users WHERE id = NEW.author_id),
    FALSE
  );
  RETURN NEW;
END;
$$;

COMMENT ON FUNCTION mark_chat_message_is_test() IS
  'Migration 709: 공식 계정(NightFlow.kr) 예외. 그 외는 작성자 users.is_test 복사(324 동작 유지).';
