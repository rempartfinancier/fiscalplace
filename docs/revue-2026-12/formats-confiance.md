# Revue 2026-12 : formats, confiance, invitation à poser une question

Revue en lecture seule du 2026-12-25 (branche `main`, commit `bdead80`). Fichiers lus : `docs/CONVENTIONS.md`, `src/components/pages/{home,services,pricing,about,reviews,security,contact,howItWorks,faq,article,country,legalNotice}.tsx`, `src/components/site/{Header,Footer,ContactForm,LeadCapture,LeadCaptureButton}.tsx`, `src/content/common.ts`, `src/app/globals.css`.

Garde-fou appliqué partout (CONVENTIONS §5) : aucune identité, aucun chiffre, aucun avis n'est proposé ici s'il n'existe pas déjà dans le dépôt ou s'il ne vient pas d'Alexandre. Toute la microcopie suggérée vouvoie le lecteur.

---

## 1. Constat d'ensemble

Le fond est solide : barème public, cas où il ne faut pas déposer, délais réels, registre des pays branché sur `countries.ts`. Sur la forme, trois problèmes reviennent.

1. **Un seul gabarit pour tout le site.** Chaque page enchaîne le même motif : kicker mono en capitales, H1 en Besley, lede gris, grille de 3 `Card`, FAQ, puis un CTA final centré « Calculer mon trop-perçu » avec `TrustLine`. C'est le cas sur home, services, pricing, howItWorks, faq, reviews, article et country. Les cartes sont interchangeables : on pourrait passer celles de « Notre angle » (about) dans « Notre camp » (home) sans que le lecteur s'en aperçoive, et elles disent d'ailleurs presque la même chose.
2. **La machine parle à la place des personnes.** Les sujets des phrases sont « le pipeline », « le système », « l'automatisation », « notre chaîne de traitement automatisée ». Aucune personne n'est nommée, alors que le dépôt connaît déjà une identité réelle et publique : `legalNotice.tsx` cite EXP Capital (SASU, RCS Versailles 987 986 247, siège à Viroflay, ORIAS 25005915) et Alexandre Pollet comme directeur de la publication. Pendant ce temps, `about.tsx`, `contact.tsx` et le pied de page affichent encore `[SIREN À COMPLÉTER]`, `[SIÈGE SOCIAL À COMPLÉTER]` et `[DÉNOMINATION SOCIALE ET SIREN À COMPLÉTER]`. Le site contredit donc ses propres mentions légales.
3. **On ne peut pas poser de question au fil de la lecture.** Le contact n'apparaît ni dans la navigation du Header (seulement Connexion, qui ouvre une modale « bêta », et le bouton du simulateur), ni sur les fiches pays, ni en fin d'article. La seule zone de saisie libre est `ContactForm`, présente uniquement sur `/contact`. Cal.com n'est intégré nulle part, alors que la règle de `CLAUDE.md` impose Cal.com sur tous les sites et dès le départ pour un nouveau site. fiscalplace ne figure pas non plus dans la liste de migration.

S'ajoute un ton méta qui sonne fabriqué (cf. mémoire « No AI-sounding phrasing ») : des titres qui proclament leur propre honnêteté (« sans marketing », « vraiment », « honnête », « Pas un de plus », « Le voici ») et des formules symétriques (« Votre chiffre d'abord. Votre décision ensuite. », « Jugez sur pièces, pas sur promesses »). À force de répéter qu'on est transparent, on fait douter.

### Placeholders visibles en public (FR, hors portail)

