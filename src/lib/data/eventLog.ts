export type ProjectClickEvent = {
    projectTitle: string,
    timestamp: string
};

const STORAGE_KEY = 'project_click_log';   // Used so that array lives even when refreshed

function readLog(): ProjectClickEvent[] {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
}

function writeLog(log: ProjectClickEvent[]) {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(log));
}

export function logProjectClick(projectTitle: string) {
    const event: ProjectClickEvent = {
        projectTitle,
        timestamp: new Date().toLocaleString()
    };

    const log = readLog();
    log.push(event);   // Adds the click event in memory
    writeLog(log);   // Saves the updated array, so it isn't lost on refresh
}

export function getEventLog(): ProjectClickEvent[] {
    return readLog();
}

export function clearEventLog() {
    writeLog([]);
}

export function createEventLog() {
    const log = readLog();
    const header = 'Project,Date,Time\n';
    const rows = log
        .map(e => `"${e.projectTitle.replace(/"/g, '""')}",${e.timestamp}`)
        .join('\n');
    const csv = header + rows;
    return csv;
}

// Triggers a real file download with the full log
export function downloadEventLogAsCSV() {
    const csv = createEventLog();
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'project_click_log.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}