export interface StatCard {
    label: string;
    value: string;
    change: string;
    changeType: 'increase' | 'decrease' | 'neutral'; // mapped from change_type
}

export interface TimeSeriesPoint {
    date: string;
    value: number;
}

export interface TimeSeriesGraph {
    label: string;
    points: TimeSeriesPoint[];
}

export interface RankingItem {
    id: string;
    name: string;
    value: number;
}

export interface DashboardDataResponse {
    dashboardStats: {
        statCards: StatCard[];
        reservationsOverTime: TimeSeriesGraph;
    };
    topEspaciosList: RankingItem[];
    topEdificiosList: RankingItem[];
}

export interface DashboardVars {
    days?: number;
}