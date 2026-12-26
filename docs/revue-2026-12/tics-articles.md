# Tics d'écriture « IA » : articles et portail (lecture seule)

Périmètre : `src/data/articles/*.ts` (40 fichiers, ~21 600 lignes) et `src/components/portal/**` (13 fichiers). Comptages par regex, donc des ordres de grandeur ; aucun fait juridique n'est touché.

## Verdicts rapides
- **Tutoiement : aucun confirmé.** Les 39 résultats de la regex sont des faux positifs (« requêtes », « tes » dans un mot). À re-vérifier à la lecture si besoin.
- **Placeholders visibles : aucun.** Les 3 résultats sont « Part XXX » (commentaire) et des « points à vérifier » dans `w8ben-errors-real-cost.ts:320` et `:553`, qui sont du texte rédactionnel.
- **Portail : propre.** Seule répétition : la formule « rien n'est transmis / rien n'a été transmis » en mode démo (`portalDocuments.tsx:98,102`, `portalMessages.tsx:97`). C'est volontaire et utile.

## Motif 1. « Ce n'est pas X, c'est Y » (négation symétrique)
**~19 occurrences**, concentrées dans `broker-wont-tell-you` (4), `itin-timeline-rejections-2026` (4), `buying-guide-itin-service` (3), `fiscalplace-vs-broker` (2).
- `broker-wont-tell-you.ts:77` : « n'est pas un scandale, c'est de la structure » (et `:211`, `:247` EN, `:381` EN : la même formule quatre fois dans un seul article).
  → « Les courtiers ne cachent rien : leur modèle ne prévoit simplement pas la réconciliation fiscale internationale. »
- `itin-timeline-rejections-2026.ts:531` : « n'est pas un prestataire moins cher, c'est un envoi plus tôt et une relecture plus stricte ».
  → « Ce qui protège le plus, c'est d'envoyer tôt et de relire avec rigueur ; changer de prestataire pour un tarif plus bas y change peu. »