| Page | Placeholder | Ce qu'il faut faire |
|---|---|---|
| Footer, sur toutes les pages (`common.ts:99`) | `[DÉNOMINATION SOCIALE ET SIREN À COMPLÉTER]` | Reprendre EXP Capital et le RCS, déjà publiés dans les mentions légales |
| about (`:146-148`) | forme juridique, SIREN, siège | Idem : les données existent dans `legalNotice.tsx` |
| about (`:114-122`) | 3 cartes équipe `[PHOTO]` / `[NOM ET BIO…]` | Une vraie carte (Alexandre, sur validation) et suppression des rôles vides |
| about (`:137`) | compteurs « — » + `[CHIFFRES DE LANCEMENT…]` | Retirer la section jusqu'aux premiers dossiers |
| contact (`:64`) | `[ADRESSE DU SIÈGE À COMPLÉTER]` | Adresse du siège (mentions légales), ou l'adresse postale de traitement choisie par Alexandre |
| security (`:87, 95, 99, 147`) | hébergeur UE, KYC, signature, e-mail sécurité | Décision humaine. La constante `SECURITY_EMAIL = security@…` existe déjà mais la boîte n'est pas confirmée |
| pricing (`:268`), termsOfSale | régime de TVA | Expert-comptable |
| faq (`:319`) | date d'ouverture des comptes | Annoncer la date ou reformuler la réponse sans date |
| reviews (`:97, 113`) | plateforme d'avis, témoignage | Voir l'action 6 |
| comparison (`:167`) | taux de succès | Garder la ligne mais sortir la note entre crochets (« publié dès qu'il sera mesurable ») |
| howWeGetPaid, legalNotice, termsOfUse/Sale, privacy, whiteLabel | cantonnement, agrément, médiateur, DPO, droit applicable | Juriste. Ces placeholders restent acceptables sur les pages légales, mais pas sur les pages de vente |

Sur les pages de vente (security, pricing, faq, comparison), un crochet fait l'effet d'une maquette oubliée. La convention interdit de remplacer le crochet par une invention. La seule voie est donc d'obtenir l'information réelle ou de retirer l'affirmation qui en dépend, jamais de combler le trou.

---

## 2. Diagnostic par page clé

**Accueil (`home.tsx`).** Les points forts sont réels : le H1 chiffré branché sur la Suisse (une vraie accroche), le registre des pays (le format le plus singulier du site) et la section « quand ça ne vaut pas le coup ». En revanche, les sections « Notre camp » et « Tarifs » reprennent les mêmes cartes et répètent l'argument des petits dossiers, présent aussi sur about et pricing. On ne voit aucun visage, aucun nom, aucun moyen de poser une question. Le téléphone n'apparaît que dans le JSON-LD et le pied de page. Le CTA final « Combien vous doit-on, exactement ? » renvoie au simulateur alors que le hero y renvoie déjà. Il manque une sortie pour le visiteur qui hésite parce qu'il ne comprend pas son cas, et non parce qu'il ignore un montant.

**Services (`services.tsx`).** C'est un catalogue propre : vedette, cinq cartes « à la carte », marque blanche, aide au choix. L'aide au choix sous forme de Q/R est le bon réflexe, mais elle s'arrête à trois cas et ne propose pas « mon cas n'est pas là, je pose la question ». Le H1 « Nos services, à la carte ou de bout en bout » reste générique. Pour les CGP (marque blanche), le premier pas naturel est un appel, et aucun lien Cal.com n'est proposé.

**Tarifs (`pricing.tsx`).** C'est la page la plus convaincante : barème, trois exemples de factures, débours, petits dossiers. Deux défauts : le crochet TVA en plein milieu de la FAQ tarifs (un acheteur prudent s'y arrêtera) et la suite de titres-slogans (« Pas de devis mystère », « Trois dossiers, trois factures »). Le format le plus fort serait une **facture type complète**, avec en-tête EXP Capital, lignes, débours et net, plutôt que des cartes.

**À propos (`about.tsx`).** C'est la page qui abîme le plus la confiance. On y voit trois photos vides, trois `[NOM ET BIO…]`, des compteurs à « — » sous le titre « Les compteurs sont à zéro » et une fiche entreprise entièrement entre crochets, alors que les mentions légales sont remplies. Les trois cartes « Notre angle » redisent la home. Le CTA final promet qu'« un humain vous répond » sans dire qui.

**Avis (`reviews.tsx`).** La politique d'avis en cinq règles est sérieuse. Mais la page annonce « 0 », écrit qu'« aucun client réel n'a encore été remboursé » et montre une maquette d'avis vide. Elle est liée depuis le pied de page sous le libellé « Avis clients ». Pour un visiteur qui vient vérifier la réputation, c'est la pire réponse possible. L'honnêteté est juste, mais l'emplacement ne l'est pas.

