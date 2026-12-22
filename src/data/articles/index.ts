import type { Article } from "./types";
import type { Locale } from "@/lib/i18n";

/**
 * Article registry. Each article lives in its own module (one file per
 * article) and is registered here. Content agents: add your import + entry,
 * keep the array ordered by `updated` descending.
 */
import { costOfRecovery } from "./cost-of-recovery";
import { whyNoPublicPricing } from "./why-no-public-pricing";
import { rejectionReasons } from "./rejection-reasons";
import { missedDeadline } from "./missed-deadline";
import { brokerWontTellYou } from "./broker-wont-tell-you";
import { diyVsDelegate } from "./diy-vs-delegate";
import { fiscalplaceVsBroker } from "./fiscalplace-vs-broker";
import { bestCountriesFrenchResident } from "./best-countries-french-resident";
import { solRankingByCountry } from "./sol-ranking-by-country";
import { w8benExplained } from "./w8ben-explained";
import { w8benVsW8beneVsW9 } from "./w8ben-vs-w8bene-vs-w9";
import { nothingToRecover } from "./nothing-to-recover";
import { formsByCountry } from "./forms-by-country";
import { frenchSharesForeignBroker } from "./french-shares-foreign-broker";
import { etfDomicileIrelandVsUs } from "./etf-domicile-ireland-vs-us";
import { brokerTaxHandlingCompared } from "./broker-tax-handling-compared";
import { peaVsCtoForeignDividends } from "./pea-vs-cto-foreign-dividends";
import { residenceCertificateForm5000 } from "./residence-certificate-form-5000";
import { trueCostOfDoingNothing } from "./true-cost-of-doing-nothing";
import { fasterDirectiveEuWithholdingTax } from "./faster-directive-eu-withholding-tax";
import { etfSyntheticVsPhysicalReplication } from "./etf-synthetic-vs-physical-replication";
import { usReitFirptaTrap } from "./us-reit-firpta-trap";
import { w8ben2023ExpiryRenewal } from "./w8ben-2023-expiry-renewal";
import { yearEnd2026RefundDeadlines } from "./year-end-2026-refund-deadlines";
import { swissWithholdingTaxForm83 } from "./swiss-withholding-tax-form-83";
import { reliefAtSourceVsRefund } from "./relief-at-source-vs-refund";
import { germanDividendsBzstReclaim } from "./german-dividends-bzst-reclaim";
import { italianDividendsRefundPescara } from "./italian-dividends-refund-pescara";
import { buyingGuideW8benService } from "./buying-guide-w8ben-service";
import { buyingGuideResidenceCertificate } from "./buying-guide-residence-certificate";
import { buyingGuideRecoveryService } from "./buying-guide-recovery-service";
import { buyingGuideMonitoring } from "./buying-guide-monitoring";
import { buyingGuideItinService } from "./buying-guide-itin-service";
import { netRecoveryByCountry2026 } from "./net-recovery-by-country-2026";
import { w8benErrorsRealCost } from "./w8ben-errors-real-cost";
import { monitoringMissedDeadlines } from "./monitoring-missed-deadlines-case-study";
import { residenceCertificateStepByStep } from "./residence-certificate-step-by-step-france";
import { itinTimelineRejections2026 } from "./itin-timeline-rejections-2026";

export const ARTICLES: Article[] = [
  netRecoveryByCountry2026,
  w8benErrorsRealCost,
  monitoringMissedDeadlines,
  residenceCertificateStepByStep,
  itinTimelineRejections2026,
  buyingGuideW8benService,
  buyingGuideMonitoring,
  buyingGuideItinService,
  buyingGuideResidenceCertificate,
  buyingGuideRecoveryService,
  germanDividendsBzstReclaim,
  italianDividendsRefundPescara,
  reliefAtSourceVsRefund,
  swissWithholdingTaxForm83,
  yearEnd2026RefundDeadlines,
  w8ben2023ExpiryRenewal,
  usReitFirptaTrap,
  etfSyntheticVsPhysicalReplication,
  fasterDirectiveEuWithholdingTax,
  peaVsCtoForeignDividends,
  residenceCertificateForm5000,
  trueCostOfDoingNothing,
  frenchSharesForeignBroker,
  brokerWontTellYou,
  brokerTaxHandlingCompared,
  bestCountriesFrenchResident,
  formsByCountry,
  solRankingByCountry,
  nothingToRecover,
  w8benVsW8beneVsW9,
  etfDomicileIrelandVsUs,
  fiscalplaceVsBroker,
  diyVsDelegate,
  missedDeadline,
  rejectionReasons,
  costOfRecovery,
  whyNoPublicPricing,
  w8benExplained,
];

export function getArticleBySlug(locale: Locale, slug: string): Article | undefined {
  return ARTICLES.find((a) => a.slug[locale] === slug);
}
