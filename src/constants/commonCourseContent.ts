import { Course } from "../types";

export const COMMON_COURSES: Record<string, Partial<Course>> = {
  "anatomie-du-systeme-cardiorespiratoire": {
    title: "Anatomie du système cardiorespiratoire",
    preamble: "Une exploration magistrale de l'unité fonctionnelle vitale : le couplage cœur-poumons et la dynamique des fluides gazeux.",
    definition: "Le système cardiorespiratoire constitue l'appareil d'échange et de transport de l'homéostasie gazeuse, orchestrant la perfusion tissulaire en oxygène et l'épuration du dioxyde de carbone.",
    explanation: `### I. Architecture Pulmonaire et Hématose
Le système respiratoire est une structure fractale optimisée pour l'échange de surface.
*   **Voies de Conduction :** La trachée se divise en 23 générations de dichotomies bronchiques, des bronches souches aux bronchioles terminales.
*   **Zone Respiratoire :** Les alvéoles (approx. 300 millions) offrent une surface d'échange colossale de 70 à 100 m². 
*   **La Membrane Alvéolo-Capillaire :** D'une épaisseur de seulement 0.5 µm, elle permet une diffusion passive du gradient de pression des gaz.

### II. Dynamique Cardiaque : La Double Pompe
Le cœur est logé dans le médiastin et fonctionne comme un muscle creux synchrone :
1.  **Hémodynamique Droite :** Basse pression, propulse le sang désoxygéné vers la petite circulation (artères pulmonaires).
2.  **Hémodynamique Gauche :** Haute pression, assure la perfusion systémique via l'aorte. Sa paroi ventriculaire est trois fois plus épaisse que la droite pour vaincre les résistances vasculaires périphériques.

### III. Couplage et Régulation
La régulation est assurée par le système nerveux autonome et des capteurs chimiques :
*   **Système Sympathique :** Augmente la fréquence (chronotrope +) et la force (inotrope +).
*   **Système Parasympathique :** Assure le repos et la récupération.
*   **Chémorécepteurs :** Situés dans la crosse aortique et le glomus carotidien, ils détectent les variations de pH, de PaCO2 et de PaO2.`,
    examples: [
      "Analyse de la courbe de dissociation de l'hémoglobine (Effet Bohr).",
      "Évaluation de la compliance pulmonaire dans le cadre d'une BPCO.",
      "Étude des pressions intracardiaques par cathétérisme droit."
    ],
    summary: "Points clés à retenir :\n1. Le couplage cœur-poumon assure l'homéostasie gazeuse.\n2. L'alvéole est l'unité d'échange par excellence.\n3. Le cœur gauche propulse le sang oxygéné sous haute pression.\n4. La régulation repose sur des capteurs chimiques de pH et de CO2.",
    quiz: [
      {
        question: "Quelle est l'unité fonctionnelle du poumon où se produisent les échanges gazeux ?",
        options: ["Le bronchiole", "L'alvéole", "La trachée", "Le pharynx"],
        correctAnswer: 1,
        explanation: "L'alvéole est le lieu précis de l'hématose par diffusion passive."
      },
      {
        question: "Quel vaisseau ramène le sang oxygéné des poumons vers l'oreillette gauche ?",
        options: ["L'artère pulmonaire", "La veine cave", "Les veines pulmonaires", "L'aorte"],
        correctAnswer: 2,
        explanation: "Les veines pulmonaires sont les seules veines de l'organisme à transporter du sang riche en oxygène."
      },
      {
        question: "Quelle structure sépare le cœur droit du cœur gauche ?",
        options: ["Le septum", "La valvule mitrale", "Le péricarde", "Le diaphragme"],
        correctAnswer: 0,
        explanation: "Le septum inter-ventriculaire et inter-auriculaire empêche le mélange des sangs artériel et veineux."
      },
      {
        question: "Quel gaz stimule principalement le centre respiratoire lors d'un effort ?",
        options: ["L'oxygène (O2)", "L'azote (N2)", "Le dioxyde de carbone (CO2)", "Le monoxyde de carbone (CO)"],
        correctAnswer: 2,
        explanation: "L'augmentation de la PaCO2 (et la baisse du pH) est le principal stimulus de la ventilation."
      },
      {
        question: "Quel est le rôle principal du surfactant alvéolaire ?",
        options: ["Transport du CO2", "Réduire la tension superficielle", "Lubrification de la plèvre", "Filtration des poussières"],
        correctAnswer: 1,
        explanation: "Le surfactant empêche l'effondrement des alvéoles à l'expiration (atélectasie)."
      },
      {
        question: "Où se situe précisément le cœur dans le thorax ?",
        options: ["Dans l'abdomen", "Dans le médiastin", "Dans la cavité pleurale", "Derrière le foie"],
        correctAnswer: 1,
        explanation: "Le cœur est situé dans le médiastin moyen, entre les deux poumons."
      },
      {
        question: "Quelle valve sépare l'oreillette gauche du ventricule gauche ?",
        options: ["Valve tricuspide", "Valve mitrale", "Valve aortique", "Valve pulmonaire"],
        correctAnswer: 1,
        explanation: "La valve mitrale (ou bicuspide) assure l'étanchéité entre l'oreillette et le ventricule gauche."
      },
      {
        question: "Qu'est-ce que l'espace mort anatomique ?",
        options: ["L'alvéole bouchée", "Le volume des voies de conduction sans échanges", "Le volume résiduel", "La trachée lors d'une apnée"],
        correctAnswer: 1,
        explanation: "C'est le volume d'air dans les voies aériennes qui ne participe pas aux échanges gazeux (nez à bronchioles)."
      },
      {
        question: "Quelle est la fonction du péricarde ?",
        options: ["La contraction cardiaque", "La conduction électrique", "L'enveloppe protectrice et lubrifiante", "La filtration du sang"],
        correctAnswer: 2,
        explanation: "Le péricarde est le sac séreux qui entoure le cœur pour limiter son expansion et le protéger."
      },
      {
        question: "Quelle artère transporte du sang désoxygéné (veineux) ?",
        options: ["L'aorte", "L'artère carotide", "L'artère pulmonaire", "L'artère fémorale"],
        correctAnswer: 2,
        explanation: "L'artère pulmonaire transporte le sang pauvre en oxygène du ventricule droit vers les poumons."
      }
    ]
  },
  "modelisation-pharmacocinetique-adme": {
    title: "Modélisation pharmacocinétique (ADME)",
    preamble: "L'étude quantitative du devenir des xénobiotiques dans l'organisme : du concept à la modélisation mathématique.",
    definition: "La pharmacocinétique modélise l'évolution temporelle des concentrations plasmatiques selon les phases d'Absorption, Distribution, Métabolisme et Élimination.",
    explanation: `### I. Phases Cinetiques Fondamentales
1.  **Absorption :** Phénomène de transfert du médicament du site d'administration vers la circulation systémique. Influencée par le pH, la liposolubilité et les transporteurs membranaires (P-gp).
2.  **Distribution :** Répartition dans les différents compartiments organiques. Le Volume de Distribution (Vd) exprime l'intensité de la diffusion tissulaire.
3.  **Métabolisme :** Biotransformation, principalement hépatique (Phase I : Cytochromes P450 ; Phase II : Conjugaison).
4.  **Élimination :** Excrétion rénale, biliaire ou pulmonaire.

### II. Paramètres de Premier Ordre
*   **Clairance (Cl) :** Volume de plasma totalement épuré d'une substance par unité de temps.
*   **Demi-vie (t1/2) :** Temps nécessaire pour que la concentration plasmatique diminue de 50%.
*   **Constante d'élimination (Ke) :** Représente la vitesse d'élimination du médicament.`,
    examples: [
      "Calcul des doses d'entretien pour maintenir une concentration stable.",
      "Impact du premier passage hépatique sur la biodisponibilité orale.",
      "Modélisation bi-compartimentale de la digoxine."
    ],
    summary: "Points clés à retenir :\n1. ADME définit le devenir du médicament.\n2. La biodisponibilité (F) est totale en IV.\n3. Le Vd indique la diffusion tissulaire.\n4. La demi-vie dicte l'intervalle entre les doses.",
    quiz: [
      {
        question: "Quel paramètre représente la capacité d'épuration globale de l'organisme ?",
        options: ["Le Vd", "La Clairance", "La Demi-vie", "La constante Ke"],
        correctAnswer: 1,
        explanation: "La Clairance (Cl) est le paramètre clé de l'épuration plasmatique."
      },
      {
        question: "Si le Volume de Distribution (Vd) est de 500 Litres, cela signifie que :",
        options: ["Le médicament reste dans le sang", "Le médicament diffuse largement dans les tissus", "Le patient fait une rétention d'eau", "Le médicament est mal absorbé"],
        correctAnswer: 1,
        explanation: "Un Vd élevé (> 40L) indique une forte diffusion ou un stockage préférentiel dans les tissus."
      },
      {
        question: "Après combien de demi-vies considère-t-on que le médicament est totalement éliminé ?",
        options: ["2 demi-vies", "3 demi-vies", "5 à 7 demi-vies", "10 demi-vies"],
        correctAnswer: 2,
        explanation: "Après 5 demi-vies, plus de 95% du médicament est éliminé (règle des 5 T1/2)."
      },
      {
        question: "Quel organe est le siège principal du métabolisme des médicaments ?",
        options: ["Le rein", "Le poumon", "Le foie", "L'estomac"],
        correctAnswer: 2,
        explanation: "Le foie transforme les molécules via ses enzymes (cytochromes) pour faciliter leur élimination."
      },
      {
        question: "Quelle voie d'administration évite totalement le premier passage hépatique ?",
        options: ["Voie orale", "Voie intraveineuse", "Voie per-linguale", "Voie rectale"],
        correctAnswer: 1,
        explanation: "L'injection intraveineuse permet au médicament d'atteindre le sang sans passer par le système porte hépatique."
      },
      {
        question: "La phase d'absorption est principalement influencée par :",
        options: ["Le pH urinaire", "La liposolubilité de la molécule", "La vitesse de vidange gastrique", "Le nombre de cytochromes"],
        correctAnswer: 1,
        explanation: "Les molécules liposolubles franchissent plus facilement les membranes cellulaires par diffusion passive."
      },
      {
        question: "Une liaison forte aux protéines plasmatiques comme l'albumine entraîne :",
        options: ["Une élimination plus rapide", "Une baisse de la fraction libre active", "Une biodisponibilité nulle", "Une métabolisation accrue"],
        correctAnswer: 1,
        explanation: "Seule la fraction libre (non liée) est capable de diffuser vers les tissus et d'agir sur les récepteurs."
      },
      {
        question: "Le cycle entéro-hépatique a pour effet principal :",
        options: ["D'accélérer l'élimination", "De prolonger la durée d'action", "De détruire le foie", "De colorer les urines"],
        correctAnswer: 1,
        explanation: "La réabsorption intestinale d'un médicament excrété dans la bile rallonge son temps de présence dans l'organisme."
      },
      {
        question: "Qu'est-ce que la biodisponibilité (F) ?",
        options: ["Vitesse de métabolisme", "Fraction de la dose atteignant la circulation générale", "Capacité de stockage", "Vitesse de dissolution"],
        correctAnswer: 1,
        explanation: "F est le pourcentage de médicament qui arrive intact dans le sang. Elle est de 100% en IV."
      },
      {
        question: "Le Volume de Distribution (Vd) peut-il être supérieur au volume réel du corps ?",
        options: ["Oui, c'est un volume théorique", "Non, c'est impossible", "Seulement chez l'enfant", "Seulement pour l'eau"],
        correctAnswer: 0,
        explanation: "C'est une constante de proportionnalité qui peut dépasser largement les 70L si le produit est très stocké dans les graisses."
      }
    ]
  },
  "neuromanatomie-fonctionnelle": {
    title: "Neuromanatomie fonctionnelle",
    preamble: "Plongée dans la cartographie du cerveau humain : des aires motrices aux réseaux de la cognition.",
    definition: "La neuroanatomie fonctionnelle étudie la corrélation entre les structures du système nerveux et les fonctions physiologiques ou comportementales qu'elles supportent.",
    explanation: `### I. Organisation Macro-structurale
Le Système Nerveux Central (SNC) s'organise en cortex, noyaux gris centraux, tronc cérébral et moelle épinière.
*   **Lobe Frontal :** Fonctions exécutives, planification et motricité (Aire de Broadmann 4).
*   **Lobe Pariétal :** Intégration sensorielle et somesthésie.
*   **Lobe Temporal :** Audition, langage (Aire de Wernicke) et mémoire (Hippocampe).

### II. Les Réseaux de Communication
La substance blanche (axones myélinisés) assure la connectivité :
*   **Faisceau Pyramidal :** Commande motrice volontaire.
*   **Système Limbique :** Circuit des émotions et de la motivation.

### III. Plasticité Neuronale
Le cerveau n'est pas figé ; les connexions synaptiques se remodèlent constamment en fonction de l'apprentissage et de l'environnement (potentialisation à long terme).`,
    examples: [
      "Étude des aphasies suite à une lésion de l'aire de Broca.",
      "Localisation des centres de régulation du cycle éveil-sommeil dans l'hypothalamus.",
      "Rôle du cervelet dans la coordination et l'équilibre."
    ],
    summary: "Points clés à retenir :\n1. Le cortex frontal gère la décision.\n2. L'hippocampe est le siège de la mémoire.\n3. La substance blanche connecte les aires.\n4. Le tronc cérébral contrôle les fonctions vitales.",
    quiz: [
      {
        question: "Quelle zone du cerveau est principalement responsable de la mémoire à long terme ?",
        options: ["Le cervelet", "L'hippocampe", "Le bulbe rachidien", "Le thalamus"],
        correctAnswer: 1,
        explanation: "L'hippocampe est essentiel pour la consolidation des souvenirs."
      },
      {
        question: "Quelle structure relie les deux hémisphères cérébraux ?",
        options: ["Le corps calleux", "Le cervelet", "L'hypothalamus", "Le pont de Varole"],
        correctAnswer: 0,
        explanation: "Le corps calleux est le principal faisceau de fibres permettant la communication inter-hémisphérique."
      },
      {
        question: "Quel lobe contient l'aire visuelle primaire ?",
        options: ["Lobe Frontal", "Lobe Pariétal", "Lobe Occipital", "Lobe Temporal"],
        correctAnswer: 2,
        explanation: "Le lobe occipital, situé à l'arrière du cerveau, traite les informations visuelles."
      },
      {
        question: "Quel neurotransmetteur est principalement impliqué dans le circuit de la récompense ?",
        options: ["Sérotonine", "GABA", "Dopamine", "Acétylcholine"],
        correctAnswer: 2,
        explanation: "La dopamine est le messager clé du plaisir et de la motivation."
      },
      {
        question: "Quelle structure régule les fonctions vitales comme la respiration et le rythme cardiaque ?",
        options: ["Le cortex", "Le tronc cérébral (bulbe)", "L'hippocampe", "Le thalamus"],
        correctAnswer: 1,
        explanation: "Le tronc cérébral contient les centres nerveux autonomes indispensables à la vie."
      },
      {
        question: "Qu'est-ce que la gaine de myéline ?",
        options: ["Un muscle", "Un isolant graisseux accélérant l'influx", "Un récepteur sensoriel", "Une neurotoxine"],
        correctAnswer: 1,
        explanation: "La myéline permet une conduction 'saltatoire' beaucoup plus rapide du signal électrique."
      },
      {
        question: "La dégénérescence des neurones dopaminergiques de la substance noire caractérise :",
        options: ["Alzheimer", "La maladie de Parkinson", "La sclérose en plaques", "Épilepsie"],
        correctAnswer: 1,
        explanation: "Ce manque de dopamine cause les troubles moteurs typiques de Parkinson."
      },
      {
        question: "Quel est le rôle principal du cervelet ?",
        options: ["La mémoire", "La coordination et l'équilibre", "Le langage", "L'odorat"],
        correctAnswer: 1,
        explanation: "Le cervelet ajuste la précision des mouvements et maintient la posture."
      },
      {
        question: "L'aire de Broca est dédiée à :",
        options: ["La compréhension du langage", "La production du langage parlé", "La vision des couleurs", "Le toucher"],
        correctAnswer: 1,
        explanation: "Une lésion ici empêche de parler correctement, même si on comprend tout."
      },
      {
        question: "Quel lobe gère les fonctions exécutives et la prise de décision ?",
        options: ["Frontal", "Pariétal", "Occipital", "Temporal"],
        correctAnswer: 0,
        explanation: "Le lobe frontal est le siège de la personnalité, du raisonnement et du contrôle moteur."
      }
    ]
  },
  "physiologie-renale-et-equilibre-hydrique": {
    title: "Physiologie rénale et équilibre hydrique",
    preamble: "L'ingénierie moléculaire du néphron : comment le corps régule sa propre pureté chimique.",
    definition: "Cette discipline étudie les mécanismes de filtration, réabsorption et sécrétion rénale assurant la stabilité électrolytique du plasma.",
    explanation: `### I. La Filtration Glomérulaire
Le glomérule agit comme un filtre sélectif. La Pression Artérielle pousse le plasma à travers la barrière de filtration.
*   **Débit de Filtration Glomérulaire (DFG) :** Indice majeur de la fonction rénale (Normal approx. 120 ml/min).

### II. Le Traitement Tubulaire
Le tubule réabsorbe 99% du filtrat initial.
*   **Tubule Proximal :** Réabsorbe glucose, acides aminés et la majorité du sodium.
*   **Anse de Henlé :** Concentration de l'urine par un mécanisme à contre-courant.
*   **Tubule Distal et Collecteur :** Régulation fine sous contrôle hormonal (Aldostérone et ADH).

### III. Équilibre Acido-Basique
Le rein régule le pH sanguin en réabsorbant les bicarbonates (HCO3-) et en excrétant des ions hydrogène (H+).`,
    examples: [
      "Analyse de l'osmolarité urinaire en cas de syndrome polyuro-polydipsique.",
      "Mécanisme d'action des diurétiques épargneurs de potassium.",
      "Adaptation du rein lors d'une acidose métabolique."
    ],
    summary: "Points clés à retenir :\n1. Le DFG mesure la santé rénale.\n2. Le tubule réabsorbe ce qui est vital.\n3. L'ADH régule la soif et l'eau.\n4. Le rein équilibre le pH sanguin.",
    quiz: [
      {
        question: "Où se produit la majorité de la réabsorption du glucose ?",
        options: ["Glomérule", "Tubule Proximal", "Anse de Henlé", "Urètre"],
        correctAnswer: 1,
        explanation: "Le glucose est normalement réabsorbé en totalité par le tubule contourné proximal."
      },
      {
        question: "Quelle hormone est sécrétée par le rein pour stimuler la production de globules rouges ?",
        options: ["Rénine", "Érythropoïétine (EPO)", "Insuline", "Cortisol"],
        correctAnswer: 1,
        explanation: "En cas d'hypoxie, le rein produit l'EPO pour augmenter la capacité de transport d'oxygène par le sang."
      },
      {
        question: "Quel est l'effet de l'aldostérone sur le rein ?",
        options: ["Excrétion de sodium", "Réabsorption de sodium et d'eau", "Baisse de la tension", "Production d'albumine"],
        correctAnswer: 1,
        explanation: "L'aldostérone favorise la rétention de sel et d'eau, augmentant ainsi la pression artérielle."
      },
      {
        question: "Quel ion est le principal déterminant de l'osmolarité extracellulaire ?",
        options: ["Potassium", "Sodium", "Calcium", "Chlore"],
        correctAnswer: 1,
        explanation: "Le sodium (et ses anions) représente plus de 90% des solutés du milieu extérieur."
      },
      {
        question: "La filtration glomérulaire est-elle un mécanisme actif consommant de l'ATP ?",
        options: ["Oui", "Non, c'est un mécanisme passif", "Seulement la nuit", "Seulement chez l'adulte"],
        correctAnswer: 1,
        explanation: "Elle dépend uniquement du gradient de pression hydrostatique entre le sang et la capsule."
      },
      {
        question: "Quelle structure du néphron permet de concentrer l'urine par un gradient osmotique ?",
        options: ["Capsule de Bowman", "Anse de Henlé", "Urètre", "Tubule contourné proximal"],
        correctAnswer: 1,
        explanation: "Le mécanisme à contre-courant dans l'anse de Henlé crée l'hyperosmolarité médullaire."
      },
      {
        question: "Quel est l'effet d'une acidose métabolique sur la fréquence respiratoire ?",
        options: ["Baisse (hypoventilation)", "Augmentation (hyperventilation)", "Aucun changement", "Arrêt complet"],
        correctAnswer: 1,
        explanation: "Le corps tente d'éliminer le CO2 (acide) pour compenser le pH bas (respiration de Kussmaul)."
      },
      {
        question: "Où agissent les diurétiques de l'anse comme le furosémide ?",
        options: ["Tubule proximal", "Branche ascendante de l'anse de Henlé", "Canal collecteur", "Vessie"],
        correctAnswer: 1,
        explanation: "Ils bloquent le co-transporteur Na-K-2Cl, provoquant une forte perte d'eau et de sel."
      },
      {
        question: "Quel volume de plasma les reins filtrent-ils environ par jour ?",
        options: ["1.5 Litre", "180 Litres", "5 Litres", "50 Litres"],
        correctAnswer: 1,
        explanation: "Les 180L de filtrat glomérulaire (urine primitive) sont réabsorbés à 99%."
      },
      {
        question: "Quel est le pH normal du sang artériel ?",
        options: ["7.0", "7.40", "8.2", "6.5"],
        correctAnswer: 1,
        explanation: "Le pH doit être maintenu très précisément entre 7.35 et 7.45."
      }
    ]
  },
  "hemostase-et-coagulation-complexe": {
    title: "Hémostase et coagulation complexe",
    preamble: "L'art de l'équilibre fluide : comment le sang prévient l'hémorragie sans provoquer de thrombose.",
    definition: "L'hémostase est l'ensemble des phénomènes biologiques concourant à l'arrêt des saignements, divisé en hémostase primaire, coagulation plasmatique et fibrinolyse.",
    explanation: `### I. Hémostase Primaire
C'est le temps vasculo-plaquettaire.
*   **Vasoconstriction réflexe :** Réduit le débit local.
*   **Adhésion plaquettaire :** Via le facteur von Willebrand.
*   **Agrégation plaquettaire :** Formation du clou hémostatique (thrombus blanc).

### II. Cascade de Coagulation
Formation du réseau de fibrine (thrombus rouge).
*   **Voie Intrinsèque et Extrinsèque :** Convergence vers le facteur X activé.
*   **Thrombine :** Enzyme centrale transformant le fibrinogène en fibrine.

### III. Fibrinolyse et Régulation
Le caillot doit être dissous une fois la cicatrisation entamée (Plasmine). L'équilibre est maintenu par des anticoagulants naturels (Antithrombine, Protéine C).`,
    examples: [
      "Interprétation d'un temps de Quick (INR) sous traitement AVK.",
      "Mécanisme de la Maladie de von Willebrand.",
      "Analyse de l'effet de l'aspirine sur l'agrégation plaquettaire."
    ],
    summary: "Points clés à retenir :\n1. L'hémostase est un équilibre dynamique.\n2. La thrombine est l'enzyme pivot.\n3. La fibrine consolide le caillot.\n4. La plasmine assure la fibrinolyse.",
    quiz: [
      {
        question: "Quelle enzyme transforme le fibrinogène en fibrine ?",
        options: ["La thrombine", "L'héparine", "Le plasminogène", "Le calcium"],
        correctAnswer: 0,
        explanation: "La thrombine est l'enzyme clé du stade final de la coagulation."
      },
      {
        question: "Quelle est la durée de vie moyenne d'une plaquette dans le sang ?",
        options: ["24 heures", "2 à 3 jours", "7 à 10 jours", "120 jours"],
        correctAnswer: 2,
        explanation: "Les plaquettes vivent environ une semaine avant d'être éliminées par la rate."
      },
      {
        question: "Quel facteur est nécessaire à l'adhésion des plaquettes au vaisseau lésé ?",
        options: ["Facteur VIII", "Facteur von Willebrand", "Fibrinogène", "Prothrombine"],
        correctAnswer: 1,
        explanation: "Le facteur vWF sert de 'pont' entre le sous-endothélium et les plaquettes."
      },
      {
        question: "Quel ion est un co-facteur indispensable dans presque toutes les étapes de la coagulation ?",
        options: ["Fer", "Magnésium", "Potassium", "Calcium (Facteur IV)"],
        correctAnswer: 3,
        explanation: "Le calcium est crucial, c'est pourquoi on utilise des chélateurs pour conserver le sang liquide."
      },
      {
        question: "La fibrinolyse est assurée par quelle enzyme ?",
        options: ["Thrombine", "Plasmine", "Héparine", "Vitamine K"],
        correctAnswer: 1,
        explanation: "La plasmine digère le réseau de fibrine pour dissoudre le caillot une fois inutile."
      },
      {
        question: "Quel organe synthétise la majorité des facteurs de coagulation ?",
        options: ["La rate", "Le foie", "La moelle osseuse", "Le rein"],
        correctAnswer: 1,
        explanation: "Une insuffisance hépatique grave entraîne souvent un risque hémorragique."
      },
      {
        question: "Quel examen permet de surveiller un traitement par Antivitamines K (AVK) ?",
        options: ["TCA", "INR (dérivé du Temps de Quick)", "Numération plaquettaire", "Temps de Saignement"],
        correctAnswer: 1,
        explanation: "L'INR permet de normaliser le résultat et de s'assurer que le sang est assez 'sec'."
      },
      {
        question: "Quelle substance naturelle produite par l'endothélium inhibe l'agrégation plaquettaire ?",
        options: ["Thromboxane A2", "Prostacycline (PGI2)", "Adrénaline", "Collagène"],
        correctAnswer: 1,
        explanation: "La prostacycline empêche la formation de caillots sur des zones saines du vaisseau."
      },
      {
        question: "Le 'clou hémostatique' est le résultat de :",
        options: ["L'hémostase primaire", "La coagulation", "La fibrinolyse", "La cicatrisation"],
        correctAnswer: 0,
        explanation: "L'hémostase primaire aboutit à l'agrégation des plaquettes (thrombus blanc)."
      },
      {
        question: "Quel est l'effet de l'aspirine sur les plaquettes ?",
        options: ["Elle les détruit", "Elle bloque leur agrégation", "Elle stimule leur production", "Elle n'a aucun effet"],
        correctAnswer: 1,
        explanation: "L'aspirine inhibe la synthèse du Thromboxane A2 de façon irréversible."
      }
    ]
  },
  "antibiotiques-de-derniere-generation": {
    title: "Antibiotiques de dernière génération",
    preamble: "La contre-attaque scientifique face aux résistances bactériennes : nouveaux arsenaux pour infections complexes.",
    definition: "Cette classe regroupe les molécules récemment développées pour contourner les mécanismes de résistance (Bêta-lactamases à spectre élargi, carbapénémases).",
    explanation: `### I. Nouveaux Inhibiteurs de Bêta-lactamases
L'association de molécules classiques avec de nouveaux inhibiteurs (Avibactam, Vaborbactam).
*   **Ceftazidime/Avibactam :** Efficace contre les entérobactéries productrices de KPC.

### II. Nouvelles Classes et Dérivés
*   **Sidérotophores :** Antibiotiques (Cefidérocol) utilisant les systèmes de transport du fer bactérien pour pénétrer la membrane.
*   **Lipoglycopeptides :** Version améliorée de la Vancomycine avec une demi-vie longue (ex: Dalbavancine).

### III. Stratégie d'Épargne
L'utilisation de ces molécules est strictement réservée pour préserver leur efficacité et limiter l'émergence de "super-bactéries".`,
    examples: [
      "Traitement d'une pneumopathie à Pseudomonas multi-résistant.",
      "Gestion d'une infection urinaire compliquée à germe producteur de BLSE.",
      "Utilisation des nouveaux agents dans les protocoles d'impasse thérapeutique."
    ],
    summary: "Points clés à retenir :\n1. Les nouveaux inhibiteurs bravent les bêta-lactamases.\n2. Le Cefidérocol utilise le transport du fer.\n3. Les lipoglycopeptides offrent une action prolongée.\n4. La résistance impose un usage raisonné.",
    quiz: [
      {
        question: "Citez un antibiotique utilisant le 'cheval de Troie' (fer) pour entrer dans la bactérie :",
        options: ["Pénicilline", "Cefidérocol", "Amoxicilline", "Vancomycine"],
        correctAnswer: 1,
        explanation: "Le Cefidérocol est un sidérotrophore qui utilise le transport du fer."
      },
      {
        question: "Quel est l'avantage majeur des nouveaux lipoglycopeptides (ex: Dalbavancine) ?",
        options: ["Leur bas prix", "Leur demi-vie très longue", "Leur action sur les virus", "Leur prise orale"],
        correctAnswer: 1,
        explanation: "Leur demi-vie permet parfois une dose unique pour traiter une infection cutanée complexe."
      },
      {
        question: "Contre quel mécanisme de résistance l'Avibactam est-il particulièrement utile ?",
        options: ["Les pompes à efflux", "Les mutations des porines", "Les bêta-lactamases (KPC)", "La modification de la cible"],
        correctAnswer: 2,
        explanation: "L'Avibactam restaure l'activité de la ceftazidime contre de nombreuses carbapénémases."
      },
      {
        question: "L'association Ceftolozane/Tazobactam est le traitement de référence pour :",
        options: ["Les staphylocoques dorés", "Les Pseudomonas aeruginosa multi-résistants", "La grippe", "La tuberculose"],
        correctAnswer: 1,
        explanation: "C'est une arme puissante contre le bacille pyocyanique résistant aux carbapénèmes."
      },
      {
        question: "Quel est le mode d'action principal du Linezolide ?",
        options: ["Inhibition de la synthèse de la paroi", "Inhibition de la synthèse protéique (50S)", "Destruction de l'ADN", "Blocage de la respiration"],
        correctAnswer: 1,
        explanation: "C'est un antibiotique de la famille des oxazolidinones agissant sur le ribosome."
      },
      {
        question: "Les carbapénémases sont des enzymes qui détruisent :",
        options: ["Seulement la pénicilline", "Quasiment toutes les bêta-lactamines", "Les aminosides", "Les parois fongiques"],
        correctAnswer: 1,
        explanation: "Elles représentent un défi majeur car elles rendent inefficaces nos meilleures molécules."
      },
      {
        question: "Une 'BLSE' signifie :",
        options: ["Bactérie Libérant des Sels Élevés", "Bêta-Lactamase à Spectre Élargi", "Bactérie Logée dans le Système Entérique", "Bactérie Liée au Sang Étranger"],
        correctAnswer: 1,
        explanation: "Ces enzymes confèrent une résistance à presque toutes les céphalosporines."
      },
      {
        question: "Le mécanisme d'action de la Vancomycine cible :",
        options: ["Le ribosome", "L'ADN gyrase", "Le peptidoglycane de la paroi", "La membrane mitochondriale"],
        correctAnswer: 2,
        explanation: "Elle empêche la réticulation du peptidoglycane chez les bactéries Gram positif."
      },
      {
        question: "Pourquoi limite-t-on l'usage des nouveaux antibiotiques ?",
        options: ["Car ils sont toxiques", "Pour éviter l'apparition de nouvelles résistances", "Car ils sentent mauvais", "Pour faire des économies"],
        correctAnswer: 1,
        explanation: "L'épargne antibiotique est cruciale pour garder ces 'molécules de secours' efficaces."
      },
      {
        question: "La résistance bactérienne par 'efflux' consiste à :",
        options: ["Digérer l'antibiotique", "Pomper l'antibiotique hors de la cellule", "Changer la serrure du récepteur", "S'entourer de calcaire"],
        correctAnswer: 1,
        explanation: "La bactérie utilise des pompes membranaires actives pour rejeter l'intrus."
      }
    ]
  },
  "cycle-de-krebs-et-phosphorylation-oxydative": {
    title: "Cycle de Krebs et phosphorylation oxydative",
    preamble: "La centrale énergétique de la cellule : comprendre la production d'ATP à travers la mitochondrie.",
    definition: "Le cycle de Krebs (ou cycle de l'acide citrique) est une série de réactions biochimiques permettant l'oxydation de l'acétyl-CoA pour produire des transporteurs d'électrons (NADH, FADH2) essentiels à la chaîne respiratoire.",
    explanation: `### I. Le Cycle de Krebs : Le Carrefour Métabolique
Situé dans la matrice mitochondriale, le cycle transforme l'énergie chimique des nutriments en pouvoir réducteur.
1.  **Entrée :** Condensation de l'Acétyl-CoA avec l'oxaloacétate.
2.  **Décarboxylations :** Libération de 2 molécules de CO2.
3.  **Bilan par tour :** 3 NADH, 1 FADH2, 1 GTP (ATP).

### II. La Chaîne de Transport des Électrons
Située dans la membrane interne, elle utilise le gradient de protons créé par le passage des électrons.
*   **Les Complexes (I à IV) :** Assurent le transfert vers l'Oxygène (accepteur final).
*   **ATP Synthase :** Turbine moléculaire produisant l'ATP par force proton-motrice.

### III. Importance Clinique et Pharmacologique
De nombreuses toxines (cyanure) et médicaments interfèrent avec ces processus, provoquant des acidoses lactiques ou une faillite énergétique.`,
    examples: [
      "Inhibition du complexe IV par le cyanure.",
      "Impact des maladies mitochondriales sur les tissus à haute demande (muscle, cerveau).",
      "Rôle des biomarqueurs comme le lactate dans le choc septique."
    ],
    summary: "Points clés à retenir :\n1. Le Cycle de Krebs se déroule dans la mitochondrie.\n2. Il produit du NADH et FADH2 (pouvoir réducteur).\n3. L'ATP Synthase est le moteur final de l'énergie.\n4. L'oxygène est l'accepteur final d'électrons.",
    quiz: [
      {
        question: "Où se déroule précisément le cycle de Krebs ?",
        options: ["Cytoplasme", "Noyau", "Matrice mitochondriale", "Réticulum endoplasmique"],
        correctAnswer: 2,
        explanation: "Le cycle de Krebs a lieu au cœur de la mitochondrie, dans sa matrice."
      },
      {
        question: "Combien de molécules de CO2 sont libérées par un tour complet du cycle de Krebs ?",
        options: ["1", "2", "3", "4"],
        correctAnswer: 1,
        explanation: "Deux molécules de CO2 sont expulsées lors des étapes de décarboxylation oxydative."
      },
      {
        question: "Quelle molécule bloque l'utilisation de l'oxygène au niveau du Complexe IV ?",
        options: ["Le glucose", "Le cyanure", "L'aspirine", "La pénicilline"],
        correctAnswer: 1,
        explanation: "Le cyanure est un poison mitochondrial puissant qui bloque la chaîne respiratoire."
      },
      {
        question: "Quelle est la 'monnaie énergétique' universelle de la cellule ?",
        options: ["L'ADN", "L'ATP", "Le NADH", "Le cholestérol"],
        correctAnswer: 1,
        explanation: "L'Adénosine Triphosphate stocke l'énergie dans ses liaisons phosphates."
      },
      {
        question: "Quel est l'accepteur final d'électrons dans la chaîne respiratoire ?",
        options: ["L'eau", "L'oxygène (O2)", "Le glucose", "Le fer"],
        correctAnswer: 1,
        explanation: "L'oxygène se lie aux protons et électrons pour former de l'eau (H2O)."
      },
      {
        question: "L'enzyme qui produit l'ATP à partir du gradient de protons est :",
        options: ["L'hémoglobine", "L'ATP Synthase", "La lactase", "L'insuline"],
        correctAnswer: 1,
        explanation: "Elle fonctionne comme une turbine activée par le passage des ions H+."
      },
      {
        question: "En l'absence d'oxygène, le métabolisme dévie vers :",
        options: ["La photosynthèse", "La fermentation lactique", "Le stockage des graisses", "L'hibernation"],
        correctAnswer: 1,
        explanation: "La cellule produit moins d'ATP et génère du lactate, ce qui acidifie le milieu."
      },
      {
        question: "L'entrée dans le cycle de Krebs nécessite quelle molécule ?",
        options: ["Acétyl-CoA", "Lactose", "Urine", "Sérotonine"],
        correctAnswer: 0,
        explanation: "L'acétyl-CoA provient de la dégradation du glucose, des graisses ou des protéines."
      },
      {
        question: "Quel transporteur d'électrons produit 3 ATP dans la chaîne respiratoire ?",
        options: ["FADH2", "NADH,H+", "Glucose", "Ferritine"],
        correctAnswer: 1,
        explanation: "Le NADH cède ses électrons au complexe I, permettant un gradient de protons plus fort."
      },
      {
        question: "Où se situe la chaîne de transport des électrons ?",
        options: ["Membrane externe mitochondriale", "Membrane interne mitochondriale", "Dans le sang", "Dans le noyau"],
        correctAnswer: 1,
        explanation: "Les crêtes de la membrane interne offrent une grande surface pour ces protéines."
      }
    ]
  },
  "conception-assistee-par-ordinateur-drug-design": {
    title: "Conception assistée par ordinateur (Drug Design)",
    preamble: "L'ingénierie moléculaire du futur : quand l'algorithme rencontre le récepteur biologique.",
    definition: "Le Drug Design par ordinateur (CADD) utilise la modélisation moléculaire pour prédire l'affinité d'un candidat médicament pour une cible biologique spécifique.",
    explanation: `### I. Structure-Based Drug Design (SBDD)
Utilise la structure 3D connue du récepteur (obtenue par Rayons X ou RMN).
*   **Docking Moléculaire :** Simulation de l'amarrage de milliers de molécules dans la poche de liaison.
*   **Calcul d'Énergie Libre :** Prédiction de la force de liaison (Ki).

### II. Ligand-Based Drug Design (LBDD)
Utilisé quand la cible est inconnue.
*   **Pharmacophore :** Détermination de la signature chimique minimale requise pour l'activité.
*   **QSAR (Relation Structure-Activité Quantitative) :** Établissement de modèles statistiques corrélant structure et efficacité.

### III. Criblage Virtuel et Optimisation
Permet de réduire le temps et le coût de la R&D en sélectionnant uniquement les 'hits' les plus prometteurs pour la synthèse chimique réelle.`,
    examples: [
      "Découverte des inhibiteurs de la protéase du VIH.",
      "Optimisation de la sélectivité des inhibiteurs de tyrosine kinase (oncologie).",
      "Utilisation du Deep Learning pour prédire la toxicité ADMET."
    ],
    summary: "Points clés à retenir :\n1. Le CADD accélère la recherche moléculaire.\n2. Le Docking prédit l'affinité ligand-récepteur.\n3. SBDD se base sur la structure 3D de la cible.\n4. LBDD utilise des molécules actives connues.",
    quiz: [
      {
        question: "Comment appelle-t-on la simulation de l'amarrage d'une molécule sur sa cible ?",
        options: ["Le screening", "Le docking", "La synthèse", "La dialyse"],
        correctAnswer: 1,
        explanation: "Le docking est la technique clé pour prédire la position et l'affinité d'un ligand."
      },
      {
        question: "Que signifie l'acronyme QSAR ?",
        options: ["Qualité Sécurité Agilité Rapidité", "Quantitative Structure-Activity Relationship", "Quasi-Static Area Receptor", "Quick Selective Active Response"],
        correctAnswer: 1,
        explanation: "QSAR est une méthode statistique corrélant la structure chimique à l'activité biologique."
      },
      {
        question: "Quel domaine utilise massivement le CADD pour gagner des années de recherche ?",
        options: ["L'oncologie", "L'homéopathie", "La chirurgie", "L'ostéopathie"],
        correctAnswer: 0,
        explanation: "L'oncologie et l'infectiologie sont les plus grands utilisateurs de Drug Design rationnel."
      },
      {
        question: "Qu'est-ce qu'un 'Pharmacophore' ?",
        options: ["Une pharmacie spécialisée", "L'ensemble des caractéristiques chimiques nécessaires à l'activité", "Un appareil de mesure", "Un type de bactérie"],
        correctAnswer: 1,
        explanation: "C'est le 'plan' minimal (distances, groupes chimiques) pour qu'une molécule soit active."
      },
      {
        question: "Le criblage virtuel (Virtual Screening) permet de :",
        options: ["Remplacer le pharmacien", "Tester des millions de molécules par ordinateur", "Regarder des films en 3D", "Soigner à distance"],
        correctAnswer: 1,
        explanation: "Il réduit drastiquement le nombre de molécules à synthétiser et tester au laboratoire."
      },
      {
        question: "Une liaison médicament-récepteur 'réversible' est généralement :",
        options: ["Covalente", "Non-covalente (H-bonds, Van der Waals)", "Éternelle", "Irréparable"],
        correctAnswer: 1,
        explanation: "La majorité des médicaments agissent par des interactions faibles permettant leur détachement."
      },
      {
        question: "Que signifie SBDD ?",
        options: ["Simple Biology Data Design", "Structure-Based Drug Design", "Small Body Digital Device", "Slow Burning Drug Delivery"],
        correctAnswer: 1,
        explanation: "C'est la conception basée sur la structure 3D connue de la protéine cible."
      },
      {
        question: "Le 'De Novo Design' consiste à :",
        options: ["Acheter de vieilles molécules", "Construire une molécule à partir de rien dans le site actif", "Changer le nom d'un produit", "Faire des copies de génériques"],
        correctAnswer: 1,
        explanation: "L'algorithme assemble des fragments chimiques directement dans la poche de la cible."
      },
      {
        question: "Quel est le principal frein au Drug Design actuel ?",
        options: ["Le manque d'ordinateurs", "La difficulté de prédire la toxicité et le métabolisme réel", "Le prix du papier", "Le manque de récepteurs"],
        correctAnswer: 1,
        explanation: "Une molécule active in vitro peut être inactive ou toxique in vivo (problème ADMET)."
      },
      {
        question: "L'utilisation de l'intelligence artificielle en Drug Design vise à :",
        options: ["Remplacer le médecin", "Prédire les propriétés des molécules plus rapidement", "Écrire des ordonnances", "Vendre des médicaments"],
        correctAnswer: 1,
        explanation: "L'IA et le Deep Learning accélèrent la prédiction de l'activité et de la toxicité."
      }
    ]
  },
  "diabetologie-et-metabolisme-glucidique": {
    title: "Diabétologie et Métabolisme glucidique",
    preamble: "Au cœur des dérèglements endocriniens modernes : comprendre l'insuline, le glucagon et la pathologie diabétique.",
    definition: "La diabétologie étudie les troubles de l'homéostasie glycémique caractérisés par une hyperglycémie chronique résultant d'un défaut de sécrétion ou d'action de l'insuline.",
    explanation: `### I. Physiologie du Pancréas Endocrine
Le pancréas régule la glycémie via les Ilots de Langerhans :
*   **Cellules Bêta :** Sécrètent l'Insuline (hypoglycémiante, anabolique).
*   **Cellules Alpha :** Sécrètent le Glucagon (hyperglycémiant, catabolique).

### II. Classification du Diabète
1.  **Type 1 (DT1) :** Destruction auto-immune des cellules bêta. Carence absolue en insuline. Apparition brutale chez le sujet jeune.
2.  **Type 2 (DT2) :** Insulino-résistance suivie d'une carence relative. Fortement lié à l'obésité et au mode de vie.

### III. Complications Chroniques
L'hyperglycémie chronique provoque :
*   **Microangiopathie :** Rétinopathie (première cause de cécité), Néphropathie, Neuropathie.
*   **Macroangiopathie :** Infarctus du myocarde, AVC, Artériopathie des membres inférieurs (Pied diabétique).`,
    examples: [
      "Suivi de l'Hémoglobine glyquée (HbA1c) comme marqueur trimestriel.",
      "Gestion de l'acidocétose diabétique au service des urgences.",
      "Choix entre les ADO (Antidiabétiques Oraux) et les analogues de l'insuline."
    ],
    summary: "Points clés à retenir :\n1. L'insuline est la seule hormone hypoglycémiante.\n2. Le DT1 est auto-immun, le DT2 est métabolique.\n3. L'HbA1c reflète l'équilibre sur 3 mois.\n4. Les complications sont vasculaires et nerveuses.",
    quiz: [
      {
        question: "Quel test biologique permet de surveiller l'équilibre glycémique sur les 3 derniers mois ?",
        options: ["Glycémie à jeun", "Hémoglobine glyquée (HbA1c)", "Glycosurie", "Test de tolérance au glucose"],
        correctAnswer: 1,
        explanation: "L'HbA1c est le reflet de la glycémie moyenne sur la durée de vie des globules rouges (120 jours)."
      },
      {
        question: "Quelle hormone est sécrétée par les cellules Alpha du pancréas ?",
        options: ["L'insuline", "Le glucagon", "La somatostatine", "L'adrénaline"],
        correctAnswer: 1,
        explanation: "Le glucagon est l'hormone hyperglycémiante qui mobilise les réserves de glucose."
      },
      {
        question: "Quel est le risque majeur d'une dose excessive d'insuline ?",
        options: ["Une acidocétose", "Une hyperglycémie", "Une hypoglycémie", "Une hypertension"],
        correctAnswer: 2,
        explanation: "L'hypoglycémie est la complication aiguë la plus redoutée du traitement insulinique."
      },
      {
        question: "Le diabète de type 1 est principalement une maladie :",
        options: ["Liée à l'âge", "Auto-immune", "Liée à l'obésité", "Provoquée par le stress"],
        correctAnswer: 1,
        explanation: "Le système immunitaire détruit par erreur les cellules productrices d'insuline."
      },
      {
        question: "L'insulino-résistance est la caractéristique majeure du :",
        options: ["Diabète de type 1", "Diabète de type 2", "Diabète insipide", "Diabète gestationnel uniquement"],
        correctAnswer: 1,
        explanation: "Les cellules du corps (muscles, foie) répondent moins bien à l'insuline."
      },
      {
        question: "Une complication rénale du diabète s'appelle :",
        options: ["Néphropathie diabétique", "Rétinopathie", "Polydipsie", "Neuropathie"],
        correctAnswer: 0,
        explanation: "Le diabète est une cause majeure d'insuffisance rénale terminale."
      },
      {
        question: "Que signifie le terme 'polyurie' ?",
        options: ["Manger beaucoup", "Avoir trop de sang", "Uriner abondamment", "Perdre ses cheveux"],
        correctAnswer: 2,
        explanation: "C'est un symptôme classique de découverte d'un diabète (l'excès de sucre entraîne l'eau dans l'urine)."
      },
      {
        question: "L'insuline est-elle utilisable par voie orale (comprimés) ?",
        options: ["Oui", "Non, car c'est une protéine digérée par l'estomac", "Seulement chez l'adulte", "Seulement avec du lait"],
        correctAnswer: 1,
        explanation: "Comme toute protéine, elle serait découpée par les enzymes digestives avant d'agir."
      },
      {
          question: "Quelle est la valeur normale d'une glycémie à jeun ?",
          options: ["< 1.10 g/L", "> 2.00 g/L", "Entre 3 et 4 g/L", "Zéro"],
          correctAnswer: 0,
          explanation: "On définit le diabète au-delà de 1.26 g/L à jeun, contrôlé deux fois."
      },
      {
          question: "La 'macroangiopathie' diabétique touche :",
          options: ["Les petits vaisseaux de l'œil", "Les gros troncs artériels (cœur, cerveau)", "Les nerfs des pieds", "La peau"],
          correctAnswer: 1,
          explanation: "Elle multiplie les risques d'infarctus et d'AVC chez le patient diabétique."
      }
    ]
  },
  "hypertension-arterielle": {
    title: "Hypertension Artérielle (HTA)",
    preamble: "La gestion du risque cardiovasculaire majeur : physiopathologie, diagnostic et arsenal thérapeutique.",
    definition: "L'hypertension artérielle est une pathologie chronique définie par des pressions vasculaires systémiques excessivement élevées, augmentant le travail cardiaque.",
    explanation: `### I. Déterminants de la Pression Artérielle
La PA est le produit du débit cardiaque (DC) par les résistances périphériques (RPT).
*   **Régulation Courte :** Baroréflexe carotidien.
*   **Régulation Longue :** Système Rénine-Angiotensine-Aldostérone (SRAA).

### II. Classes Thérapeutiques de Premier Rang
La stratégie repose sur quatre piliers :
1.  **Inhibiteurs de l'Enzyme de Conversion (IEC) :** Bloquent l'Angiotensine II et protègent le rein.
2.  **Antagonistes des Récepteurs à l'Angiotensine II (ARA II) :** Alternative aux IEC si toux.
3.  **Inhibiteurs Calciques :** Vasodilatateurs artériels puissants.
4.  **Diurétiques Thiazidiques :** Diminuent la volémie.

### III. Complications Majeures
Une HTA non contrôlée aboutit inévitablement à l'hypertrophie ventriculaire gauche (HVG), l'insuffisance rénale terminale, l'AVC hémorragique ou la rétinopathie.`,
    examples: [
      "Prise en charge d'une poussée hypertensive sévère.",
      "Effet rebond à l'arrêt brutal des bêta-bloquants.",
      "Suivi de l'hyperkaliémie sous IEC et diurétiques épargneurs de potassium."
    ],
    summary: "Points clés à retenir :\n1. L'HTA est souvent asymptomatique ('tueur silencieux').\n2. Le SRAA est le pivot de la régulation long terme.\n3. Les IEC sont protecteurs rénaux.\n4. L'AVC est la complication la plus redoutée.",
    quiz: [
      {
        question: "Quel système hormonal est la cible principale des IEC ?",
        options: ["Système Insuline", "Système Rénine-Angiotensine-Aldostérone", "Système Adrénergique", "Système Thyroïdien"],
        correctAnswer: 1,
        explanation: "Le SRAA est le pivot de la régulation tensionnelle et de la volémie."
      },
      {
        question: "Quel effet secondaire classique des IEC peut mener à leur arrêt au profit des ARA II ?",
        options: ["Migraine", "Toux sèche", "Oedème des jambes", "Diarrhée"],
        correctAnswer: 1,
        explanation: "La toux sèche est induite par l'accumulation de bradykinine sous IEC."
      },
      {
        question: "Que signifie HVG dans le contexte de l'HTA ?",
        options: ["Hypertension Vive Gravidique", "Hypertrophie Ventriculaire Gauche", "Hépatite Virale Grave", "Hématome Vasculaire Géant"],
        correctAnswer: 1,
        explanation: "L'HVG est l'adaptation du muscle cardiaque face à une pression systémique trop élevée."
      },
      {
        question: "Le baroréflexe est un mécanisme de régulation :",
        options: ["À court terme", "À long terme", "Permanent et hormonal", "Uniquement nocturne"],
        correctAnswer: 0,
        explanation: "Les barorécepteurs réagissent en quelques secondes aux variations de pression."
      },
      {
        question: "L'hypertension est définie par des valeurs supérieures à :",
        options: ["120/80 mmHg", "140/90 mmHg", "160/100 mmHg", "200/120 mmHg"],
        correctAnswer: 1,
        explanation: "Au repos et lors de plusieurs mesures, 14/9 est le seuil diagnostique classique."
      },
      {
        question: "Quel organe est le principal régulateur de la pression artérielle à long terme ?",
        options: ["Le cœur", "Le rein", "Le foie", "La rate"],
        correctAnswer: 1,
        explanation: "Le rein gère la volémie (quantité d'eau) et sécrète la rénine."
      },
      {
        question: "Les diurétiques thiazidiques agissent en :",
        options: ["Bloquant le calcium", "Accélérant le cœur", "Favorisant l'élimination de sel et d'eau", "Détendant les muscles"],
        correctAnswer: 2,
        explanation: "En diminuant le volume de sang, ils mécaniquement la pression sur les parois."
      },
      {
        question: "Quelle est la principale complication aiguë d'une hypertension non traitée ?",
        options: ["L'obésité", "L'accident vasculaire cérébral (AVC)", "L'appendicite", "Le diabète"],
        correctAnswer: 1,
        explanation: "La rupture d'un vaisseau (hémorragie) ou un infarctus sont les risques majeurs."
      },
      {
        question: "Les bêta-bloquants agissent principalement en :",
        options: ["Vidant la vessie", "Diminuant la fréquence et le travail cardiaque", "Augmentant le sucre", "Bloquant le foie"],
        correctAnswer: 1,
        explanation: "Ils ralentissent le cœur et diminuent sa force de contraction."
      },
      {
        question: "L'HTA est souvent surnommée :",
        options: ["Le tueur silencieux", "Le mal du siècle", "La maladie bleue", "Le feu intérieur"],
        correctAnswer: 0,
        explanation: "Elle ne provoque souvent aucun symptôme visible avant la complication grave."
      }
    ]
  },
  "circuit-du-medicament-et-pharmacovigilance": {
    title: "Circuit du médicament et Pharmacovigilance",
    preamble: "De la fabrication au patient : sécuriser l'usage des produits de santé et surveiller les risques.",
    definition: "La réglementation pharmaceutique encadre la fabrication, la distribution et la dispensation du médicament, tout en assurant une surveillance continue des effets indésirables (pharmacovigilance).",
    explanation: `### I. Le Circuit du Médicament
Il garantit la qualité et la sécurité via plusieurs étapes :
1.  **Autorisation de Mise sur le Marché (AMM) :** Délivrée par l'ANSM ou l'EMA après évaluation du rapport bénéfice/risque.
2.  **Distribution :** En gros (grossistes-répartiteurs) ou en direct (laboratoires).
3.  **Dispensation :** Acte pharmaceutique associant l'analyse de l'ordonnance et l'information du patient.

### II. La Pharmacovigilance
C'est l'activité consistant à surveiller, évaluer et prévenir les effets indésirables.
*   **Notification Obligatoire :** Les médecins, pharmaciens et dentistes doivent déclarer sans délai tout effet indésirable suspecté.
*   **CRPV :** Centres Régionaux de Pharmacovigilance qui analysent les signalements.
*   **Enjeux :** Détecter des signaux faibles pour modifier l'AMM ou retirer un produit dangereux.

### III. Bioéthique et Essais Cliniques
Encadrés par la loi Jardé, les essais cliniques sur l'homme nécessitent le consentement libre et éclairé du patient et l'avis d'un CPP (Comité de Protection des Personnes).`,
    examples: [
      "Déclaration d'un choc anaphylactique suite à une injection de pénicilline.",
      "Vérification de la chaîne du froid pour les vaccins thermosensibles.",
      "Analyse des critères de 'Vente de médicaments en ligne'."
    ],
    summary: "Points clés à retenir :\n1. L'AMM est le sésame indispensable pour la commercialisation.\n2. La pharmacovigilance repose sur le signalement proactif.\n3. Le pharmacien est le dernier rempart de sécurité.\n4. La loi Jardé protège les participants aux essais.",
    quiz: [
      {
        question: "Quelle autorité délivre l'AMM au niveau européen ?",
        options: ["ANSM", "EMA", "OMS", "FDA"],
        correctAnswer: 1,
        explanation: "L'EMA (European Medicines Agency) coordonne les autorisations au niveau de l'UE."
      },
      {
        question: "Qui a l'obligation légale de notifier un effet indésirable ?",
        options: ["Seulement les patients", "Seulement le laboratoire", "Tout professionnel de santé", "Personne, c'est optionnel"],
        correctAnswer: 2,
        explanation: "La notification est une obligation légale pour les professionnels de santé dès lors qu'un effet est suspecté."
      },
      {
        question: "Quel organisme donne son avis éthique avant tout essai clinique sur l'homme ?",
        options: ["Le CPP", "Le tribunal", "Le maire", "L'ordre des médecins"],
        correctAnswer: 0,
        explanation: "Le Comité de Protection des Personnes (CPP) rend un avis obligatoire sur l'éthique et la sécurité du protocole."
      },
      {
        question: "Que signifie le terme 'effet indésirable' ?",
        options: ["Un effet recherché", "Une réaction nocive et non voulue", "Un effet qui ne dure pas", "Une erreur de dosage"],
        correctAnswer: 1,
        explanation: "C'est une réponse au médicament qui se produit aux doses normales d'utilisation."
      },
      {
        question: "Le rapport bénéfice/risque doit être :",
        options: ["Nul", "Défavorable", "Favorable", "Inconnu"],
        correctAnswer: 2,
        explanation: "Le médicament ne peut être autorisé que si son utilité dépasse ses dangers potentiels."
      },
      {
        question: "Une 'AMM' est valable :",
        options: ["Pour toujours", "5 ans (renouvelable)", "1 mois", "Seulement à l'hôpital"],
        correctAnswer: 1,
        explanation: "Elle fait l'objet de réévaluations régulières par les autorités de santé."
      },
      {
        question: "Le pharmacien d'officine effectue une 'analyse pharmacologique' pour :",
        options: ["Vendre plus", "Vérifier l'absence d'interactions dangereuses", "Tester le médicament", "Faire des prélèvements"],
        correctAnswer: 1,
        explanation: "C'est une étape cruciale de la dispensation pour la sécurité du patient."
      },
      {
        question: "La pharmacovigilance concerne :",
        options: ["Seulement les nouveaux vaccins", "Tous les médicaments commercialisés", "Seulement les médicaments interdits", "Seulement les antibiotiques"],
        correctAnswer: 1,
        explanation: "Tout produit de santé disposant d'une AMM est surveillé en continu."
      },
      {
        question: "Que signifie le terme 'Grossiste-Répartiteur' ?",
        options: ["Un médecin de campagne", "L'intermédiaire entre le laboratoire et la pharmacie", "Un fabricant de boites", "Un chirurgien"],
        correctAnswer: 1,
        explanation: "Ils assurent l'approvisionnement rapide des pharmacies sur tout le territoire."
      },
      {
        question: "La loi Jardé classe les recherches impliquant la personne humaine en combien de catégories ?",
        options: ["Une seule", "Trois catégories (selon le risque)", "Dix", "Aucune"],
        correctAnswer: 1,
        explanation: "Elles vont de la recherche interventionnelle (cat 1) à la recherche non-interventionnelle (cat 3)."
      }
    ]
  }
};
