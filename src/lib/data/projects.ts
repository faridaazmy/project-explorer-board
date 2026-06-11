import Papa from 'papaparse';

export async function loadProjects(){
    const response = await fetch('/data/iml-projects.csv');

    if (!response.ok){
        throw new Error('Failed to load projects'); 
    }

    const csvText = await response.text();
    const result = Papa.parse(csvText, {
        header: true,
        skipEmptyLines: true
    });

    return result.data;
}