**Sécurité (`security.tsx`).** Le fond est bon (six mesures, conservation, RGPD, refus d'afficher des badges non obtenus). Cependant, trois des six mesures nomment un prestataire entre crochets et le bloc « Vous avez trouvé une faille ? » affiche un e-mail entre crochets. Le lecteur ne sait plus distinguer ce qui est en place de ce qui est prévu. Il faudrait une colonne d'état honnête : « en place » ou « prévu avant l'ouverture des comptes ».

**Contact (`contact.tsx` + `ContactForm.tsx`).** La promesse de réponse sous 2 jours ouvrés est concrète, le formulaire fonctionne (POST `/api/lead`, `generate_lead`) et le téléphone est présent. Côté faiblesses : l'adresse postale est entre crochets ; la phrase « les comptes réels ouvrent à la mise en production » sonne comme une note interne ; le message de confirmation dit « nous revenons vers vous rapidement », ce qui contredit la promesse des 2 jours ouvrés ; le commentaire de tête du composant parle encore d'un envoi simulé. On ne sait pas qui lit le message. Le bloc « Trois lectures avant l'échange » renvoie le visiteur ailleurs au moment précis où il voulait écrire. Il n'y a pas de Cal.com.

**Comment ça marche (`howItWorks.tsx`).** Le contenu est riche (8 étapes, « où l'humain intervient », « ce qui peut mal se passer », délais, journal d'audit), mais le vocabulaire est celui d'une fiche produit SaaS : « pipeline », « le système compare », « l'automatisation fait la répétition ». La section « Où l'humain intervient » est justement l'endroit où il faudrait dire qui est cet humain et ce qu'il relit. C'est aussi le meilleur endroit pour un fac-similé de courrier d'administration annoté (requête complémentaire, rejet).

**FAQ (`faq.tsx`).** Les réponses sont complètes et chiffrées. La phrase d'ouverture (« Une FAQ ne devrait jamais répondre « contactez-nous » ») se retourne contre la page, puisque le seul accès à une question libre est un lien fantôme tout en bas. Le crochet « date d'ouverture des comptes » apparaît dans la section Démo. Le bloc final « Une question qui n'est pas dans la liste ? » est l'endroit idéal pour une zone de saisie directe, au lieu d'un lien vers `/contact`.

**Article (`article.tsx`).** Le gabarit est propre (date de revue, temps de lecture, encadrés, FAQ). La signature « L'équipe FiscalPlace » et un JSON-LD `author: Organization` affaiblissent l'E-E-A-T sur des sujets fiscaux. En fin d'article, le seul CTA est le simulateur. Le lecteur qui vient de lire un guide W-8BEN ou certificat de résidence a surtout une question sur son propre cas.

**Fiche pays (`country.tsx`).** C'est le meilleur format du site : `LedgerEntry` animé, fiche technique, délai, « Pourquoi nous ne vous vendrons pas ce dossier ». Mais quand le pays n'offre rien à récupérer (Royaume-Uni, Pays-Bas), le CTA final « Un doute sur votre situation ? » renvoie quand même vers le simulateur. Un doute appelle une réponse humaine, pas un calcul. Il manque une zone « Posez votre question sur [pays] », préremplie avec le pays.

**Header / Footer.** Pas de lien Contact dans la navigation principale. « Connexion » ouvre une modale portant le badge « Version bêta ». Le pied de page affiche le crochet de dénomination sociale sur toutes les pages, et la ligne de confiance FR commence par l'anglais « No win, no fee ».

**`globals.css` / design system.** La grammaire chromatique (débit, marque, or hachuré) est forte et bien tenue. Le problème vient de l'usage, pas des tokens : seul `LedgerEntry` est expressif, et il n'apparaît qu'en hero de fiche pays et dans l'exemple de tarif. Le reste du site, ce sont des `Card` blanches à filet identiques.

---

## 3. Où et comment inviter à poser une question

**Principe.** Faire de la question un geste de lecture, pas une démarche de contact. On écrit d'abord sa question, l'identité vient ensuite, et la réponse est signée par une personne réelle.

**Composant proposé : `QuestionBox`** (client, dans `src/components/site/`, sans toucher aux fichiers de fondation) :

- un `textarea` en premier, avec un libellé de ce type : « Votre question, telle que vous la poseriez au téléphone ». Placeholder contextuel, par exemple sur une fiche pays : « J'ai touché des dividendes Nestlé en 2023 et 2024, est-ce que je peux encore réclamer ? » ;
- puis nom et e-mail, sur le même envoi que `ContactForm` (POST `/api/lead`) avec un champ `context` envoyé tel quel : page, pays, slug d'article. Même mécanisme que `detail` dans `LeadCapture` ;
- une promesse sous le bouton qui réutilise celle de la page contact : « Réponse écrite sous 2 jours ouvrés, par la personne qui traite les dossiers ». Le nom n'est ajouté qu'après validation d'Alexandre ;
- à la confirmation : `dataLayer.push({ event: "generate_lead", lead_source: "question_box" })`, puis une proposition secondaire « Vous préférez en parler ? Réservez 30 minutes » qui ouvre `CalWidget` (copié tel quel depuis `rempartfinancier/src/components/site/CalWidget.tsx` avec `SITE_SLUG = "fiscalplace"`, namespace `30min`, préremplissage `name`/`email`). Garder dessous la ligne visible avec le 01 84 16 37 91 en repli ;
- de l'i18n complète (`copy: Localized<…>`), avec le vouvoiement partout.

**Emplacements, par ordre de rendement :**

1. **Fiche pays.** Remplacer le CTA final quand `lowOrNone` est vrai. Sinon, l'ajouter après la FAQ pays, avec le pays prérempli.
2. **Fin d'article.** Après la signature et avant le CTA simulateur, avec le titre de l'article prérempli.
3. **FAQ.** Le bloc final « Une question qui n'est pas dans la liste ? » devient la zone elle-même.
4. **Accueil.** Après « Ce qu'on vous dit aussi quand ça ne vaut pas le coup ». C'est le moment où le visiteur se demande si son propre cas en fait partie.
5. **Contact.** Garder `ContactForm` mais placer le `CalWidget` (`containerId="cal-contact"`, `minHeight={720}`) en deuxième colonne, à la place des trois cartes de canaux réduites à une ligne chacune. Déplacer « Trois lectures » sous le formulaire, ou le supprimer.
6. **Services, aide au choix.** Ajouter un quatrième item : « Votre situation n'est pas listée », qui ouvre la QuestionBox.
7. **Marque blanche (CGP).** Cal.com en CTA principal, puisque le premier pas d'un partenaire est un appel.
8. **Header.** Ajouter un lien « Poser une question » (ancre vers `/contact`) dans `links`, entre Pays et le bouton du simulateur.

**Obligations associées** (CLAUDE.md, section Cal.com) : citer Cal.com parmi les destinataires dans `privacy.tsx` (section « Destinataires », ligne 235) et dans les mentions légales, conserver `metadata[site]`/`metadata[page]` pour le webhook CRM `rempart-crm`, et ajouter fiscalplace à la liste « État de la migration » de `CLAUDE.md`.

---

## 4. Dix actions priorisées

| # | Action | Impact | Effort | Dépend d'Alexandre |
|---|---|---|---|---|
| 1 | **Aligner les pages sur les mentions légales.** Remplacer les crochets du pied de page (`common.ts` FR/EN), d'about (fiche entreprise) et de contact (adresse) par EXP Capital, SASU, RCS Versailles 987 986 247, siège à Viroflay, ORIAS avec lien vérifiable. Ces données sont déjà publiées dans le dépôt, il n'y a rien à inventer. | Fort | Faible | Confirmer l'adresse postale à afficher |
| 2 | **Une vraie personne qui répond.** Sur about, remplacer les trois cartes vides par une seule carte réelle (Alexandre Pollet : photo, parcours, rôle, lien ORIAS) et supprimer les rôles non pourvus au lieu de les montrer vides. Reprendre le nom et la photo en petit dans la QuestionBox et sur la page contact. | Fort | Faible | Photo, bio, accord explicite |
| 3 | **Créer `QuestionBox`** et la poser sur la fiche pays, la fin d'article, la FAQ et l'accueil (§3). Contexte prérempli, envoi via `/api/lead`, `generate_lead` avec `lead_source`. | Fort | Moyen | Non |
| 4 | **Intégrer Cal.com** (`CalWidget`, `SITE_SLUG = "fiscalplace"`) sur contact, sur la marque blanche et après l'envoi d'une QuestionBox. Ajouter le téléphone en repli, mettre à jour privacy et mentions légales, compléter la liste de migration dans `CLAUDE.md`. | Fort | Faible | Non (compte `rempartfinancier/30min`) |
| 5 | **Désamorcer les signaux de pré-lancement.** Retirer « Avis clients » du pied de page tant qu'il n'y a aucun avis, ou transformer la page en « Les questions qu'on nous a posées, et nos réponses » (questions réelles, anonymisées, publiées avec accord). Supprimer la section « compteurs à zéro » d'about. Remplacer le badge « Version bêta » et la phrase « comptes réels à la mise en production » par une formulation vraie et rassurante, par exemple « Pour l'instant, chaque dossier est ouvert à la main avec vous, après un premier échange » : c'est exactement ce que décrit `LeadCapture`. | Fort | Faible | Valider la formulation |
| 6 | **Sortir les crochets des pages de vente.** Security (hébergeur, KYC, signature, e-mail sécurité), pricing (TVA), FAQ (date d'ouverture), comparison (taux de succès). Soit obtenir l'information, soit passer la mesure en « prévue avant l'ouverture des comptes » sans la nommer. Ne jamais remplir un crochet avec une supposition. | Fort | Moyen | Oui, décisions prestataires, TVA, boîte `security@` |
| 7 | **Réécrire la voix.** Remplacer « le pipeline / le système / l'automatisation » par « nous » et des rôles concrets (« nous relisons chaque dossier au-delà de X € avant dépôt »). Supprimer les titres qui commentent leur propre honnêteté (« sans marketing », « vraiment », « Pas un de plus », « Le voici ») et les formules symétriques. À confier à un sous-agent sonnet de rédaction, page par page, avec relecture du vouvoiement. | Moyen | Moyen | Non |
| 8 | **Signer les articles.** Remplacer la signature « L'équipe FiscalPlace » par un auteur réel validé, avec la ligne « relu le » existante. Passer le JSON-LD `author` en `Person` avec `url` vers about. Ajouter une QuestionBox préremplie avec le sujet de l'article. | Moyen | Faible | Accord pour signer |
| 9 | **Donner un format propre à chaque page clé** au lieu du même gabarit kicker/cartes/CTA centré : pricing avec une facture type complète (pas des cartes) ; howItWorks avec le fac-similé annoté d'une requête complémentaire ; country avec l'extrait réel du formulaire officiel (Formulaire 83, ZS-RD1…) et la source de la convention (lien Légifrance/BOFiP) ; about en lettre signée plutôt qu'en grille. Faire varier le CTA final selon l'intention : doute → question, montant → simulateur. | Moyen | Fort | Non (documents publics) |
| 10 | **Petits correctifs de cohérence.** « No win, no fee » remplacé par du français dans `trustLine` FR ; message de confirmation de `ContactForm` aligné sur « réponse sous 2 jours ouvrés » ; commentaire « mocked » obsolète dans `ContactForm.tsx` ; lien Contact dans la nav du Header ; dédoublonner l'argument « petits dossiers », répété sur home, about et pricing. | Moyen | Faible | Non |

**Ordre conseillé.** Lot rapide (1, 4, 5, 10) dans une même PR, puis 2 et 8 dès qu'Alexandre a fourni photo, bio et accord, puis 3, puis 7 et 9. Le 6 avance au rythme des décisions juridiques et comptables.

**Point de vigilance à faire trancher par un juriste.** Les mentions légales affichent un numéro ORIAS (statut d'intermédiaire) alors que tout le site insiste sur l'absence de conseil réglementé. Avant de mettre ce numéro en avant comme preuve de confiance (actions 1 et 2), il faut vérifier que la catégorie ORIAS et la formulation « service de démarches, pas de conseil » sont cohérentes entre elles.
