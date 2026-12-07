export const spaces = [
  {
    number: '01',
    icon: 'directions_bike',
    tone: 'teal',
    title: 'spaces.sledErgometerBay',
    badgeTone: 'gold',
  },
  {
    number: '02',
    icon: 'fitness_center',
    tone: 'paper',
    title: 'spaces.mainBarbellHall',
    description: 'spaces.powerRacksLiftingPlatformsCompetition',
    badgeTone: 'gold',
  },
  {
    number: '03',
    icon: 'sports_handball',
    tone: 'tan',
    title: 'spaces.oddLoadEnduranceDeck',
    description: 'spaces.carriesSandbagsAndPowerFocused',
    badgeTone: 'teal',
  },
  {
    number: '04',
    icon: 'directions_run',
    tone: 'red',
    title: 'spaces.turfSandbagAlley',
    badgeTone: 'paper',
  },
  {
    number: '05',
    icon: 'ac_unit',
    tone: 'paper',
    title: 'spaces.coldSteamCareBarrels',
    badgeTone: 'gold',
  },
  {
    number: '06',
    icon: 'sports_mma',
    tone: 'paper',
    title: 'spaces.18FootSparringRing',
    description: 'spaces.canvasFloorRigsHeavyBags',
    badgeTone: 'red',
  },
]

export const tracks = [
  {
    icon: 'fitness_center',
    tone: 'red',
    category: 'tracks.barbell',
    title: 'tracks.foundationalPowerlifting',
    description: 'tracks.squatBenchAndDeadliftProgressions',
    tag: 'tracks.power',
    duration: 'tracks.12Wks',
  },
  {
    icon: 'directions_run',
    tone: 'teal',
    category: 'tracks.workCapacity',
    title: 'tracks.anaerobicEngineLab',
    description: 'tracks.sprintsErgsAndThresholdIntervals',
    tag: 'tracks.engine',
    duration: 'tracks.8Wks',
  },
  {
    icon: 'bolt',
    tone: 'gold',
    category: 'tracks.strongman',
    title: 'tracks.oddObjectCarry',
    description: 'tracks.yokesSandbagsStonesAndHeavy',
    tag: 'tracks.load',
    duration: 'tracks.10Wks',
  },
  {
    icon: 'sports_mma',
    tone: 'red',
    category: 'tracks.footwork',
    title: 'tracks.oldSchoolPugilism',
    description: 'tracks.bagDrillsTimedRingRounds',
    tag: 'tracks.skill',
    duration: 'tracks.8Wks',
  },
  {
    icon: 'self_improvement',
    tone: 'teal',
    category: 'tracks.longevity',
    title: 'tracks.bulletproofMobility',
    description: 'tracks.jointControlLoadedStretchesAnd',
    tag: 'tracks.recovery',
    duration: 'tracks.ongoing',
  },
  {
    icon: 'emoji_events',
    tone: 'gold',
    category: 'tracks.intensity',
    title: 'tracks.classicIronHypertrophy',
    description: 'tracks.classicBodybuildingPrinciplesPairedWith',
    tag: 'tracks.hypertrophy',
    duration: 'tracks.12Wks',
  },
]

export const values = [
  {
    icon: 'military_tech',
    tone: 'red',
    title: 'values.calibratedSteel',
    description: 'values.competitionGradeSquatStandsDeadlift',
  },
  {
    icon: 'workspace_premium',
    tone: 'teal',
    title: 'values.veteranMentors',
    description: 'values.experiencedPowerliftersAndTrackCoaches',
  },
  {
    icon: 'ac_unit',
    tone: 'gold',
    title: 'values.thermalContrast',
    description: 'values.cedarSteamBarrelsColdWater',
  },
  {
    icon: 'verified',
    tone: 'ink',
    title: 'values.cappedRoster',
    description: 'values.weLimitTotalMembershipsSo',
  },
]

export const testimonials = [
  {
    name: 'Trevor Nivales',
    label: 'testimonials.since2016',
    quote: 'testimonials.added40LbsToMy',
  },
  {
    name: 'Simone Vance',
    label: 'testimonials.foundryPrivate',
    quote: 'testimonials.noWaitingForASquat',
  },
  {
    name: 'Arthur Pendleton',
    label: 'testimonials.openFloor',
    quote: 'testimonials.theSaturdaySledAndMobility',
  },
]

export const coaches = [
  {
    name: 'Hank Callahan',
    icon: 'fitness_center',
    tone: 'red',
    credential: 'USAPL',
    title: 'coaches.headPowerliftingCoach',
    description: 'coaches.squatBenchDeadliftStrongman',
    trackIcon: 'fitness_center',
  },
  {
    name: 'Mara Lin-Cruz',
    icon: 'timer',
    tone: 'teal',
    credential: 'CSCS',
    title: 'coaches.engineEnduranceCoach',
    description: 'coaches.sprintsThresholdTrackWork',
    trackIcon: 'timer',
  },
  {
    name: 'Peter Mercer',
    icon: 'sports_mma',
    tone: 'red',
    credential: 'USA Boxing',
    title: 'coaches.boxingFootworkCoach',
    description: 'coaches.glovesRingCraftHeavyBag',
    trackIcon: 'fitness_center',
  },
  {
    name: 'Clara Lindqvist',
    icon: 'self_improvement',
    tone: 'teal',
    credential: 'DPT',
    title: 'coaches.jointHealthMobility',
    description: 'coaches.tendonCareActiveRecovery',
    trackIcon: 'timer',
  },
]

export const plans = [
  {
    name: 'Foundry Private',
    price: 185,
    description: 'plans.fullFacilityAccess11',
    features: [
      'plans.everythingInGuildFull',
      'plans.weekly1On1Coaching',
      'plans.assignedBrassLockerLaundry',
      'plans.quarterlyForcePlateAssessment',
      'plans.priorityRecoverySuiteBooking',
    ],
    action: 'plans.applyForPrivate',
  },
  {
    name: 'Guild Full',
    featured: true,
    price: 95,
    description: 'plans.unlimitedAccessToAllCoached',
    features: [
      'plans.everythingInOpenFloor',
      'plans.unlimitedCoachedGroupTracks',
      'plans.custom12WeekLiftingCycle',
      'plans.cedarSteamColdPlungeAccess',
      'plans.2WeekendGuestPassesMonthly',
    ],
    action: 'plans.joinGuildFull',
  },
  {
    name: 'Open Floor',
    price: 45,
    description: 'plans.floorAccessToTheMain',
    features: [
      'plans.dailyFloorAccess6Am',
      'plans.competitionRacksKiloPlates',
      'plans.3DedicatedMovementZones',
      'plans.chalkBeltsBandsIncluded',
    ],
    action: 'plans.selectOpenFloor',
  },
]

export const hours = ['hours.earlyMorning600Am', 'hours.midday1100Am3', 'hours.evening400Pm9']

export const clubStats = [
  { value: '40+', label: 'stats.yearsOfIron' },
  { value: '1,850', label: 'stats.activeMembers' },
  { value: '18', label: 'stats.coachedChannels' },
  { valueKey: 'stats.16Hrs', label: 'stats.dailyFloorAccess' },
]
