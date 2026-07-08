export type DamageType = 'Physical' | 'Fire' | 'Cold' | 'Lightning' | 'Chaos';
export type DefenseType = 'Life' | 'ES' | 'MoM' | 'Evasion' | 'Hybrid';
export type GameStage = 'Campaign' | 'Mapping' | 'Endgame';

export type Poe2DbSkillGem = {
  name: string;
  slug: string;
  url: string;
  tier: number;
  tags: string[];
  source: 'poe2db';
};

export type PoeNinjaClassStatistic = {
  class: string;
  percentage: number;
  trend: -1 | 0 | 1;
};

export type PoeNinjaLeagueBuild = {
  leagueName: string;
  leagueUrl: string;
  total: number;
  hardcore: boolean;
  statistics: PoeNinjaClassStatistic[];
};

export type PoeNinjaSnapshotVersion = {
  url: string;
  name: string;
  version: string;
  snapshotName: string;
  passiveTree?: string;
};

export type PoeNinjaSearchUsage = {
  name: string;
  count: number;
  percentage: number;
  sourceDimension: 'class' | 'skills' | 'allskills' | 'spiritgems';
};

export type OfficialForumBuildGuide = {
  title: string;
  url: string;
  author?: string;
  postedAt?: string;
  replies: number;
  views: number;
  matchedSkills: string[];
  matchedClasses: string[];
};

export type SyncedBuildEntry = {
  id: string;
  name: string;
  class: string;
  ascendancy?: string;
  version: string;
  season: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  tags: string[];
  gameStage: GameStage[];
  damageType: DamageType;
  defenseType: DefenseType;
  dpsEstimate: string;
  likes: number;
  author: string;
  lastUpdated: string;
  whyThisBuild: string;
  coreSkills: string[];
  keyNodes: string[];
  gearKeywords: string[];
  levelingPath: string[];
  poe2dbLink?: string;
  observedSkillUsage?: {
    count: number;
    percentage: number;
  };
  communityGuide?: OfficialForumBuildGuide;
  sources: {
    poe2db: string;
    poeNinja: string;
    poeNinjaSnapshot?: string;
    poeNinjaSearch?: string;
    officialForum?: string;
  };
};

export type SyncedBuildCatalog = {
  generatedAt: string;
  sourceVersion: 1;
  league: {
    name: string;
    url: string;
    totalCharacters: number;
    snapshotVersion?: string;
  };
  builds: SyncedBuildEntry[];
  sourceStatus: {
    poe2dbSkillCount: number;
    poeNinjaClassCount: number;
    poeNinjaSkillUsageCount?: number;
    officialForumGuideCount?: number;
    warnings: string[];
  };
};
