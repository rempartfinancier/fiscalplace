# Tics « écrit par une IA » — src/components/pages/*.tsx (hors portail) et src/content/common.ts

Revue en lecture seule. Aucun tutoiement trouvé (« tu/ton/tes/toi ») dans le lot. Les lignes citées sont celles du FR ; l'EN reflète presque toujours la même formule (ligne EN équivalente à traiter en même temps). Aucun chiffre inventé : là où une réécriture aurait besoin d'un chiffre, elle renvoie à la donnée source (`countries.ts`, `pricing.ts`).

## about.tsx
- :88 « Ce qui n'existait pas, c'est une version construite pour vous. » → formule « X existe, ce qui manque, c'est Y ». Réécrire : « Les demandes de remboursement de retenue à la source existent depuis des décennies, mais aucun prestataire n'en publiait le tarif ni les délais ; FiscalPlace les publie. » (vérifier que l'affirmation est factuelle avant).
- :108 (et :191) « On vous montre qui nous sommes. » → annonce creuse ; la section ne montre encore que des placeholders. Réécrire : « Ce que nous publions sur FiscalPlace : tarifs, forme juridique, siège. »
- :143 « Qui vous avez en face, juridiquement. » → fragment sans verbe. Réécrire : « Les informations légales de l'éditeur. »
- :100 « publics jusqu'au dernier euro … noir sur blanc » → locutions toutes faites ; remplacer par « publiés sur la page Tarifs, avec exemples chiffrés ».
- :155 « prix, échecs, comparaisons honnêtes — » → liste de trois + « honnêtes » (voir motif transversal).
- Placeholders visibles : :114, :118, :122 (fondateur/équipe), :137 (chiffres), :146-148 (forme juridique, SIREN, siège) ; EN :197-231.

## comparison.tsx
- :215 « Notre colonne, maintenant. Voici les situations où la délégation se justifie économiquement — pas par confort marketing. » → fragment + « Voici » + négation symétrique. Réécrire : « La délégation se justifie quand le trop-perçu dépasse le plancher de commission (voir la grille de tarifs) et que le pays exige des pièces que vous ne pouvez pas produire seul. »
- :120 « Aucune colonne ne gagne partout — c'est bien le signe qu'un comparatif est honnête » → auto-certification. Supprimer la fin : « Aucune colonne ne gagne dans tous les cas. »
- :245 (EN :392) « Encore indécis ? Demandez le chiffre. » → fragments. Réécrire : « Demandez votre chiffre avant de décider : le simulateur donne le net par pays. »
- :101/:106 « le comparatif honnête » → voir motif « honnête ».
- :167 (EN :314) placeholder « [TAUX DE SUCCÈS RÉEL … ] » visible en plein texte de tableau.

## contact.tsx
- :79 « Les lire avant d'écrire, c'est souvent gagner un aller-retour — et arriver à l'échange avec les bonnes questions. » → « La plupart… » + formule « c'est gagner ». Réécrire : « Les réponses à la plupart des premières questions figurent déjà dans ces pages : les lire avant d'écrire évite souvent un échange de messages. »
- :95 « Le comparatif honnête » (libellé de lien) → « Comparatif : faire seul, courtier ou FiscalPlace ».
- Placeholders visibles : :64, :122 (adresse du siège).

## countries.tsx / faq.tsx / resources.tsx
- countries.tsx:108, faq.tsx:329, resources.tsx:121 « Votre pays / Une question … n'est pas dans la liste ? » → négation légitime (question d'utilisateur), RAS.
- resources.tsx:107 « Des comparaisons honnêtes … y compris quand la meilleure option n'est pas nous. » → peu de fait. Réécrire : « Comparaisons chiffrées entre faire seul, passer par votre courtier et FiscalPlace, avec les cas où FiscalPlace n'est pas l'option la moins chère. »
- resources.tsx:53 « ce que ça coûte vraiment, ce qui peut mal tourner… » → liste ternaire à resserrer ; « vraiment » superflu.
- faq.tsx:159 « Non — mais un seuil de bon sens. » → remplacer « de bon sens » par le chiffre : « Non, sauf sous le seuil de {smallThreshold} de trop-perçu, où la commission plancher de {floor} absorbe l'essentiel du gain. » (variables déjà dans le fichier).
- faq.tsx:319 (EN :534) placeholder « [DATE D'OUVERTURE DES COMPTES À ANNONCER] » dans une réponse visible.
- faq.tsx : 51 tirets cadratins (le plus dense du lot) ; viser une phrase sur deux sans « — ».

## country.tsx
- :307, :310, :399, :401 « Réponse honnête : … » (4 fois, + :389 « la même réponse honnête ») → annonce creuse répétée sur les pages pays. Supprimer le préfixe et commencer par le fait : « Non, en général : ce pays ne prélève aucune retenue à la source sur les dividendes ordinaires, il n'y a donc rien à récupérer. » / « Rarement : la retenue prélevée ({rate}) correspond déjà au taux conventionnel. »

## guide.tsx
- :59, :65 « Ce guide part du principe que … » / « Non. Il part du principe … » → tournure de pré-lecture ; acceptable, mais :65 commence par « Non. » fragment. Réécrire : « Non : il suppose que vous avez déjà utilisé le simulateur et le calculateur de délais ; il ne refait pas ces calculs. »

## howItWorks.tsx
- :179 « La plupart des sites … s'arrêtent à « déposez, encaissez ». Voici la partie qu'on ne vous montre jamais — et ce que nous faisons, précisément, quand elle arrive. » → « Voici » + superlatif vague « jamais » + « précisément ». Réécrire : « Après le dépôt, l'administration instruit le dossier pendant plusieurs mois ; cette section décrit nos relances et leur calendrier. »
- :210 « Voici les fourchettes d'instruction constatées après dépôt — pas la version optimiste. » → négation symétrique + « Voici ». Réécrire : « Fourchettes d'instruction constatées par pays après dépôt (source : countries.ts). »
- :201 « le scénario le plus frustrant, et aucun prestataire honnête ne peut promettre de l'éviter » → « honnête » ; réécrire : « Plusieurs mois sans réponse arrivent ; personne ne peut garantir qu'ils soient évités. »
- :135/:203 « relances documentées », « intervalles réguliers » sans fait : donner l'intervalle réel (à lire dans le code/ops) ou reformuler sans promesse.
- 50 tirets cadratins.

## howWeGetPaid.tsx
- :104 « Voici la page que nous aurions aimé trouver chez eux » → « Voici ». Réécrire : « Cette page indique nos taux, le moment où nous facturons et ce que nous percevons des intermédiaires (rien / à vérifier avec l'équipe). » (ne pas affirmer « rien » sans source).
- :108 (EN :251) « Payés au succès. Sinon, pas payés. » → fragments. Réécrire : « Nous ne facturons la commission qu'une fois le remboursement reçu. » (à confirmer par `pricing.ts`).
- :129 « c'est ici qu'on vous le dit » → « Si le dossier n'en vaut pas la peine, le diagnostic gratuit vous le dit avant tout paiement. »
- :160 (EN :303) « Où atterrit le remboursement, honnêtement. » → « Sur quel compte arrive le remboursement. »
- :184 « Tout modèle … crée des incitations, y compris le nôtre. Voici les nôtres, et ce qui les contrebalance — jugez sur pièces. » → « Voici » + formule. Réécrire : « Notre rémunération au pourcentage nous incite à déposer les dossiers qui aboutissent ; ce qui limite le biais est le plancher de commission et le refus des dossiers perdus d'avance. »
- :227 « Conséquence honnête : » → « En pratique : ».
- :176 (EN :319) placeholder « [MODALITÉS DE CANTONNEMENT … À VALIDER JURIDIQUEMENT AVANT LANCEMENT] » visible.

## home.tsx
- :198 (EN :323) « Trois temps. Pas un de plus. » → fragments + négation. Réécrire : « Trois étapes, de l'estimation au remboursement. »
- :234 (EN :358) « Le barème est public. Le voici. » → fragments, annonce. Réécrire : « Le barème complet, avec des exemples chiffrés. »
- :265 « Notre conseil : attendez, regroupez … » → conseil personnalisé, tolérable car factuel ; sinon RAS.

## legalNotice.tsx
- :168 « Nature du service — ce que FiscalPlace est, et n'est pas » → symétrie. Réécrire : « Nature du service : FiscalPlace n'est ni cabinet d'avocats ni conseiller en investissement » (à valider juridiquement).
- :188 « complet et honnête … quatre entrées, zéro traceur » → vérifier le chiffre (4 entrées, 0 traceur) puis supprimer « honnête ».
- :147 (EN :219) placeholder N° de TVA ; :172 contient un passage conditionnel à valider.

## pricing.tsx
- :163 « la quasi-totalité des acteurs ne publie pas ses prix … » → généralisation non sourcée ; ajouter une source ou écrire « les prestataires que nous avons consultés ».
- :259 « La transparence vaut aussi dans l'autre sens » → slogan. Réécrire : « En dessous d'environ {threshold} récupérables, le plancher de {floor} déduit, il vous reste {net} : le simulateur vous le dit avant tout dépôt. »
- :303 « y compris quand la réponse honnête est « n'ouvrez pas de dossier » » → « y compris quand il conclut qu'il ne faut pas ouvrir de dossier. »
- :455 (EN) « Votre chiffre d'abord. Votre décision ensuite. » → fragments symétriques. Réécrire : « Estimez votre trop-perçu avant de décider. »
- :268 (EN :421) placeholder « [RÉGIME DE TVA À CONFIRMER…] » en tête de réponse visible.

## privacy.tsx / reviews.tsx / termsOfUse.tsx
- privacy.tsx:238 placeholder « [PRES… ] » (prestataires) ; :313 « [DPO OU RÉFÉRENT … À DÉSIGNER] » ; EN :495.
- reviews.tsx:73 « Cette page est prête … Voici d'abord les règles … » → « Voici ». Réécrire : « Aucun avis n'est encore publié. Les règles que chaque avis devra respecter figurent ci-dessous. »
- reviews.tsx:97, :113-119, EN :192-198 placeholders de témoignage (attendus, mais visibles en prod ; vérifier qu'ils ne partent pas au build).
- termsOfUse.tsx:210 placeholder « [MÉDIATEUR … À DÉSIGNER] » — obligation légale B2C, à traiter avant lancement.

## serviceItin.tsx / serviceMonitoring.tsx / serviceRecovery.tsx
- serviceItin.tsx:136 « son verdict est honnête » → « le verdict peut être que l'ITIN n'est pas nécessaire ».
- serviceMonitoring.tsx:181 « Ce que l'abonnement n'est pas » → symétrie ; « Ce que l'abonnement ne couvre pas ».
- serviceMonitoring.tsx:333 (EN) « We watch. We do not file without you. » → fragments. Réécrire : « Nous surveillons vos lignes et ne déposons rien sans votre accord. »
- serviceMonitoring.tsx:241 « Non, et ce n'est pas le but : » → négation en miroir ; « Non : le diagnostic ponctuel reste gratuit pour tous. »
- serviceRecovery.tsx:233 « Voici ce qu'il faut vraiment prévoir. » → « Délais à prévoir par pays : » + renvoi aux fourchettes.
- serviceRecovery.tsx:252 « Un prestataire qui promet tout doit vous inquiéter. Voici nos limites, écrites noir sur blanc. » → aphorisme + « Voici ». Réécrire : « Ce que nous ne garantissons pas : l'issue de l'instruction par l'administration, les délais et les dossiers prescrits. »

## serviceReliefAtSource.tsx
- :117 « Le relief at source, c'est le bon taux … rien à récupérer ensuite. » → définition en « c'est », acceptable ; supprimer « rien à récupérer ensuite » (promesse) → « le taux conventionnel appliqué au moment du versement, sans demande de remboursement ensuite. »
- :147 « Voici la réponse, pays par pays. » → « Pays où le mécanisme existe pour un particulier : » (liste issue de `countries.ts`).
- :183 « n'est pas un abonnement : c'est un jeu de documents corrects » → formule « n'est pas X : c'est Y » + « Chacun a un prix public ». Réécrire : « Le relief at source est facturé par document, au tarif de la grille publique. »
- :193 « le mécanisme le plus efficace du secteur — quand il fonctionne. Voici ses quatre limites réelles. » → superlatif non sourcé + « Voici ». Réécrire : « Le relief at source a quatre limites : » (lister).
- :251 « Ce n'est pas à nous de vous le dire » → « Nous ne recommandons aucun courtier : le choix dépend de vos frais, des marchés et du service. »
- 46 tirets cadratins.

## serviceResidenceCert.tsx / serviceW8ben.tsx / solCalculator.tsx / w8benChecker.tsx / whiteLabel.tsx / services.tsx
- serviceW8ben.tsx:195 « Le W-8BEN est simple en apparence. Voici les quatre pièges que nous voyons le plus souvent » → « en apparence » + « Voici » + « le plus souvent » (fréquence non chiffrée). Réécrire : « Quatre erreurs reviennent sur les W-8BEN : » (lister).
- w8benChecker.tsx:58 « Le formulaire est simple ; ce qui coûte cher, c'est d'oublier l'une de ces trois règles. » → formule X / « ce qui … c'est ». Réécrire : « Un W-8BEN est rejeté ou inopérant si l'une de ces trois règles n'est pas respectée : »
- solCalculator.tsx:86 « Si quelqu'un vous promet de … » → promesse en creux ; RAS si la suite est factuelle.
- serviceResidenceCert.tsx:140 « Se trompe… » (fragment avec verbe omis dans le gabarit) : relire la phrase.
- whiteLabel.tsx:206 (EN :329) « Parlons de votre cabinet. » → invitation générique ; « Décrivez votre cabinet et vos volumes : nous répondons sous {délai} » (délai à sourcer).
- services.tsx:145 « Trois situations couvrent l'essentiel des cas. Trouvez la vôtre. » → impératif court ; « Choisissez la situation qui correspond à la vôtre parmi ces trois. »

## src/content/common.ts
- :99 placeholder dans le pied de page visible sur toutes les pages : « © 2026 FiscalPlace · [DÉNOMINATION SOCIALE ET SIREN À COMPLÉTER] » (priorité 1, impact sitewide).
- Pas d'autre tic repéré.

## Motifs transversaux
1. « honnête / honnêtement / noir sur blanc / jugez sur pièces » : une quinzaine d'occurrences (country.tsx ×5, howWeGetPaid ×3, comparison ×3, resources, contact, pricing, about, serviceItin, howItWorks, legalNotice, cookies:193). Supprimer et mettre le fait.
2. « Voici … » en lede : about, comparison:215, howItWorks:179/:210, howWeGetPaid:104/:184, reviews:73, serviceRecovery:233/:252, serviceReliefAtSource:147/:193, serviceW8ben:195.
3. Fragments-slogans en titre : home:198/:234, howWeGetPaid:108, pricing:455, comparison:245, serviceMonitoring:333, about:108/:143.
4. Tirets cadratins en rafale : faq 51, howItWorks 50, serviceReliefAtSource 46, comparison 41, pricing 40, howWeGetPaid 39 (occurrences par fichier, FR + EN).
5. Placeholders visibles : about ×7 (+7 EN), comparison:167, contact:64, faq:319, howWeGetPaid:176, legalNotice:147, pricing:268, privacy:238/:313, reviews (×6), termsOfUse:210, common.ts:99 — soit environ 25 FR et autant en EN. Le plus gênant : common.ts:99 (pied de page).
