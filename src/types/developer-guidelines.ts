export interface DeveloperGuidelines {
  recommendedArchitecture: string;
  folderStructure: string[];
  codingStandards: string[];
  databaseDesign: string[];
  securityGuidelines: string[];
  deploymentStrategy: string[];
}

export type DeveloperGuidelineKey = keyof DeveloperGuidelines;

export const DEVELOPER_GUIDELINE_SECTIONS: {
  key: DeveloperGuidelineKey;
  title: string;
  icon: string;
}[] = [
  { key: "recommendedArchitecture", title: "Recommended Architecture", icon: "🏗️" },
  { key: "folderStructure", title: "Folder Structure", icon: "📁" },
  { key: "codingStandards", title: "Coding Standards", icon: "📝" },
  { key: "databaseDesign", title: "Database Design Recommendations", icon: "🗄️" },
  { key: "securityGuidelines", title: "Security Guidelines", icon: "🔒" },
  { key: "deploymentStrategy", title: "Deployment Strategy", icon: "🚀" },
];
