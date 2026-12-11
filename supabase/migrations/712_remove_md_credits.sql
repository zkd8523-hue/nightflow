-- ============================================================================
-- Migration 712: 크레딧 제도 폐지 — 매치·답장·연락처 열람·파티 합류 과금 제거
-- 날짜: 2026-12-11
-- 배경:
--   회사 수입은 파트너 중개료(월 정산)로 일원화한다(이용약관 제8조 개정, 12-18 시행).
--   크레딧은 쓸 곳 없이 충전 화면만 남아 있었고, 외국인 깃발에 MD가 답장할 때만 15크레딧이 빠졌다.
-- 하는 것:
--   1) puzzle_match_credit_cost() → 항상 0. 이걸 쓰는 start_party_consultation·invite_md_to_party·
--      share_offer_to_party(591)는 0을 빼게 되어 손대지 않아도 무료가 된다.
--   2) accept_offer: "크레딧 30 미만이면 수락 불가" 검사와 차감 제거(슬롯 감소·알림은 그대로). 431 본문 기준.
--   3) unlock_leader_contact·send_offer_message: 잔액 검사·차감 제거. 449 본문 기준.
--   4) refund_puzzle_unlocks(관리자 허위 깃발 처리): 크레딧 반환·"30 크레딧 반환" 알림 제거. 163 본문 기준.
--   5) mark_puzzle_noshow: +30 크레딧 반환 제거. 431 본문 기준.
-- 하지 않는 것:
--   - users.md_credits 컬럼, credit_payments 등 테이블은 남긴다(기록 보존, 되돌리기 쉽게).
--   - 계좌이체 크레딧 알림 트리거(480·481)는 credit_payments에 새 행이 안 생겨 돌지 않으므로 그대로.
--   - 잔액 데이터는 바꾸지 않는다. 남은 유료 잔액 환불은 운영자가 따로 처리.
-- 적용 순서: 이 마이그레이션 먼저 → 크레딧 화면 제거 코드 푸시.
-- ============================================================================

-- 1) 매치 비용 0
CREATE OR REPLACE FUNCTION puzzle_match_credit_cost(p_puzzle_id UUID)
RETURNS INTEGER
LANGUAGE sql STABLE
AS $$
  SELECT 0;
$$;

-- 2) accept_offer — 크레딧 검사·차감 제거
CREATE OR REPLACE FUNCTION accept_offer(p_offer_id UUID)
RETURNS JSONB AS $$
DECLARE
  v_offer   puzzle_offers%ROWTYPE;
  v_puzzle  puzzles%ROWTYPE;
BEGIN
  SELECT * INTO v_offer FROM puzzle_offers WHERE id = p_offer_id;
  IF v_offer.id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', '오퍼를 찾을 수 없습니다');
  END IF;

  SELECT * INTO v_puzzle FROM puzzles WHERE id = v_offer.puzzle_id FOR UPDATE;

  -- 검증
  IF v_puzzle.leader_id != auth.uid() THEN
    RETURN jsonb_build_object('success', false, 'error', '방장만 수락할 수 있습니다');
  END IF;
  IF v_offer.status != 'pending' THEN
    RETURN jsonb_build_object('success', false, 'error', '이미 처리된 오퍼입니다');
  END IF;
  IF v_puzzle.status NOT IN ('open', 'selecting') THEN
    RETURN jsonb_build_object('success', false, 'error', '이미 마감된 퍼즐입니다');
  END IF;

  UPDATE puzzle_offers
  SET status = 'accepted', updated_at = now()
  WHERE id = p_offer_id;

  UPDATE puzzle_offers
  SET status = 'expired', updated_at = now()
  WHERE puzzle_id = v_offer.puzzle_id
    AND id != p_offer_id
    AND status = 'pending';

  UPDATE users SET
    md_active_offers_count = GREATEST(md_active_offers_count - 1, 0)
  WHERE id IN (
    SELECT md_id FROM puzzle_offers
    WHERE puzzle_id = v_offer.puzzle_id
      AND id != p_offer_id
      AND status = 'expired'
  );

  INSERT INTO in_app_notifications (user_id, type, title, message)
  SELECT md_id, 'puzzle_offer_rejected', '제안 미선택', '방장이 다른 제안을 선택했습니다.'
  FROM puzzle_offers
  WHERE puzzle_id = v_offer.puzzle_id
    AND id != p_offer_id
    AND status = 'expired';

  UPDATE puzzles SET
    status = 'accepted',
    accepted_offer_id = p_offer_id
  WHERE id = v_offer.puzzle_id;

  -- 수락된 MD 슬롯 감소(과금 없음)
  UPDATE users SET
    md_active_offers_count = GREATEST(md_active_offers_count - 1, 0)
  WHERE id = v_offer.md_id;

  INSERT INTO in_app_notifications (user_id, type, title, message)
  VALUES (
    v_offer.md_id,
    'puzzle_offer_accepted',
    '제안 수락됨!',
    '방장이 회원님의 제안을 선택했습니다. 방장에게 직접 연락해 예약을 확정하세요.'
  );

  RETURN jsonb_build_object(
    'success', true,
    'kakao_open_chat_url', v_puzzle.kakao_open_chat_url,
    'leader_id', v_puzzle.leader_id
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3-1) unlock_leader_contact — 과금 없이 열람 기록만
CREATE OR REPLACE FUNCTION unlock_leader_contact(p_offer_id UUID)
RETURNS JSONB AS $$
DECLARE
  v_offer        puzzle_offers%ROWTYPE;
  v_puzzle       puzzles%ROWTYPE;
  v_md_msg_count INT;
