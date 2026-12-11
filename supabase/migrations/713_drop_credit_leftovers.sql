-- 713: 크레딧 잔재 정리 (712 후속)
-- 매일 충전 크론, 결제·계좌이체·충전 함수, 입금 확인 알림 트리거 제거.
-- 유지: users.md_credits / credit_payments (잔여분 환불 기록용),
--       puzzle_match_credit_cost (0 반환, 파티 함수가 호출), start_party_consultation.

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'recharge-md-credits-daily') THEN
    PERFORM cron.unschedule('recharge-md-credits-daily');
  END IF;
END $$;

DROP TRIGGER IF EXISTS trg_notify_md_bank_credit ON credit_payments;

DROP FUNCTION IF EXISTS notify_md_bank_credit_confirmed();
DROP FUNCTION IF EXISTS recharge_md_credits();
DROP FUNCTION IF EXISTS unlock_puzzle_contact(uuid);
DROP FUNCTION IF EXISTS confirm_credit_payment(text, text);
DROP FUNCTION IF EXISTS create_credit_payment(uuid, text, text, integer, integer);
DROP FUNCTION IF EXISTS fail_credit_payment(text, text);
DROP FUNCTION IF EXISTS create_bank_transfer_request(uuid, text, text, integer, integer, text);
