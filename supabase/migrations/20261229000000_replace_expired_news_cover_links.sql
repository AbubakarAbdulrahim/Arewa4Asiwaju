-- Replace expired external Quick Share cover links with stable local assets.
-- These local assets are maintained by the application and do not depend on
-- third-party shared-link expiry.
UPDATE public.announcements
SET
  cover_image = '/brand/tinubu-arewa.jpg',
  updated_at = now()
WHERE slug = 'national-youth-leadership-tech-summit';

UPDATE public.announcements
SET
  cover_image = '/brand/arewa-for-asiwaju-a4a.jpg',
  updated_at = now()
WHERE slug = 'a4a-student-wing';

UPDATE public.announcements
SET
  cover_image = '/brand/arewa-for-asiwaju-a4a.jpg',
  updated_at = now()
WHERE slug = 'launch-of-central-digital-portal';