BEGIN
  SELECT * INTO v_offer FROM puzzle_offers WHERE id = p_offer_id FOR UPDATE;
  IF v_offer.id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', '오퍼를 찾을 수 없습니다');
  END IF;
  IF auth.uid() <> v_offer.md_id THEN
    RETURN jsonb_build_object('success', false, 'error', '해당 파트너만 열람할 수 있어요');
  END IF;

  SELECT count(*) INTO v_md_msg_count FROM puzzle_offer_messages
    WHERE offer_id = p_offer_id AND sender_id = v_offer.md_id;
  IF v_offer.md_contact_unlocked_at IS NOT NULL OR v_md_msg_count > 0 OR v_offer.status <> 'pending' THEN
    RETURN jsonb_build_object('success', true, 'already', true);
  END IF;

  SELECT * INTO v_puzzle FROM puzzles WHERE id = v_offer.puzzle_id;

  IF NOT EXISTS (
    SELECT 1 FROM puzzle_offer_messages
    WHERE offer_id = p_offer_id AND sender_id = v_puzzle.leader_id
      AND content LIKE '__CONTACT__:%' AND is_deleted = false
  ) THEN
    RETURN jsonb_build_object('success', false, 'error', '열람할 연락처가 없어요');
  END IF;

  UPDATE puzzle_offers SET md_contact_unlocked_at = now() WHERE id = p_offer_id;

  RETURN jsonb_build_object('success', true, 'charged', false, 'cost', 0);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
GRANT EXECUTE ON FUNCTION unlock_leader_contact(UUID) TO authenticated;

-- 3-2) send_offer_message — MD 첫 답장 과금 제거(449 본문 그대로, 과금 블록만 뺌)
CREATE OR REPLACE FUNCTION send_offer_message(
  p_offer_id UUID,
  p_content  TEXT,
  p_media    JSONB DEFAULT '[]'::jsonb
)
RETURNS JSONB AS $$
DECLARE
  v_offer            puzzle_offers%ROWTYPE;
  v_puzzle           puzzles%ROWTYPE;
  v_is_md            BOOLEAN;
  v_is_leader        BOOLEAN;
  v_leader_msg_count INT;
  v_leader_first     BOOLEAN;
  v_active_chats     INT;
  v_msg_id           UUID;
  v_preview          TEXT;
