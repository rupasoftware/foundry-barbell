export const navigation = [
  ['club', 'navigation.club'], ['spaces', 'navigation.spaces'],
  ['tracks', 'navigation.tracks'], ['philosophy', 'navigation.philosophy'],
  ['members', 'navigation.members'], ['coaches', 'navigation.coaches'],
  ['plans', 'navigation.plans'],
]

export const spaces = [
  ['01', 'directions_bike', 'teal', 'spaces.sledErgometerBay', ''],
  ['02', 'fitness_center', 'paper', 'spaces.mainBarbellHall', 'spaces.powerRacksLiftingPlatformsCompetition'],
  ['03', 'sports_handball', 'tan', 'spaces.oddLoadEnduranceDeck', 'spaces.carriesSandbagsAndPowerFocused'],
  ['04', 'directions_run', 'red', 'spaces.turfSandbagAlley', ''],
  ['05', 'ac_unit', 'paper', 'spaces.coldSteamCareBarrels', ''],
  ['06', 'sports_mma', 'paper', 'spaces.18FootSparringRing', 'spaces.canvasFloorRigsHeavyBags'],
]

export const tracks = [
  ['fitness_center', 'red', 'tracks.barbell', 'tracks.foundationalPowerlifting', 'tracks.squatBenchAndDeadliftProgressions', 'tracks.power', 'tracks.12Wks'],
  ['directions_run', 'teal', 'tracks.workCapacity', 'tracks.anaerobicEngineLab', 'tracks.sprintsErgsAndThresholdIntervals', 'tracks.engine', 'tracks.8Wks'],
  ['bolt', 'gold', 'tracks.strongman', 'tracks.oddObjectCarry', 'tracks.yokesSandbagsStonesAndHeavy', 'tracks.load', 'tracks.10Wks'],
  ['sports_mma', 'red', 'tracks.footwork', 'tracks.oldSchoolPugilism', 'tracks.bagDrillsTimedRingRounds', 'tracks.skill', 'tracks.8Wks'],
  ['self_improvement', 'teal', 'tracks.longevity', 'tracks.bulletproofMobility', 'tracks.jointControlLoadedStretchesAnd', 'tracks.recovery', 'tracks.ongoing'],
  ['emoji_events', 'gold', 'tracks.intensity', 'tracks.classicIronHypertrophy', 'tracks.classicBodybuildingPrinciplesPairedWith', 'tracks.hypertrophy', 'tracks.12Wks'],
]

export const values = [
  ['military_tech', 'red', 'values.calibratedSteel', 'values.competitionGradeSquatStandsDeadlift'],
  ['workspace_premium', 'teal', 'values.veteranMentors', 'values.experiencedPowerliftersAndTrackCoaches'],
  ['ac_unit', 'gold', 'values.thermalContrast', 'values.cedarSteamBarrelsColdWater'],
  ['verified', 'ink', 'values.cappedRoster', 'values.weLimitTotalMembershipsSo'],
]

export const testimonials = [
  ['Trevor Nivales', 'testimonials.since2016', 'testimonials.added40LbsToMy'],
  ['Simone Vance', 'testimonials.foundryPrivate', 'testimonials.noWaitingForASquat'],
  ['Arthur Pendleton', 'testimonials.openFloor', 'testimonials.theSaturdaySledAndMobility'],
]

export const coaches = [
  ['Hank Callahan', 'fitness_center', 'red', 'USAPL', 'coaches.headPowerliftingCoach', 'coaches.squatBenchDeadliftStrongman'],
  ['Mara Lin-Cruz', 'timer', 'teal', 'CSCS', 'coaches.engineEnduranceCoach', 'coaches.sprintsThresholdTrackWork'],
  ['Peter Mercer', 'sports_mma', 'red', 'USA Boxing', 'coaches.boxingFootworkCoach', 'coaches.glovesRingCraftHeavyBag'],
  ['Clara Lindqvist', 'self_improvement', 'teal', 'DPT', 'coaches.jointHealthMobility', 'coaches.tendonCareActiveRecovery'],
]

export const plans = [
  {
    name: 'Foundry Private', price: 185, description: 'plans.fullFacilityAccess11',
    features: ['plans.everythingInGuildFull', 'plans.weekly1On1Coaching', 'plans.assignedBrassLockerLaundry', 'plans.quarterlyForcePlateAssessment', 'plans.priorityRecoverySuiteBooking'],
    action: 'plans.applyForPrivate',
  },
  {
    name: 'Guild Full', price: 95, description: 'plans.unlimitedAccessToAllCoached',
    features: ['plans.everythingInOpenFloor', 'plans.unlimitedCoachedGroupTracks', 'plans.custom12WeekLiftingCycle', 'plans.cedarSteamColdPlungeAccess', 'plans.2WeekendGuestPassesMonthly'],
    action: 'plans.joinGuildFull',
  },
  {
    name: 'Open Floor', price: 45, description: 'plans.floorAccessToTheMain',
    features: ['plans.dailyFloorAccess6Am', 'plans.competitionRacksKiloPlates', 'plans.3DedicatedMovementZones', 'plans.chalkBeltsBandsIncluded'],
    action: 'plans.selectOpenFloor',
  },
]

export const hours = [
  'hours.earlyMorning600Am',
  'hours.midday1100Am3',
  'hours.evening400Pm9',
]
