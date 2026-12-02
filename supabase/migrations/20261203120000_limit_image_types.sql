-- Every upload goes through the crop step, which re-encodes the image (JPEG by default;
-- cropImage can also produce PNG or WebP), so the bucket accepts only those three types.
update storage.buckets
set allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
where id = 'vanbase-beta';