BEGIN
  IF NOT is_offer_chat_enabled() THEN
    RETURN jsonb_build_object('success', false, 'error', '채팅이 비활성화되어 있습니다');
  END IF;

  IF COALESCE(btrim(p_content), '') = '' AND COALESCE(jsonb_array_length(p_media), 0) = 0 THEN
    RETURN jsonb_build_object('success', false, 'error', '내용을 입력해주세요');
  END IF;

  SELECT * INTO v_offer FROM puzzle_offers WHERE id = p_offer_id FOR UPDATE;
  IF v_offer.id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', '오퍼를 찾을 수 없습니다');
  END IF;
  SELECT * INTO v_puzzle FROM puzzles WHERE id = v_offer.puzzle_id;

  v_is_md     := (auth.uid() = v_offer.md_id);
  v_is_leader := (auth.uid() = v_puzzle.leader_id);
  IF NOT (v_is_md OR v_is_leader) THEN
    RETURN jsonb_build_object('success', false, 'error', '대화 참여자가 아닙니다');
  END IF;

  IF v_puzzle.status IN ('expired', 'cancelled') THEN
    RETURN jsonb_build_object('success', false, 'error', '종료된 깃발입니다');
  END IF;

  IF v_offer.status IN ('expired', 'rejected', 'withdrawn') THEN
    RETURN jsonb_build_object('success', false, 'error', '종료된 대화입니다');
  END IF;

  IF v_is_leader THEN
    SELECT NOT EXISTS(
      SELECT 1 FROM puzzle_offer_messages
      WHERE offer_id = p_offer_id AND sender_id = v_puzzle.leader_id
    ) INTO v_leader_first;

    IF v_leader_first THEN
      SELECT count(DISTINCT m.offer_id) INTO v_active_chats
      FROM puzzle_offer_messages m
      JOIN puzzle_offers o ON o.id = m.offer_id
      WHERE o.puzzle_id = v_puzzle.id
        AND m.sender_id = v_puzzle.leader_id
        AND o.status NOT IN ('rejected', 'expired', 'withdrawn');
      IF v_active_chats >= 3 THEN
        RETURN jsonb_build_object('success', false, 'error',
          '최대 3팀까지만 대화할 수 있어요. 기존 대화를 정리해 주세요');
      END IF;
      UPDATE puzzle_offers SET leader_chat_started_at = now() WHERE id = p_offer_id;
    END IF;
  END IF;

  IF v_is_md AND v_offer.status = 'pending' THEN
    SELECT count(*) INTO v_leader_msg_count FROM puzzle_offer_messages
      WHERE offer_id = p_offer_id AND sender_id = v_puzzle.leader_id;
    IF v_leader_msg_count = 0 THEN
      RETURN jsonb_build_object('success', false, 'error', '방장이 먼저 대화를 시작해야 합니다');
    END IF;
  END IF;

  INSERT INTO puzzle_offer_messages (offer_id, sender_id, content, media)
  VALUES (p_offer_id, auth.uid(), COALESCE(p_content, ''), COALESCE(p_media, '[]'::jsonb))
  RETURNING id INTO v_msg_id;

  v_preview := CASE
    WHEN p_content LIKE '__CONTACT__:dm:%'      THEN '인스타그램 연락처를 보냈어요'
    WHEN p_content LIKE '__CONTACT__:kakao:%'   THEN '카카오 오픈채팅 링크를 보냈어요'
    WHEN p_content LIKE '__CONTACT__:phone:%'   THEN '전화번호를 보냈어요'
    WHEN p_content LIKE '__CONTACT__:address:%' THEN '클럽 위치를 보냈어요'
    ELSE left(COALESCE(NULLIF(btrim(p_content), ''), '사진을 보냈어요'), 40)
  END;

  IF v_is_leader THEN
    UPDATE puzzle_offers SET leader_read_at = now() WHERE id = p_offer_id;
    PERFORM notify_user_push(
      v_offer.md_id,
      '💬 방장이 메시지를 보냈어요',
      v_preview,
      jsonb_build_object('type', 'offer_chat', 'offer_id', p_offer_id::text),
      '/messages/' || p_offer_id::text,
      'chat'
    );
  ELSE
    UPDATE puzzle_offers SET md_read_at = now() WHERE id = p_offer_id;
    PERFORM notify_user_push(
      v_puzzle.leader_id,
      '💬 MD가 답장했어요',
      v_preview,
      jsonb_build_object('type', 'offer_chat', 'offer_id', p_offer_id::text),
      '/messages/' || p_offer_id::text,
      'chat'
    );
  END IF;

  RETURN jsonb_build_object('success', true, 'message_id', v_msg_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4) refund_puzzle_unlocks — 크레딧 반환 제거(오퍼 종료·깃발 취소·대표자 차단은 그대로). 163 본문 기준.
