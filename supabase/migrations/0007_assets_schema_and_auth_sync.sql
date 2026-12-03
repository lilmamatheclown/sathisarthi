-- SathiSarthi — Migration 0007: Verified Local Synthetic Media Sync & Auth/Lookup Indexes
-- Forward-only, idempotent migration. Safe to run after 0006_production_hardening_complete.sql.

-- 1. Replace any expired external Google URLs or mismatched demo portraits with local copyright-free synthetic assets
UPDATE public.companions AS c
SET
  avatar = v.avatar,
  avatar_alt = v.avatar_alt
FROM (
  VALUES
    ('aanya-s', '/assets/images/aanya_jaipur_portrait.jpg', 'Synthetic editorial portrait of Aanya S. smiling over chai in a sunlit Jaipur cafe courtyard'),
    ('aarav-k', '/assets/images/aarav_jaipur_portrait.jpg', 'Synthetic editorial portrait of Aarav K. standing warmly in an autumn heritage street outside a cafe in Jaipur'),
    ('pooja-r', '/assets/images/pooja_jaipur_portrait.jpg', 'Synthetic editorial portrait of Pooja R. in bright sunlit outdoor heritage courtyard in Jaipur'),
    ('kabir-m', '/assets/images/kabir_jaipur_portrait.jpg', 'Synthetic editorial portrait of Kabir M. standing smiling outside an independent cinema bookshop'),
    ('vikram-p', '/assets/images/vikram_jaipur_portrait.jpg', 'Synthetic editorial portrait of Vikram P. reading peacefully by a bright bookstore café window'),
    ('meera-v', '/assets/images/meera_bengaluru_portrait.jpg', 'Synthetic editorial portrait of Meera V. in a leafy sunlit Bengaluru garden coffee cafe'),
    ('rohan-d', '/assets/images/rohan_delhi_portrait.jpg', 'Synthetic editorial portrait of Rohan D. on a sunlit colonial Connaught Place arcade colonnade in Delhi'),
    ('ananya-t', '/assets/images/ananya_mumbai_portrait.jpg', 'Synthetic editorial portrait of Ananya T. sipping iced coffee at a sunlit outdoor art cafe in Bandra Mumbai'),
    ('diya-n', '/assets/images/diya_pune_portrait.jpg', 'Synthetic editorial portrait of Diya N. smiling at an outdoor garden cafe table in Koregaon Park Pune'),
    ('kunal-v', '/assets/images/kunal_ahmedabad_portrait.jpg', 'Synthetic editorial portrait of Kunal V. enjoying coffee in a sunlit brick heritage cafe courtyard in Ahmedabad'),
    ('riya-lgbtq-bom', '/assets/images/riya_mumbai_lgbtq_portrait.jpg', 'Synthetic editorial portrait of Riya K. smiling at a sunlit book cafe with a subtle rainbow pin in Mumbai'),
    ('dev-lgbtq-blr', '/assets/images/dev_bengaluru_lgbtq_portrait.jpg', 'Synthetic editorial portrait of Dev A. smiling at an outdoor leafy Bengaluru cafe table with a pride bracelet'),
    ('zoya-lgbtq-del', '/assets/images/zoya_delhi_lgbtq_portrait.jpg', 'Synthetic editorial portrait of Zoya M. wearing a pastel blazer and rainbow silk neckerchief in a sunlit Delhi gallery')
) AS v(id, avatar, avatar_alt)
WHERE c.id = v.id
  AND (c.is_demo = TRUE OR c.avatar ILIKE '%lh3.googleusercontent.com%');

UPDATE public.bookings
SET companion_avatar = COALESCE(
  (SELECT c.avatar FROM public.companions c WHERE c.id = public.bookings.companion_id LIMIT 1),
  '/assets/images/aanya_jaipur_portrait.jpg'
)
WHERE companion_avatar ILIKE '%lh3.googleusercontent.com%';

UPDATE public.messages
SET landmark_image = '/assets/images/sathi-footer-bg.jpg'
WHERE landmark_image ILIKE '%lh3.googleusercontent.com%';

UPDATE public.incoming_requests
SET client_avatar = '/assets/images/user_avatar_portrait.jpg'
WHERE client_avatar ILIKE '%lh3.googleusercontent.com%';

UPDATE public.users
SET avatar = ''
WHERE avatar ILIKE '%lh3.googleusercontent.com%';

-- 2. Performance & Auth Lookup Indexes
CREATE INDEX IF NOT EXISTS idx_users_phone ON public.users (phone) WHERE is_deleted = FALSE AND phone IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_companions_owner ON public.companions (owner_user_id) WHERE owner_user_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_user_notifications_user_read ON public.user_notifications (user_id, read, created_at DESC);
