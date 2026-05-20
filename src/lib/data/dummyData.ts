export type Category = {
    id: string;
    label: string;
    x: number;
    y: number;
    count: number;   // Quantity of points that are to be created
    color: string;
    topics: Topic[]; 
};

export type Topic = {
    id: string;
    label: string;
    color: string;
};

// Example of categories to try it out
export const dummyCategories: Category[] = [
    {
        id: "funding-1",
        label: "Funding A",
        x: 250,
        y: 250,
        count: 5,
        color: "#76ed55ff",
        topics: [
            {id: "topic-1", label: "Topic A", color: "rgb(189, 37, 212)"},
            {id: "topic-2", label: "Topic B", color: "rgb(255, 13, 13)"},
            {id: "topic-3", label: "Topic C", color: "rgb(255, 255, 23)"}
        ]
    },
    {
        id: "funding-2",
        label: "Funding B",
        x: 600,
        y: 300,
        count: 6,
        color: "#f764d5ff",
        topics: [
            {id: "topic-4", label: "Topic D", color: "#f764d5ff"},
            {id: "topic-5", label: "Topic E", color: "#f764d5ff"},
            {id: "topic-6", label: "Topic F", color: "#f764d5ff"}
        ]
    },
    {
        id: "funding-3",
        label: "Funding C",
        x: 450,
        y: 500,
        count: 4,
        color: "#56d1f6ff",
        topics: [
            {id: "topic-7", label: "Topic G", color: "#56d1f6ff"},
            {id: "topic-8", label: "Topic H", color: "#56d1f6ff"},
            {id: "topic-9", label: "Topic I", color: "#56d1f6ff"}
        ]
    }
];