--    반환 키(refunded_count 등)는 호출부 호환을 위해 남기되, 이제 "종료한 수락 오퍼 수"를 뜻한다.
CREATE OR REPLACE FUNCTION refund_puzzle_unlocks(p_puzzle_id UUID)
RETURNS JSONB AS $$
DECLARE
  v_puzzle puzzles%ROWTYPE;
  v_closed_count INTEGER := 0;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin') THEN
    RETURN jsonb_build_object('success', false, 'error', '권한이 없습니다');
  END IF;

  SELECT * INTO v_puzzle FROM puzzles WHERE id = p_puzzle_id FOR UPDATE;
  IF v_puzzle.id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', '깃발을 찾을 수 없습니다');
  END IF;

  -- 방문 미마킹 수락 오퍼 종료 + 파트너 알림
  WITH closed AS (
    UPDATE puzzle_offers
    SET status = 'expired', updated_at = now()
    WHERE puzzle_id = p_puzzle_id
      AND status = 'accepted'
      AND visit_marked_at IS NULL
    RETURNING id, md_id
  ),
  md_notif AS (
    INSERT INTO in_app_notifications (user_id, type, title, message, action_url)
    SELECT md_id, 'offer_withdrawn_by_admin',
      '깃발 종료 처리',
      '관리자가 허위 깃발로 판정해 매칭을 종료했습니다.',
      '/flags/' || p_puzzle_id
    FROM closed
    RETURNING 1
  )
  SELECT COUNT(*) INTO v_closed_count FROM closed;

  -- pending 오퍼 만료 + MD 슬롯 회복
  WITH expired_offers AS (
    UPDATE puzzle_offers
    SET status = 'expired', updated_at = now()
    WHERE puzzle_id = p_puzzle_id AND status = 'pending'
    RETURNING md_id
  ),
  md_decrements AS (
    SELECT md_id, COUNT(*) AS dec FROM expired_offers GROUP BY md_id
  )
  UPDATE users u
  SET md_active_offers_count = GREATEST(u.md_active_offers_count - md.dec, 0)
  FROM md_decrements md
  WHERE u.id = md.md_id;

  -- 깃발 취소 + 참여자 알림 (이미 종료된 상태가 아닐 때만)
  IF v_puzzle.status NOT IN ('cancelled', 'expired') THEN
    UPDATE puzzles SET status = 'cancelled' WHERE id = p_puzzle_id;

    INSERT INTO in_app_notifications (user_id, type, title, message, action_url)
    SELECT user_id, 'puzzle_cancelled', '깃발 취소',
      '참여하신 깃발이 관리자에 의해 취소됐습니다.',
      '/flags/' || p_puzzle_id
    FROM puzzle_members
    WHERE puzzle_id = p_puzzle_id;
  END IF;

  -- 허위 매물 게시 유저 차단
  IF v_puzzle.leader_id IS NOT NULL THEN
    UPDATE users SET is_blocked = true WHERE id = v_puzzle.leader_id;
  END IF;

  RETURN jsonb_build_object(
    'success', true,
    'refunded_count', v_closed_count,
    'v1_refunds', 0,
    'v2_refunds', v_closed_count
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5) mark_puzzle_noshow — 크레딧 반환 제거. 431 본문 기준.
CREATE OR REPLACE FUNCTION mark_puzzle_noshow(p_offer_id UUID)
RETURNS JSONB AS $$
DECLARE
  v_offer puzzle_offers%ROWTYPE;
  v_puzzle puzzles%ROWTYPE;
  v_caller UUID := auth.uid();
BEGIN
  SELECT * INTO v_offer FROM puzzle_offers WHERE id = p_offer_id FOR UPDATE;
  IF v_offer.id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', '오퍼를 찾을 수 없습니다');
  END IF;

  -- 권한: MD 본인만
  IF v_caller != v_offer.md_id THEN
    RETURN jsonb_build_object('success', false, 'error', '파트너만 마킹할 수 있습니다');
  END IF;

  IF v_offer.status != 'accepted' THEN
    RETURN jsonb_build_object('success', false, 'error', '수락된 오퍼만 마킹할 수 있습니다');
  END IF;

  IF v_offer.visit_marked_at IS NOT NULL THEN
    RETURN jsonb_build_object('success', false, 'error', '이미 마킹된 거래입니다');
  END IF;

  SELECT * INTO v_puzzle FROM puzzles WHERE id = v_offer.puzzle_id;

  UPDATE puzzle_offers
  SET visit_result = 'noshow',
      visit_marked_at = now(),
      visit_requested_by = v_caller,
      visit_requested_at = now(),
      updated_at = now()
  WHERE id = p_offer_id;

  -- 방장에게 통보: 관리자 검토 중
  INSERT INTO in_app_notifications (user_id, type, title, message, action_url)
  VALUES (
    v_puzzle.leader_id,
    'puzzle_visit_pending',
    '연락 미수신 신고',
    '파트너가 연락을 못 받았다고 표시했습니다. 관리자가 패널티를 검토합니다.',
    '/flags/' || v_puzzle.id
  );

  RETURN jsonb_build_object('success', true);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
