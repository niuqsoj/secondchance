import type { ContentMessages, UiKey } from './en';

export const frUi: Record<UiKey, string> = {
  // Meta et mots partagés
  'meta.title': 'Refuge Seconde Chance — Un jeu de sauvetage tout doux',
  'meta.description':
    'Refuge Seconde Chance est un jeu navigateur tout doux où l’on prend soin de chiens et de chats rescapés avant de leur trouver une famille aimante.',
  'brand.name': 'Refuge Seconde Chance',
  'brand.short': 'Seconde Chance',
  'lang.en': 'English',
  'lang.fr': 'Français',
  'common.close': 'Fermer',
  'common.closeDialog': 'Fermer la fenêtre',
  'common.cancel': 'Annuler',
  'common.back': 'Retour',
  'common.done': 'Terminé',
  'common.goodMatch': 'Bel accord',
  'common.perfectMatch': 'Accord parfait',
  'common.ready': 'Prêt\u00A0!',
  'common.dog': 'Chien',
  'common.cat': 'Chat',
  'common.pipCost.one': '1 temps',
  'common.pipCost.other': '{count} temps',
  'common.free': 'Gratuit',

  // Écran d’accueil
  'title.eyebrow': 'Un jeu de sauvetage tout doux',
  'title.h1a': 'Refuge',
  'title.h1b': 'Seconde Chance',
  'title.lead':
    'Nourrissez des rescapés affamés, gagnez leur confiance et trouvez pour chaque chien et chaque chat la personne qui l’aimera le mieux.',
  'title.campaignMetaNew': '7 jours · 12 animaux à sauver · 1 refuge chaleureux',
  'title.campaignMetaContinue': 'Jour {day} sur {total} · Adoptions\u00A0: {count}',
  'title.continueCampaign': 'Continuer la campagne',
  'title.viewResults': 'Voir le bilan de la campagne',
  'title.startCampaign': 'Commencer une campagne',
  'title.newCampaign': 'Nouvelle campagne',
  'title.continueEndless': 'Continuer le mode sans fin',
  'title.startEndless': 'Lancer le mode sans fin',
  'title.newEndless': 'Nouvelle partie sans fin',
  'title.endlessMetaNew': 'Des sauvetages sans fin · Encore une journée',
  'title.endlessMetaContinue': 'Jour {day} · Adoptions\u00A0: {count}',
  'title.endlessLocked': 'Terminez la campagne pour débloquer',
  'title.howToPlay': 'Comment jouer',
  'title.footer': 'Chaque patte mérite une seconde chance.',
  'title.sceneDesc':
    'Un petit refuge baigné de soleil, avec un chien et un chat qui attendent joyeusement devant.',
  'title.languageAria': 'Langue',
  'title.soundOnAria': 'Couper le son',
  'title.soundOffAria': 'Activer le son',
  'title.settingsAria': 'Ouvrir les réglages',
  'title.fullscreenEnter': 'Passer en plein écran (F)',
  'title.fullscreenExit': 'Quitter le plein écran (F)',

  // Confirmations
  'confirm.newCampaign.title': 'Commencer une nouvelle campagne\u00A0?',
  'confirm.newCampaign.body': 'Votre campagne enregistrée sera remplacée.',
  'confirm.newCampaign.cta': 'Commencer une campagne',
  'confirm.newEndless.title': 'Lancer une nouvelle partie sans fin\u00A0?',
  'confirm.newEndless.body': 'Votre refuge sans fin enregistré sera remplacé.',
  'confirm.newEndless.cta': 'Lancer le mode sans fin',
  'confirm.endlessFromResults.title': 'Lancer une nouvelle partie sans fin\u00A0?',
  'confirm.endlessFromResults.body':
    'Votre refuge sans fin enregistré sera remplacé. Cette partie commence avec les améliorations, la confiance et la cagnotte de votre campagne.',
  'confirm.endlessFromResults.cta': 'Lancer le mode sans fin',
  'confirm.endDay.title': 'Terminer la journée\u00A0?',
  'confirm.endDay.body':
    'Temps inutilisés\u00A0: {count}. Demain apporte un nouveau matin et du temps frais.',
  'confirm.endDay.cta': 'Terminer la journée',

  // Bandeau de jeu
  'hud.dayShortCampaign': 'Jour {day}/{total}',
  'hud.dayShortEndless': 'Jour {day}',
  'hud.dayAriaCampaign': 'Jour {day} sur {total}',
  'hud.dayAriaEndless': 'Mode sans fin, jour {day}',
  'hud.timeAria': 'Temps restant\u00A0: {left} sur {max} aujourd’hui',
  'hud.coinsAria': 'Cagnotte\u00A0: {amount}',
  'hud.trustAriaCampaign': 'Confiance\u00A0: {trust} sur 100. Objectif de campagne\u00A0: {goal}.',
  'hud.trustAriaEndless': 'Confiance\u00A0: {trust} sur 100.',
  'hud.adoptionsAriaCampaign': 'Adoptions\u00A0: {count} sur {goal}',
  'hud.adoptionsAriaEndless': 'Adoptions jusqu’ici\u00A0: {count}',
  'hud.shop': 'Boutique',
  'hud.shopAria': 'Ouvrir la boutique du refuge',
  'hud.soundOnAria': 'Couper le son',
  'hud.soundOffAria': 'Activer le son',
  'hud.fullscreenEnter': 'Passer en plein écran (F)',
  'hud.fullscreenExit': 'Quitter le plein écran (F)',
  'hud.menuAria': 'Ouvrir le menu',

  // Au refuge
  'play.kennelsTitle': 'Au refuge',
  'play.visitorsTitle': 'Les visiteurs du jour',
  'play.animalsCount.one': '{count} animal',
  'play.animalsCount.other': '{count} animaux',
  'play.visitorsCount.one': '{count} visiteur',
  'play.visitorsCount.other': '{count} visiteurs',
  'play.endDay': 'Fin de journée',
  'play.endDayAria': 'Terminer le jour {day}',
  'play.kennelEmptyTitle': 'Les chenils sont calmes',
  'play.kennelEmptyBody':
    'Aucun animal n’attend pour l’instant. Les nouvelles arrivées se présentent le matin.',
  'play.visitorsEmpty': 'Tous les visiteurs sont repartis ravis aujourd’hui.',
  'play.animalGridAria': 'Les animaux du refuge',
  'play.visitorsListAria': 'Les visiteurs en quête d’adoption',
  'play.trayKicker': 'Prendre soin de',
  'play.trayKickerEmpty': 'Actions de soin',
  'play.trayAria': 'Soins pour {name}',
  'play.trayReady': 'Prêt pour l’adoption\u00A0! Présentez cet animal à un visiteur.',
  'play.trayNotReady': 'Pas encore prêt. Regardez les soins encore disponibles aujourd’hui.',
  'play.trayOutOfTime': 'Plus de temps aujourd’hui. Terminez la journée quand vous voulez.',
  'play.storyButton': 'Histoire',
  'play.storyButtonAria': 'Lire l’histoire de {name}',
  'play.guideTitle': 'Premiers pas',
  'play.guideStepPick': 'Choisissez un animal',
  'play.guideStepCare': 'Rendez cet animal prêt pour l’adoption',
  'play.guideStepMeet': 'Présentez cet animal à un visiteur',
  'play.guideHowTo': 'Comment jouer',
  'play.guideDismissAria': 'Masquer le guide de démarrage',

  // Besoins
  'need.belly': 'Ventre',
  'need.spirits': 'Moral',
  'need.clean': 'Propreté',
  'need.health': 'Santé',

  // Animaux
  'animal.readyAria': 'Prêt pour l’adoption',
  'animal.notReadyAria': 'Pas encore prêt',
  'animal.selectAria':
    'Sélectionner {name}, {species}. {ready}. Ventre {belly}, moral {spirits}, propreté {clean}, santé {health}.',
  'animal.needAria': '{label}\u00A0: {value} sur 100. Objectif {threshold}.',

  // Soins
  'care.feed.name': 'Nourrir',
  'care.feed.desc': 'Un bon repas pour un ventre heureux.',
  'care.play.name': 'Jouer',
  'care.play.desc': 'Lancer, courir et se défouler.',
  'care.clean.name': 'Toiletter',
  'care.clean.desc': 'Un brossage tout doux et une petite toilette.',
  'care.vet.name': 'Vétérinaire',
  'care.vet.desc': 'Un bilan tout doux et les soins nécessaires.',
  'care.metaFree': '{pips} · Gratuit',
  'care.metaPaid': '{pips} · {cost}',
  'care.used': 'Fait aujourd’hui',
  'care.full': 'Déjà au maximum',
  'care.shortcut': 'raccourci clavier {key}',
  'care.reason.pips.one': 'Demande 1 temps',
  'care.reason.pips.other': 'Demande {count} temps',
  'care.reason.coins': 'Pas assez de fonds',
  'care.reason.used': 'Déjà fait aujourd’hui',
  'care.reason.full': 'Ce besoin est déjà au maximum',
  'care.toast': '{name} — {label} +{gain}. Maintenant\u00A0: {value}.',
  'care.toastReady': '{name} — {label} +{gain}. Prêt pour l’adoption\u00A0!',

  // Visiteurs
  'visitor.prefsAria': 'Souhaits d’adoption',
  'visitor.wantsDog': 'Souhaite un chien',
  'visitor.wantsCat': 'Souhaite un chat',
  'visitor.wantsEither': 'Un chien ou un chat, peu importe',
  'visitor.mustLabel': 'Indispensable',
  'visitor.bonusLabel': 'Atout',
  'visitor.avoidLabel': 'À éviter',
  'visitor.meet': 'Rencontrer {name}',
  'visitor.meetAria': 'Présenter {animal} à {name}',
  'visitor.selectFirst': 'Choisissez un animal',
  'visitor.noTime': 'Plus de temps aujourd’hui',
  'visitor.meetCost': '1 temps',

  // Aperçu de la rencontre
  'intro.kicker': 'Rencontre pour adoption',
  'intro.titlePerfect': 'Un accord parfait\u00A0!',
  'intro.titleGood': 'Un bel accord\u00A0!',
  'intro.titleAlmost': 'Presque prêt\u00A0!',
  'intro.titleNotFit': 'Pas tout à fait le bon profil',
  'intro.animalReady': 'Prêt pour l’adoption',
  'intro.animalNotReady': 'Encore besoin de soins',
  'intro.about': 'À propos de {name}',
  'intro.story': 'L’histoire de {name}',
  'story.kicker': 'Une histoire du refuge',
  'story.title': 'L’histoire de {name}',
  'intro.wishesTitle': 'Ce que {name} recherche',
  'intro.readyTitle': 'Prêt pour l’adoption\u00A0?',
  'intro.speciesDetail': '{animal} est un {species}',
  'intro.srOk': 'rempli',
  'intro.srNo': 'non rempli',
  'intro.srOptional': 'facultatif, non correspondant',
  'intro.successGood': '{animal} peut rentrer à la maison avec {visitor}\u00A0!',
  'intro.successPerfect':
    'Accord parfait\u00A0: {animal} peut rentrer à la maison avec {visitor}\u00A0!',
  'intro.rewardFee': 'Don d’adoption {amount}',
  'intro.rewardTrust': '+{trust} confiance',
  'intro.failBanner':
    'Cette rencontre n’aboutirait pas encore à une adoption et utiliserait 1 temps.',
  'intro.actionAdopt': 'Finaliser l’adoption',
  'intro.actionTry': 'Présenter quand même',
  'intro.actionKeepLooking': 'Pas maintenant',
  'intro.cost': '1 temps',
  'intro.pipsLeft': 'Temps restants aujourd’hui\u00A0: {left} sur {max}',
  'intro.afterTitle': 'Ce sera pour une autre fois',
  'intro.afterBody':
    '{visitor} cherche toujours le bon compagnon. {animal} est toujours là et pourra rencontrer quelqu’un d’autre.',
  'intro.afterUsedPip': 'Cette rencontre a utilisé 1 temps.',
  'intro.afterNoPips':
    'Il n’y a plus de temps aujourd’hui. Terminez la journée pour accueillir un nouveau matin.',
  'intro.afterBack': 'Retour au refuge',

  // Célébration d’adoption
  'adopted.kicker': 'Enfin chez soi',
  'adopted.title': '{animal} part vivre chez {visitor}\u00A0!',
  'adopted.subtitlePerfect': 'Un accord parfait — les cœurs brillent partout au refuge.',
  'adopted.subtitleGood': 'Un joli nouveau départ pour un animal formidable.',
  'adopted.note': 'Un rescapé de plus a trouvé une famille aimante.',
  'adopted.cta': 'Retour au refuge',

  // Point du matin
  'briefing.kickerWelcome': 'Bienvenue au refuge',
  'briefing.kickerMorning': 'Le point du matin',
  'briefing.dayCampaign': 'Jour {day} sur {total}',
  'briefing.dayEndless': 'Sans fin · Jour {day}',
  'briefing.diaryLabel': 'Mot du refuge',
  'briefing.grantLabel': 'Subvention municipale',
  'briefing.arrivalsTitle': 'Nouvelles arrivées',
  'briefing.arrivalsNone':
    'Aucune nouvelle arrivée ce matin — un début tout tranquille.',
  'briefing.visitors.one': '{count} visiteur espère rencontrer quelqu’un aujourd’hui.',
  'briefing.visitors.other': '{count} visiteurs espèrent rencontrer quelqu’un aujourd’hui.',
  'briefing.goalTitle': 'Objectif des 3 pattes',
  'briefing.goalBody':
    '{adoptions} adoptions et {trust} de confiance d’ici la fin du jour {total}',
  'briefing.progress': 'Pour l’instant\u00A0: {adoptions} adoptions · {trust} de confiance',
  'briefing.endlessTitle': 'Mode sans fin',
  'briefing.endlessBody':
    'Pas de dernier jour — continuez à prendre soin et à créer des liens aussi longtemps que vous le souhaitez.',
  'briefing.cta': 'Ouvrir le refuge',

  // Bilan du soir
  'recap.kicker': 'Bilan du soir',
  'recap.adoptionsTitle': 'Familles trouvées aujourd’hui',
  'recap.noAdoptions': 'Aucune adoption aujourd’hui — demain est une nouvelle chance.',
  'recap.trustChip': '+{trust} confiance',
  'recap.unmatched.one':
    '{count} visiteur est reparti sans adopter aujourd’hui — ce n’est que partie remise.',
  'recap.unmatched.other':
    '{count} visiteurs sont repartis sans adopter aujourd’hui — ce n’est que partie remise.',
  'recap.fundsTitle': 'Cagnotte du jour',
  'recap.grant': 'Subvention municipale',
  'recap.careSpent': 'Soins et véto',
  'recap.adoptionFees': 'Dons d’adoption',
  'recap.fundsNow': 'Cagnotte actuelle\u00A0: {amount}',
  'recap.overnightTitle': 'La nuit au refuge',
  'recap.overnightNote': 'Les besoins baissent un peu pendant que tout le monde dort.',
  'recap.overnightNoteCozy':
    'Les couchages douillets gardent tout le monde très à l’aise cette nuit.',
  'recap.overnightEmpty':
    'Aucun animal ne passe la nuit ici — les chenils se reposent aussi.',
  'recap.neglectChip': 'Besoins très bas',
  'recap.neglectEffect': '−{health} santé · −{trust} confiance',
  'recap.trustAfter': 'Confiance après cette journée\u00A0: {trust}',
  'recap.ctaNext': 'Commencer le jour {day}',
  'recap.ctaResults': 'Voir le bilan du refuge',

  // Boutique
  'shop.title': 'Boutique du refuge',
  'shop.subtitle':
    'De petits conforts qui changent tout. Les améliorations s’appliquent tout de suite et durent toute la partie.',
  'shop.buy': 'Acheter',
  'shop.owned': 'Installé',
  'shop.trustLocked': 'Demande {trust} de confiance',
  'shop.needMore': 'Manque {amount}',
  'shop.boughtToast': 'Achat effectué\u00A0: {name}',
  'shop.back': 'Retour au refuge',

  // Réglages
  'settings.title': 'Réglages',
  'settings.subtitle': 'Jouez à votre façon. Les changements s’appliquent immédiatement.',
  'settings.language': 'Langue',
  'settings.languageDesc': 'Changez de langue à tout moment.',
  'settings.textSize': 'Taille du texte',
  'settings.textSizeDesc': 'Agrandissez le texte pour lire plus facilement.',
  'settings.textNormal': 'Normal',
  'settings.textLarge': 'Grand',
  'settings.textXLarge': 'Très grand',
  'settings.sound': 'Son',
  'settings.soundDesc': 'Une musique douce et de discrets effets sonores.',
  'settings.volume': 'Volume',
  'settings.volumeAria': 'Volume de la musique et des effets',
  'settings.volumeValue': '{value}\u00A0%',
  'settings.motion': 'Réduire les animations',
  'settings.motionDesc':
    'Désactive les cœurs flottants, les petits rebonds et les mouvements du décor.',
  'settings.fullscreen': 'Plein écran',
  'settings.fullscreenDesc':
    'Occupe tout l’écran. Appuyez sur F pour basculer, sur Échap pour quitter.',

  // Aide
  'help.kicker': 'Comment jouer',
  'help.title': 'Une journée au refuge',
  'help.intro':
    'Vous tenez un petit refuge de quartier. Prenez soin de chiens et de chats rescapés, trouvez-leur la bonne famille et gagnez la confiance du quartier.',
  'help.goalTitle': 'Votre objectif de campagne',
  'help.goalBody':
    'À la fin du jour 7, faites adopter 9 animaux et atteignez 60 de confiance pour décrocher les 3 pattes. Il n’y a pas d’échec\u00A0: chaque jour est un nouveau départ et une subvention municipale de {grant} arrive chaque matin.',
  'help.dayTitle': 'Le rythme d’une journée',
  'help.dayBody':
    'Chaque matin, vous recevez {pips} temps. Choisissez un animal, puis dépensez vos temps en soins — chaque soin ne peut être utilisé qu’une fois par animal et par jour. Quand vous avez terminé, terminez la journée pour souhaiter bonne nuit à tout le monde.',
  'help.care.feed': 'Nourrir — {cost}, 1 temps\u00A0: +35 Ventre.',
  'help.care.play': 'Jouer — gratuit, 1 temps\u00A0: +30 Moral.',
  'help.care.clean': 'Toiletter — gratuit, 1 temps\u00A0: +35 Propreté.',
  'help.care.vet': 'Vétérinaire — {cost}, 2 temps\u00A0: +45 Santé.',
  'help.matchTitle': 'Trouver la bonne famille',
  'help.matchBody':
    'Les visiteurs indiquent ce qu’ils recherchent. Un animal peut être adopté lorsqu’il est prêt — Ventre 50, Moral 60, Propreté 50, Santé 60 — et qu’il correspond aux souhaits du visiteur. S’il coche aussi l’atout bonus, c’est un accord parfait, qui rapporte plus de confiance et un plus grand don. Une rencontre refusée utilise 1 temps, mais le visiteur reste jusqu’à la fin de la journée.',
  'help.overnightTitle': 'La nuit',
  'help.overnightBody':
    'Pendant la nuit, le Ventre baisse de 15, la Propreté de 10 et le Moral de 5. Si le Ventre ou la Propreté finit la journée sous 25, l’animal est négligé\u00A0: la Santé baisse de 15 et la confiance de 5. Les améliorations de la boutique peuvent adoucir la nuit.',
  'help.controlsTitle': 'Raccourcis pratiques',
  'help.controlsBody':
    '1–4\u00A0: soigner l’animal sélectionné · F\u00A0: plein écran · Échap\u00A0: fermer une fenêtre ou quitter le plein écran · Tab et Maj+Tab\u00A0: passer d’un contrôle à l’autre. La progression est enregistrée automatiquement après chaque action.',
  'help.cta': 'Compris',

  // Menu pause
  'menu.title': 'Une petite pause\u00A0?',
  'menu.subtitle': 'Votre refuge est enregistré automatiquement.',
  'menu.resume': 'Retour au refuge',
  'menu.help': 'Comment jouer',
  'menu.settings': 'Réglages',
  'menu.quit': 'Enregistrer et retourner à l’accueil',

  // Bilan
  'results.kicker': 'Campagne terminée',
  'results.title3': 'Un refuge plein de secondes chances.',
  'results.title2': 'Tant de queues qui frétillent.',
  'results.title1': 'Chaque patte est un début.',
  'results.subtitle3':
    'Vous avez atteint l’objectif des 3 pattes. Votre petit refuge est devenu un véritable havre de secondes chances.',
  'results.subtitle2':
    'Deux pattes obtenues — de beaux progrès. Encore un peu de temps et de confiance pour décrocher la troisième.',
  'results.subtitle1':
    'Une patte obtenue. Chaque animal dont vous avez pris soin a senti la différence — et chaque journée est une nouvelle chance d’avancer.',
  'results.pawsAria.one': '{count} patte sur 3',
  'results.pawsAria.other': '{count} pattes sur 3',
  'results.goalTitle': 'Votre objectif des 3 pattes',
  'results.goalAdoptions': 'Faire adopter {goal} animaux',
  'results.goalTrust': 'Atteindre {goal} de confiance',
  'results.goalValue': '{value} / {goal}',
  'results.srMet': 'Objectif atteint',
  'results.srMissed': 'Objectif pas encore atteint',
  'results.statsTitle': 'Votre campagne en chiffres',
  'results.statAdoptions': 'Animaux adoptés',
  'results.statPerfect': 'Accords parfaits',
  'results.statTrust': 'Confiance du quartier',
  'results.statFees': 'Dons d’adoption',
  'results.lettersTitle': 'Lettres des nouvelles familles',
  'results.lettersIntro':
    'Quelques mots de celles et ceux qui ont accueilli vos rescapés.',
  'results.noLetters':
    'Pas de lettre cette fois — les chenils sont prêts pour un nouveau chapitre quand vous l’êtes.',
  'results.letterGreeting': 'Cher refuge,',
  'results.letterSign': '— {visitor}',
  'results.continueEndless': 'Continuer en mode sans fin',
  'results.continueEndlessHint':
    'Conservez vos améliorations, votre confiance et votre cagnotte.',
  'results.newCampaign': 'Nouvelle campagne',
  'results.backToTitle': 'Retour à l’accueil',

  // Notifications
  'toast.fullscreenUnavailable':
    'Le plein écran n’est pas disponible dans ce navigateur pour le moment.',
  'toast.soundOn': 'Son activé',
  'toast.soundOff': 'Son coupé',
  'toast.loadFailed': 'Cette sauvegarde n’a pas pu être chargée.',
  'toast.saveFailed':
    'La progression n’a pas pu être enregistrée dans ce navigateur.',
};

