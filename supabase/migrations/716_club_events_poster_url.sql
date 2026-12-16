-- 공연 상세에 포스터를 보여주기 위한 컬럼.
-- 주최 측이 직접 제공해 사용 허락이 있는 포스터만 넣는다.
ALTER TABLE public.club_events ADD COLUMN IF NOT EXISTS poster_url TEXT;

UPDATE public.club_events
SET poster_url = 'https://ihqztsakxczzsxfvdkpq.supabase.co/storage/v1/object/public/lineup-posters/events/withbill-live-2026-12-18.jpg'
WHERE source_post_id = 'manual:withbill-live:2026-12-18';

UPDATE public.club_events
SET poster_url = 'https://ihqztsakxczzsxfvdkpq.supabase.co/storage/v1/object/public/lineup-posters/events/withbill-live-2026-12-19.jpg'
WHERE source_post_id = 'manual:withbill-live:2026-12-19';

NOTIFY pgrst, 'reload schema';
