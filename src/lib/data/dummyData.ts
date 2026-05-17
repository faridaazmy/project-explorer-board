export type Category = {
    id: string;
    label: string;
    x: number;
    y: number;
    count: number;   // Quantity of points that are to be created
    color: string;
};

// Example of categories to try it out
export const dummyCategories: Category[] = [
    {
        id: "funding-1",
        label: "Funding A",
        x: 250,
        y: 250,
        count: 8,
        color: "#76ed55ff"
    },
    {
        id: "funding-2",
        label: "Funding B",
        x: 600,
        y: 300,
        count: 10,
        color: "#f764d5ff"
    },
    {
        id: "funding-3",
        label: "Funding C",
        x: 450,
        y: 500,
        count: 7,
        color: "#56d1f6ff"
    }
];