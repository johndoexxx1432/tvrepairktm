-- Allow large JSON payloads for admin-edited page content (e.g. top bar icon metadata).
ALTER TABLE `page_content` MODIFY `content` LONGTEXT NULL;
