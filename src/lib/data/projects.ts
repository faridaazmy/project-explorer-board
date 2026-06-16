import Papa from 'papaparse';

export type Project = {
    [columnName: string]: string;
};

export async function loadProjects(): Promise<Project[]>{
    const response = await fetch('/data/iml-projects.csv');

    if (!response.ok){
        throw new Error('Failed to load projects'); 
    }

    const csvText = await response.text();

    const result = Papa.parse(csvText, {
        header: true,
        skipEmptyLines: true
    });

    return result.data as Project[];
}