- Autres : `german-dividends-bzst-reclaim.ts:201` (« pas de la générosité, c'est la condition… »), `fiscalplace-vs-broker.ts:75`, `pea-vs-cto-foreign-dividends.ts:87`, `buying-guide-recovery-service.ts:588`, `itin-timeline-rejections-2026.ts:414`.

Règle : garder la formule une fois par article au maximum, reformuler les autres en affirmation directe.

## Motif 2. Annonces creuses (« Voici… », « Ce qu'il faut retenir »)
**~12 occurrences nettes** (46 résultats bruts dont une majorité de faux positifs sur « dans cet article »).
- `rejection-reasons.ts:29` : « Voici les sept motifs que les administrations fiscales étrangères opposent le plus… » (EN `:195` « Here are the seven grounds… »).
  → Entrer directement dans le premier motif, ou « Sept motifs reviennent le plus souvent : … ».
- `etf-domicile-ireland-vs-us.ts:33` (« Voici le mécanisme vérifié, et surtout : lequel… »), `etf-synthetic-vs-physical-replication.ts:28`, `broker-tax-handling-compared.ts:30`, `year-end-2026-refund-deadlines.ts:519` (h2 « Ce qu'il faut retenir avant le … »).
  → Donner le mécanisme dans la phrase au lieu d'annoncer qu'on va le donner.

## Motif 3. Conclusions en « En bref » / « In short » qui répètent l'intro
**25 articles** ont un bloc titré « En bref » / « In short » (50 occurrences FR+EN). Exemples : `year-end-2026-refund-deadlines.ts:305` et `:555`, `buying-guide-residence-certificate.ts:161` et `:633`.
Le bloc est en début d'article et reprend ce que l'introduction dit déjà. Reformuler : soit supprimer l'intro redondante, soit renommer le bloc selon son contenu (« Les trois chiffres à retenir »), soit ne garder qu'un seul des deux.

## Motif 4. Tirets cadratins en cascade (rythme répétitif)
**1 180 « — »** au total, dont 90 dans `best-countries-french-resident.ts`, 75 dans `w8ben-explained.ts`, 75 dans `broker-wont-tell-you.ts`, 74 dans `rejection-reasons.ts`, 67 dans `diy-vs-delegate.ts`. Plusieurs incises par paragraphe, souvent en fin de phrase pour poser une chute (`etf-domicile-ireland-vs-us.ts:33`, `etf-synthetic-vs-physical-replication.ts:28`).
Réécriture : remplacer environ deux tirets sur trois par un point, une virgule ou « : ». Les commentaires de code ne comptent pas (une partie des 1 180).

## Motif 5. Formules de sincérité (« honnêtement », « la vérité », « en réalité »)
**~87 résultats bruts** (« en réalité », « simplement », « honnête »), dont une vingtaine de vrais tics : `missed-deadline.ts:211` (« Here is the honest answer, straight up: … »), `rejection-reasons.ts:304` (h2 « In all honesty: a flawless file can still drag on »), `buying-guide-residence-certificate.ts:737`. Douze occurrences dans `missed-deadline.ts`, 9 dans `broker-wont-tell-you.ts`, 6 dans `why-no-public-pricing.ts`.
→ Supprimer l'adverbe et dire le fait : « Si le délai de prescription est passé, la somme n'est plus récupérable. »

## Motif 6. Ouvertures génériques
**~25 résultats bruts**, ~8 vrais : « Vous détenez Allianz, SAP, Siemens… » (`german-dividends-bzst-reclaim.ts:59`) fonctionne et est concret ; à garder. À reprendre : les « que vous soyez… » / « whether you… » dans `buying-guide-w8ben-service` et `buying-guide-itin-service` (4 chacun).

## Motif 7. Métaphores décoratives
**Quasi absentes** (1 vrai cas) : `rejection-reasons.ts:204` « the file's cornerstone » → « the document most often missing ». Aucune boussole, jungle ou labyrinthe.

## Motif 8. Gabarit identique d'un article à l'autre
Les « buying-guide-* » répètent le même squelette (intro en « Vous… », bloc « En bref », **gras terminé par un point** en début de puce, section « Risques et limites » finale) : `buying-guide-monitoring.ts` (58 puces à gras), `buying-guide-recovery-service.ts` (54), `buying-guide-itin-service.ts` (52). Rythme monotone : varier la forme d'au moins une puce sur trois, et supprimer les gras sur les puces courtes.
Les fragments sans verbe en rafale (« Aucun courrier, aucune ligne sur votre relevé. ») sont rares ; seul exemple net : `year-end-2026-refund-deadlines.ts:310` (EN `:560`), acceptable car utile.

## Top 10 des articles les plus touchés (motifs 1 à 5 cumulés, estimation)
1. `broker-wont-tell-you.ts` : négation ×4, 75 tirets, 9 « en réalité/honnête »
2. `itin-timeline-rejections-2026.ts` : négation ×4, annonces ×3
3. `buying-guide-itin-service.ts` : négation ×3, annonces ×3, « que vous soyez » ×4
4. `rejection-reasons.ts` : annonce « Voici », « In all honesty », cornerstone, 74 tirets
5. `missed-deadline.ts` : 12 formules de sincérité
6. `etf-domicile-ireland-vs-us.ts` : annonce « Voici », tirets en chute
7. `etf-synthetic-vs-physical-replication.ts` : annonce, « not just », tirets
8. `buying-guide-recovery-service.ts` : négation, gabarit à puces, 54 puces à gras
9. `fiscalplace-vs-broker.ts` : négation ×2
10. `why-no-public-pricing.ts` : « not just a sales ritual », 6 formules de sincérité

(Suivent : `broker-tax-handling-compared`, `buying-guide-monitoring`, `year-end-2026-refund-deadlines`, `buying-guide-residence-certificate`.)

## Limites
Détection par regex sans lecture intégrale ; les chiffres bruts incluent des commentaires de code et des faux positifs. Aucune réécriture appliquée.
