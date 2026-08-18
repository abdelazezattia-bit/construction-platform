-- Nine new indirect cost categories, added after reviewing a real
-- project expense log where these were being lumped into OTHER.
ALTER TYPE "IndirectCostCategory" ADD VALUE 'TRANSPORT_FREIGHT';
ALTER TYPE "IndirectCostCategory" ADD VALUE 'BANK_CHARGES';
ALTER TYPE "IndirectCostCategory" ADD VALUE 'SECURITY_SAFETY';
ALTER TYPE "IndirectCostCategory" ADD VALUE 'TRAVEL';
ALTER TYPE "IndirectCostCategory" ADD VALUE 'GOVERNMENT_FEES';
ALTER TYPE "IndirectCostCategory" ADD VALUE 'COMMUNICATIONS';
ALTER TYPE "IndirectCostCategory" ADD VALUE 'OFFICE_SUPPLIES';
ALTER TYPE "IndirectCostCategory" ADD VALUE 'TESTING_INSPECTION';
ALTER TYPE "IndirectCostCategory" ADD VALUE 'OFFICE_SITE_EQUIPMENT';
