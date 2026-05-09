-- AlterTable
ALTER TABLE `repair_requests`
  ADD COLUMN `paidAmount` DOUBLE NULL,
  ADD COLUMN `balanceAmount` DOUBLE NULL,
  ADD COLUMN `paymentStatus` ENUM('UNPAID', 'PARTIAL', 'PAID') NOT NULL DEFAULT 'UNPAID';

UPDATE `repair_requests`
SET
  `paidAmount` = COALESCE(`paidAmount`, 0),
  `balanceAmount` = CASE
    WHEN `actualCost` IS NULL THEN NULL
    ELSE GREATEST(`actualCost` - COALESCE(`paidAmount`, 0), 0)
  END,
  `paymentStatus` = CASE
    WHEN COALESCE(`paidAmount`, 0) <= 0 THEN 'UNPAID'
    WHEN `actualCost` IS NOT NULL AND COALESCE(`paidAmount`, 0) >= `actualCost` THEN 'PAID'
    ELSE 'PARTIAL'
  END;