export const frContent: ContentMessages = {
  animals: {
    biscuit: {
      bio: 'Un vieux sage tout doux au pelage couleur de miel. Biscuit adore les promenades tranquilles, les plaids moelleux et poser sa tête contre vos genoux.',
      story: 'Biscuit a passé ses premières années comme mascotte d’une boulangerie de quartier, accompagnant son boulanger à l’aube et saluant chaque habitué. Quand la boutique a fermé, il est arrivé au refuge avec son plaid préféré et l’envie de trouver de nouvelles épaules sur lesquelles se pencher.',
    },
    mochi: {
      bio: 'Un chat discret et timide, qui a besoin d’un peu de temps pour faire confiance. Une fois rassuré, Mochi devient une ombre affectueuse au ronronnement de petit moteur.',
      story: 'Mochi a grandi dans une petite librairie, où il apprenait à saluer les clients depuis l’étagère de poésie dès que la boutique redevenait calme. Il rêve maintenant d’un foyer paisible, avec un coin ensoleillé et quelqu’un qui respecte son rythme.',
    },
    pepper: {
      bio: 'Un petit terrier ébouriffé avec une étincelle dans le regard. Pepper est toujours partant pour une partie de balle et n’a jamais rencontré de flaque qui ne lui plaise pas.',
      story: 'Pepper est né dans une famille très occupée et passait ses journées à courir après les hirondelles et à inspecter chaque flaque du jardin. Sa famille vient d’emménager en appartement, alors il est arrivé chez nous avec sa balle et une longue liste de jeux préférés.',
    },
    luna: {
      bio: 'Une chatte calme et sûre d’elle, qui aime observer depuis le haut de l’étagère. Luna choisit ses câlins avec soin — et ils valent la patience.',
      story: 'Luna était la chatte attitrée d’une maison d’hôtes en bord de mer, où elle inspectait chaque chambre depuis l’étagère la plus haute et n’approuvait que les invités les plus discrets. La maison d’hôtes a fermé ses portes, et Luna cherche désormais un foyer tranquille à surveiller.',
    },
    bijou: {
      bio: 'Une boule de poils bavarde qui vous racontera sa journée en détail. Bijou adore les genoux, le linge chaud et qu’on lui répète qu’elle est le meilleur chat du monde.',
      story: 'Bijou était le comité d’accueil d’un salon de coiffure, où elle souhaitait la bienvenue à chaque cliente avec une histoire et un giron tout doux. Quand le salon a changé de propriétaire, elle a emménagé au refuge et tient depuis tout le monde au courant de sa journée.',
    },
    marcel: {
      bio: 'Un grand tendre au pas paisible et au cœur d’or. Marcel aime par-dessus tout les siestes, les petites gourmandises et se blottir doucement contre ceux qu’il aime.',
      story: 'Marcel a longtemps accompagné son facteur dans les rues du quartier, saluant chaque portail à son rythme et s’arrêtant volontiers pour une caresse. Aujourd’hui retraité de sa tournée, il rêve d’un porche tranquille et d’un coussin moelleux pour ses siestes.',
    },
    nala: {
      bio: 'Une chienne aux yeux brillants, à l’esprit doux et à la patte espiègle. Nala apprend vite, aime tout le monde et fait une petite danse de la joie à l’heure du repas.',
      story: 'Nala a grandi dans une maison pleine d’enfants et a très vite compris que chaque cloche de repas méritait une petite danse de la joie. Sa famille part s’installer à l’étranger, alors Nala espère trouver une nouvelle tablée bruyante et un jardin pour sa balle préférée.',
    },
    nougat: {
      bio: 'Un petit tourbillon orange aux pattes pleines de malice. Nougat est joueur, intrépide et toujours le premier à inspecter un nouveau jouet.',
      story: 'Nougat était la mascotte officieuse d’un marché artisanal, où il testait chaque boîte en carton avant qu’elle ne serve de présentoir. La saison terminée, il est prêt à mettre ses talents d’inspecteur au service d’un foyer plein de jouets et d’espace pour galoper.',
    },
    pixel: {
      bio: 'Un minuscule chihuahua au grand cœur prudent. Pixel est timide au début, mais un genou chaud et un peu de patience révèlent son côté joueur.',
      story: 'Pixel a passé sa première année dans un appartement paisible auprès d’une professeure de piano à la retraite, apprenant le réconfort des genoux chauds et des habitudes rassurantes. Quand elle a déménagé dans un logement plus petit, Pixel est arrivé chez nous avec son petit pull préféré et un cœur qui a juste besoin d’un peu de temps.',
    },
    zaza: {
      bio: 'Une chatte maligne qui a plein de choses à dire et un faible pour les rebords de fenêtre ensoleillés. Zaza aime la compagnie à sa façon et remplit chaque pièce de vie.',
      story: 'Zaza vivait au-dessus d’un café de quartier, où elle tenait salon sur le rebord de la fenêtre et commentait le passage de chaque piéton. Le café a changé de gérant, alors Zaza cherche une nouvelle fenêtre, un nouveau public et un foyer qui aime la conversation.',
    },
    rusty: {
      bio: 'Un chien ébouriffé et joyeux qui n’a jamais rencontré d’inconnu. Rusty aime jouer, aime parler et pense que chaque journée mérite d’être fêtée.',
      story: 'Rusty a été adopté au refuge quand il était chiot, puis confié à nouveau à nos soins lorsque sa famille s’est expatriée ; il est revenu en remuant la queue, déjà ami avec tout le monde sur le trajet. Il cherche aujourd’hui un foyer animé qui aime les longues discussions, les parties de balle et les petites fêtes du quotidien.',
    },
    charlie: {
      bio: 'Un chat tigré débonnaire avec une étincelle malicieuse dans le regard. Charlie est doux avec tout le monde, chasse les souris en peluche avec la plus grande dignité et fait la sieste comme un sport de haut niveau.',
      story: 'Charlie a grandi dans la salle d’attente d’une clinique vétérinaire, où il tenait compagnie aux animaux inquiets et poursuivait les souris en peluche entre deux rendez-vous. Aujourd’hui retraité de son rôle d’hôte, il aimerait un foyer paisible avec un giron douillet et une belle réserve de jouets.',
    },
    otis: {
      bio: 'Une boule de poils abricot au cœur patient. Otis s’installe dans n’importe quelle pièce avec un grand soupir, veille sur ceux qu’il aime et pense que chaque soirée tranquille mérite un genou où poser sa tête.',
      story: 'Otis a passé ses premières années comme compagnon de lecture dans une école primaire, blotti auprès des enfants qui prenaient confiance page après page. Quand le programme s’est déplacé vers une autre école, Otis est arrivé chez nous avec son grand soupir patient et l’envie de veiller sur une famille tranquille.',
    },
    java: {
      bio: 'Un chiot chocolat au poil brillant et à la langue bien pendue. Java salue le matin d’un jappement joyeux, adore les longues parties dans la cour et raconte volontiers chaque instant de la journée.',
      story: 'Java a grandi dans un café animé, où sa famille l’emmenait en longue promenade matinale et le laissait « aider » à accueillir les habitués. Elle vient d’emménager dans un immeuble sans animaux, alors Java est prêt à raconter le quotidien d’une nouvelle famille qui aura de la place pour de bonnes parties.',
    },
    pippin: {
      bio: 'Une petite boule de poils tachetée, timide au premier regard. Pippin se cache derrière la première paire de jambes venue, puis devient une petite ombre espiègle dès que les jouets apparaissent.',
      story: 'Pippin était le plus petit d’une portée espiègle de sept chiots et avait appris à se glisser derrière la première paire de jambes venue pour souffler un peu. Il est maintenant prêt à sortir de sa cachette, surtout quand les jouets apparaissent, auprès d’une famille patiente qui le laissera s’ouvrir à son rythme.',
    },
    tilly: {
      bio: 'Une tendre louloute dorée aux oreilles tombantes, qui sait aussi réclamer son petit coin à elle. Tilly s’approprie le plaid le plus doux, vient chercher un long câlin, puis s’endort tranquillement à quelques pas.',
      story: 'Tilly a été élevée par une promeneuse de chiens très occupée : elle a appris à profiter des grandes sorties en groupe, puis à réclamer son petit coin bien à elle. Elle rêve d’un foyer qui comprend qu’elle a énormément d’amour à donner tout en appréciant un peu d’espace.',
    },
    zephyr: {
      bio: 'Un aventurier au pelage argenté et aux yeux vifs et curieux. Zéphyr adore se dépenser et partir explorer, puis s’allonge au soleil pour recharger ses batteries à sa façon.',
      story: 'Zéphyr vient d’une longue lignée de chiens de ferme et a passé son premier printemps à explorer chaque colline du domaine familial. Quand la famille s’est installée dans un petit appartement en ville, elle a préféré lui trouver un foyer avec de l’espace pour ses grandes balades, et Zéphyr est arrivé prêt pour sa prochaine aventure.',
    },
    nino: {
      bio: 'Un doux chiot caramel et crème aux grandes oreilles attentives. Nino prend son temps avec les inconnus, mais une voix douce et une main patiente révèlent son petit cœur tendre et fidèle.',
      story: 'Nino a passé ses premiers mois dans une famille d’accueil très calme, où il a appris que les voix douces et les mains patientes inspiraient confiance. Il est prêt à franchir une nouvelle étape auprès d’une famille qui le laissera s’installer doucement et découvrir son côté joueur.',
    },
    perle: {
      bio: 'Une chatte bleu-gris brume, paisible comme un matin calme. Perle trouve toujours le coussin le plus moelleux, ronronne comme une petite théière et vient volontiers se blottir contre vous.',
      story: 'Perle était la compagne d’une bibliothécaire à la retraite, avec qui elle passait de longs après-midi parmi les livres silencieux. Quand sa compagne est entrée en maison de retraite, où les chats n’étaient pas acceptés, Perle est arrivée au refuge avec son ronronnement doux et l’espoir de trouver une nouvelle âme lectrice.',
    },
    sushi: {
      bio: 'Un élégant chat noir et blanc, espiègle et plein d’idées. Sushi poursuit les souris en peluche avec style, puis vient tout vous raconter.',
      story: 'Sushi a été trouvé en train de faire une sieste très digne dans une caisse de livraison de sushis, et le nom lui est resté. Il reste convaincu que chaque boîte est faite pour lui et cherche un foyer qui apprécie les conversations animées.',
    },
    moka: {
      bio: 'Un chat brun café aux yeux dorés et au tempérament discret. Moka observe la pièce depuis un perchoir sûr avant de choisir une personne de confiance pour un lent clignement des yeux.',
      story: 'Moka était l’observateur discret d’une petite torréfaction de quartier, posté sur une étagère en hauteur pendant que l’effervescence du matin tourbillonnait en bas. La torréfaction s’est installée dans des locaux plus grands, et Moka cherche maintenant un perchoir tranquille près d’une fenêtre, avec une personne qui saura apprivoiser sa douce timidité.',
    },
    capucine: {
      bio: 'Une chatte crème aux taches gris tourterelle, douce et sûre d’elle. Capucine aime rester à proximité, seule dans son coin mais toujours de bonne compagnie.',
      story: 'Capucine a grandi dans une maison pleine de plantes vertes et se faufilait entre les pots comme une petite ombre élégante. Sa famille déménage dans un appartement plus petit, alors Capucine espère un foyer calme, avec des coins ensoleillés et de la compagnie à sa façon.',
    },
    felix: {
      bio: 'Un chat tigré argenté au ronronnement sonore et au commentaire permanent. Félix surveille la maison depuis le dossier du canapé et bavarde doucement sur tout ce qu’il voit.',
      story: 'Félix était le veilleur de nuit d’une petite chambre d’hôtes, où il inspectait chaque chambre et commentait doucement la journée depuis le dossier du canapé. Quand l’auberge a été vendue, il est arrivé chez nous avec une réserve d’histoires et l’envie de trouver un foyer douillet à qui les raconter.',
    },
    loulou: {
      bio: 'Un tourbillon roux et blanc aux pattes faites pour bondir. Loulou file après les jouets, puis s’affale sur vos genoux comme si elle avait toujours été là.',
      story: 'Loulou était la plus petite chatonne d’une portée très vive et compensait en bondissant sur tous les jouets à portée de patte. Elle est prête à apporter ses courses folles, ses câlins renversés et son grand ronronnement à un foyer qui aime un peu de joyeux désordre.',
    },
  },
  traits: {
    gentle: 'Tout doux',
    playful: 'Espiègle',
    shy: 'Timide',
    energetic: 'Énergique',
    independent: 'Solitaire',
    cuddly: 'Câlin·e',
    calm: 'Calme',
    chatty: 'Bavard·e',
  },
  visitors: {
    maya: {
      home: 'Un appartement calme avec une fenêtre ensoleillée',
      quote:
        'J’aimerais un chat tout doux qui aime les après-midi cocooning autant que moi.',
    },
    tom: {
      home: 'Une maison avec jardin et un canapé moelleux',
      quote:
        'Je rêve d’un compagnon très câlin pour partager mon canapé et de longues soirées tranquilles.',
    },
    ines: {
      home: 'Un appartement paisible près du parc',
      quote:
        'J’aime les maisons calmes. Un compagnon posé et indépendant serait à sa place chez moi.',
    },
    sam: {
      home: 'Une maison pleine de vie avec un grand jardin',
      quote:
        'De longues balades, des parties de ballon et un ami toujours partant pour l’aventure\u00A0!',
    },
    nadia: {
      home: 'Une maison conviviale pleine de plantes et de discussions',
      quote:
        'Je parle à mes plantes toute la journée\u00A0: un animal bavard et câlin rendrait ma maison encore plus vivante.',
    },
    eli: {
      home: 'Un foyer tranquille avec un coin lecture',
      quote:
        'Je cherche une âme paisible pour partager des siestes tranquilles et les radiateurs bien chauds.',
    },
    manon: {
      home: 'Un appartement joyeux près du parc',
      quote:
        'J’ai déjà un panier de jouets et une sacrée dose d’énergie à partager\u00A0!',
    },
    hugo: {
      home: 'Une maison chaleureuse et des mains pleines de douceur',
      quote:
        'Nous espérons un compagnon tout doux, qui aime jouer et grandira avec notre petite famille.',
    },
    jules: {
      home: 'Un loft lumineux avec de hautes étagères',
      quote:
        'Je respecte l’espace de chacun — et j’aimerais un chat avec du caractère et de la conversation.',
    },
    rosie: {
      home: 'Un foyer tout doux avec un coin tranquille',
      quote:
        'Je suis quelqu’un de patient, avec une voix douce et des genoux chauds pour un compagnon timide.',
    },
    paul: {
      home: 'Un appartement joyeux où il se passe toujours quelque chose',
      quote:
        'J’aime les animaux toujours prêts à jouer — et qui ont plein de choses à raconter.',
    },
    amelie: {
      home: 'Un foyer paisible aux longs dimanches matin',
      quote:
        'J’aimerais un compagnon calme et affectueux pour partager des matins doux et des plaids moelleux.',
    },
    noe: {
      home: 'Une maison accueillante où les histoires ne manquent jamais',
      quote:
        'Un animal bavard et câlin qui veut participer à toutes les conversations me comblerait de joie.',
    },
    clara: {
      home: 'Un foyer douillet avec de la place pour un être de plus',
      quote:
        'Nous cherchons un compagnon tout doux et câlin pour partager nos soirées paisibles et nos longues promenades.',
    },
    camille: {
      home: 'Un appartement ensoleillé en rez-de-chaussée avec un petit jardin',
      quote:
        'J’aimerais un chien très câlin et calme pour partager de longues promenades matinales et des après-midi paisibles.',
    },
    lucas: {
      home: 'Une maison pleine de vie avec un grand jardin clôturé',
      quote:
        'J’ai un frisbee, une corde qui couine et une énergie sans fin pour un compagnon joueur toujours partant\u00A0!',
    },
    elodie: {
      home: 'Un appartement douillet avec des rebords de fenêtre ensoleillés',
      quote:
        'J’adorerais un chat câlin qui se pelotonne sur mes genoux et me raconte sa journée.',
    },
    malik: {
      home: 'Un studio tranquille avec un coin lecture',
      quote:
        'Je respecte les animaux qui ont besoin de leur espace — un compagnon calme et indépendant, qui n’a pas besoin de bavarder toute la journée, serait heureux chez moi.',
    },
    marguerite: {
      home: 'Une maison chaleureuse aux longs dimanches après-midi',
      quote:
        'J’espère un chat calme et câlin qui aime les plaids doux et les siestes sans se presser.',
    },
    timeo: {
      home: 'Une cuisine familiale où quelqu’un parle toujours',
      quote:
        'J’aime les animaux qui ont plein de choses à dire et de l’énergie à revendre — on papotera toute la journée et on jouera dans le jardin.',
    },
    juliette: {
      home: 'Une maison familiale avec un jardin et une caisse de jouets',
      quote:
        'Nous cherchons un chien énergique et joueur pour grandir avec nos enfants et remplir le jardin de courses joyeuses.',
    },
    antoine: {
      home: 'Un petit cottage tranquille en lisière de forêt',
      quote:
        'J’aimerais un compagnon timide et calme qui préfère les soirées paisibles et un coin chaud près du feu.',
    },
    nour: {
      home: 'Un appartement paisible avec un balcon tranquille',
      quote:
        'J’ai toute la patience du monde pour un compagnon timide qui a besoin de temps et d’un doux refuge.',
    },
    fabien: {
      home: 'Un loft avec des coins douillets et une vue sur les toits',
      quote:
        'J’aime les animaux avec du caractère — indépendants, bavards et ravis de me tenir compagnie depuis leur perchoir préféré.',
    },
    salome: {
      home: 'Un appartement joyeux plein de jeux de société et de jouets',
      quote:
        'J’aimerais un animal énergique et bavard qui transforme chaque soirée en jeu et en belle conversation.',
    },
    oscar: {
      home: 'Un foyer calme avec un tapis moelleux et des habitudes rassurantes',
      quote:
        'Je prendrais soin d’un chien timide et calme qui aime les routines douces et vient se blottir quand la confiance est là.',
    },
    maud: {
      home: 'Un appartement lumineux avec un balcon fleuri',
      quote:
        'Je cherche un compagnon indépendant et tout doux qui aime flâner près de moi sans réclamer de câlins à longueur de journée.',
    },
    tarek: {
      home: 'Un foyer au grand cœur avec un grand canapé et plein de plaids',
      quote:
        'Un compagnon câlin et tout doux qui aime les longues siestes et les soirées paisibles me comblerait de bonheur.',
    },
  },
  upgrades: {
    extraKennel: {
      name: 'Un chenil en plus',
      description:
        'De la place pour un rescapé de plus\u00A0: jusqu’à 3 animaux pourront séjourner ici dès demain matin.',
    },
    heartyKibble: {
      name: 'Croquettes nourrissantes',
      description:
        'Des repas consistants\u00A0: nourrir coûte 2\u00A0$ au lieu de 4\u00A0$ et rend 45 de Ventre au lieu de 35.',
    },
    playYard: {
      name: 'Cour de jeux',
      description:
        'Un petit jardin plein de jouets\u00A0: Jouer rend 40 de Moral au lieu de 30.',
    },
    cozyKennels: {
      name: 'Couchages douillets',
      description:
        'Plaids chauds et paniers moelleux\u00A0: le Moral ne baisse plus la nuit et la Propreté ne baisse que de 5 au lieu de 10.',
    },
    matchmakerNook: {
      name: 'Coin entremetteur',
      description:
        'Un coin douillet pour les belles rencontres\u00A0: les accords parfaits rapportent 10\u00A0$ de plus et +2 de Confiance.',
    },
    volunteer: {
      name: 'Bénévole',
      description:
        'Un voisin bienveillant donne un coup de main chaque jour\u00A0: +1 temps chaque matin, y compris aujourd’hui.',
    },
  },
  diary: {
    1: {
      title: 'Un nouveau départ',
      note: 'Bonjour et bienvenue au refuge de quartier\u00A0! Les chenils sont propres, la bouilloire chante et deux adorables boules de poils attendent déjà leur premier câlin. Chaque matin, la ville verse une petite subvention et chaque journée amène de nouveaux visiteurs en quête d’un compagnon. Prenez votre temps, écoutez votre cœur — et souvenez-vous\u00A0: chaque patte mérite une seconde chance.',
    },
    2: {
      title: 'Le bouche-à-oreille fonctionne',
      note: 'Une voisine a déposé un panier de jouets couineurs ce matin. Les habitués sont curieux de rencontrer les nouveaux venus et le téléphone n’arrête pas de sonner. Gardez un œil sur les besoins de chacun — un petit soin fait toute la différence.',
    },
    3: {
      title: 'Un rythme bien à nous',
      note: 'Vous connaissez maintenant le bruit de chaque petite patte sur le carrelage. Certains animaux s’installent vite, d’autres ont besoin d’un mot doux et d’un cœur patient. N’oubliez pas la boutique\u00A0: quelques douceurs bien choisies rendent la vie au refuge plus agréable.',
    },
    4: {
      title: 'À mi-parcours',
      note: 'La semaine file à toute allure. Chaque animal qui part vers une nouvelle vie emporte un petit bout de notre cœur — et laisse un peu plus de place au prochain rescapé. Continuez, vous faites quelque chose de merveilleux.',
    },
    5: {
      title: 'Un porche plein d’histoires',
      note: 'Quelqu’un a laissé une pancarte peinte à la main près du portail\u00A0: «\u00A0Les cœurs gentils sont bienvenus ici.\u00A0» C’est vrai, d’ailleurs. Entre les points du matin et les berceuses du soir, le refuge commence à ressembler à une vraie maison.',
    },
    6: {
      title: 'Tout proche du but',
      note: 'Les étagères sont pleines, les plaids sont chauds et les animaux n’ont jamais été aussi beaux. Demain sera le dernier jour de la campagne — faisons-le compter, au rythme qui vous convient.',
    },
    7: {
      title: 'Quelle semaine',
      note: 'Dernier jour\u00A0! Quoi qu’il arrive aujourd’hui, regardez ce que vous avez bâti\u00A0: un lieu où des animaux craintifs ont appris à faire confiance et où des gens bien ont trouvé leur meilleur ami. Terminons ce chapitre le cœur rempli de joie.',
    },
  },
  endlessDiary: [
    {
      title: 'Pas de réveil ce matin',
      note: 'Enfin, quelques miaulements tout doux peut-être. Le refuge est ouvert et la journée vous appartient — avancez à petits pas.',
    },
    {
      title: 'De nouveaux visages, de nouvelles histoires',
      note: 'Chaque matin amène de nouvelles rencontres. Consacrez votre temps là où votre cœur vous dit que c’est important.',
    },
    {
      title: 'La bouilloire chante',
      note: 'Une journée tranquille est idéale pour prendre de l’avance sur les soins, essayer une amélioration ou simplement profiter des animaux.',
    },
    {
      title: 'Les petites joies',
      note: 'Une queue qui frétille, un clignement lent depuis le rebord de la fenêtre — ce sont ces petits moments qui rendent ce lieu unique.',
    },
    {
      title: 'Toujours de la place pour un être de plus',
      note: 'Ici, pas de ligne d’arrivée\u00A0: juste des secondes chances, jour après jour. Merci d’être là.',
    },
  ],
  letters: {
    dog: [
      '{animal} a pris ses marques en un rien de temps\u00A0! Les longues promenades, le panier moelleux et la place sur le canapé font désormais partie de notre quotidien. Merci d’avoir si bien pris soin de notre compagnon à quatre pattes.',
      'La maison a trouvé son équilibre avec {animal}\u00A0! Les séances de caresses, les jouets qui couinent et les retrouvailles joyeuses rythment maintenant nos journées. Nous sommes si reconnaissants\u00A0: vous avez pris soin de {animal} jusqu’à ce que nos chemins se croisent.',
      '{animal} a dormi d’une traite et accueille le facteur avec une queue qui n’en finit pas de frétiller. Merci pour tout ce que vous avez fait pour notre tendre compagnon.',
    ],
    cat: [
      '{animal} a élu domicile sur le rebord de fenêtre le plus ensoleillé de la maison et daigne partager le canapé avec nous. Merci d’avoir veillé sur notre compagnon jusqu’à ce que nos chemins se croisent.',
      'Il y a un nouveau coin préféré sur notre lit et une nouvelle petite voix dans la maison. {animal} ronronne de bonheur et nous sommes complètement sous le charme. Merci pour tout.',
      'Notre maison est plus douce avec {animal}\u00A0! Entre les gratouilles sous le menton, les siestes paisibles et les ronronnements discrets, notre quotidien a changé. Merci d’avoir pris soin de {animal} jusqu’à ce que nous nous trouvions.',
    ],
  },
  generated: {
    homes: [
      'Un appartement lumineux avec un coin fenêtre',
      'Une maison joyeuse avec un jardin clôturé',
      'Un foyer paisible avec un coin lecture',
      'Un petit appartement douillet aux tapis moelleux',
      'Une maison familiale avec de l’espace pour courir',
      'Un loft tranquille avec de hautes étagères',
      'Une maison chaleureuse qui sent bon les gâteaux',
      'Un foyer tout doux avec un cœur patient',
    ],
    quotes: [
      'J’espère depuis longtemps partager mon quotidien avec un rescapé qui a besoin d’un nouveau départ.',
      'Il y a de la place sur mon canapé et tout plein d’amour à partager.',
      'Je suis prêt·e à prendre mon temps et à laisser la confiance s’installer à son rythme.',
      'Mes journées sont un peu trop calmes — j’aimerais les partager avec un compagnon.',
      'J’ai des jouets, des friandises et une grande réserve de caresses à la maison.',
      'J’aimerais un ami pour les matins tranquilles et les longues promenades sans se presser.',
      'Une voisine m’a recommandé ce refuge, et je crois qu’elle avait raison.',
      'Je viens le cœur ouvert et les genoux prêts pour les câlins.',
    ],
    animalIntro: {
      dog: [
        'Un toutou ébouriffé qui a une histoire à raconter.',
        'Un chien au caractère tout doux, venu du nord de la ville.',
        'Un rescapé au regard malicieux, prêt pour un nouveau départ.',
        'Un gentil compagnon qui attend sa seconde chance.',
      ],
      cat: [
        'Un chat curieux au ronronnement doux et au regard attentif.',
        'Un tendre rescapé venu d’un coin tranquille du quartier.',
        'Un chat au regard malicieux, prêt pour un nouveau départ.',
        'Un doux compagnon qui attend sa seconde chance.',
      ],
    },
    traitLines: {
      gentle: 'Il a un tempérament tout doux et un faible pour les câlins paisibles.',
      playful: 'Il transforme chaque jouet en grande aventure.',
      shy: 'Il met un peu de temps à faire confiance, puis s’épanouit.',
      energetic: 'Il déborde d’énergie et adore se dépenser.',
      independent: 'Il aime son espace, mais choisit ses câlins avec soin.',
      cuddly: 'C’est un as de la sieste et un chauffe-genoux dévoué.',
      calm: 'Il reste serein dans une maison animée et adore les coins ensoleillés.',
      chatty: 'Il a toujours plein de choses à raconter.',
    },
    storyOpeners: {
      dog: [
        'Ce chien est arrivé d’une maison animée où il y avait toujours quelqu’un pour jouer et jamais assez de calme pour faire la sieste.',
        'Ce chien a grandi comme mascotte officieuse d’un atelier de quartier, où chaque visiteur avait droit à un accueil tout joyeux.',
        'Ce chien est né dans une famille d’accueil pleine de vie et découvre depuis les jouets, les friandises et les plaids moelleux.',
        'Ce chien a passé l’été comme compagnon de lecture dans une bibliothèque de quartier, blotti auprès de ceux qui avaient besoin d’un peu de courage.',
        'Ce chien est arrivé avec son jouet préféré et une réputation de promeneur infatigable, toujours prêt à transformer la moindre sortie en expédition.',
      ],
      cat: [
        'Ce chat vient d’une petite librairie tranquille, où la meilleure place était toujours celle près de l’étagère de poésie.',
        'Ce chat a grandi dans une cuisine familiale bien vivante et reste convaincu que chaque plan de travail mérite une inspection attentive.',
        'Ce chat était l’inspecteur officiel des coins ensoleillés d’une boulangerie de quartier, testant chaque place chaude avant l’ouverture.',
        'Ce chat arrive d’une famille d’accueil où l’on aimait les longues siestes, les habitudes douces et la contemplation des fenêtres.',
        'Ce chat a passé son premier chapitre dans une grande maison partagée et a appris à saluer chaque nouvelle journée selon son humeur.',
      ],
    },
    storyWishes: [
      'Aujourd’hui, il espère un foyer patient, avec un coin douillet bien à lui et des gens qui aiment les amitiés qui prennent leur temps.',
      'Il est prêt pour un nouveau chapitre auprès de quelqu’un qui aime les matins calmes, les routines douces et le temps de faire connaissance.',
      'Il cherche maintenant un foyer où il y a de la place pour jouer, un endroit moelleux pour se reposer et quelqu’un qui laisse la confiance grandir à son rythme.',
      'Il rêve d’une maison chaleureuse au rythme régulier, avec quelques jouets préférés et un genou ou un coin de soleil qui l’attend.',
      'Il espère une famille qui saura célébrer les petites choses et lui laisser le temps et l’espace de se sentir pleinement chez soi.',
    ],
  },
};
