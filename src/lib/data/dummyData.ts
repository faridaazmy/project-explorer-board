/*export type FundingGroupId = 'individual' | 'funded' | 'dissertation';

export type Project = {
    id: string;
    title: string;
    fundingGroupId: FundingGroupId;
};

export type FundingGroup = {
    id: FundingGroupId;
    name: string;
    color: string;
    projects: Project[];
};

function createProjects(count: number, fundingGroupId: FundingGroupId): Project[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `${fundingGroupId}-${index + 1}`,
    title: `${fundingGroupId} Project ${index + 1}`,
    fundingGroupId
  }));
}

export const fundingGroups: FundingGroup[] = [
    {
        id: 'individual',
        name: 'Individual Projects',
        color: '#FF5733',
        projects: createProjects(52, 'individual')
    },
    {
        id: 'funded',
        name: 'Funded Projects',
        color: '#33FF57',
        projects: createProjects(15, 'funded')    
    },
    {
        id: 'dissertation',
        name: 'Dissertation Projects',
        color: '#3357FF',
        projects: createProjects(16, 'dissertation')
    },
];*/