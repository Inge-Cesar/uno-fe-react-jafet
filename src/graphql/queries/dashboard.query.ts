import { gql } from '@apollo/client';

export const GET_DASHBOARD_DATA = gql`
  query GetDashboardData($days: Int) {
    # 1. Main Stats and Graph
    dashboardStats(days: $days) {
      statCards {
        label
        value
        change
        changeType
      }
      reservationsOverTime {
        label
        points {
          date
          value
        }
      }
    }
    # 2. Top 5 Spaces (Should NOT include buildings)
    topEspaciosList(days: $days, limit: 5) {
      id
      name
      value
    }
    # 3. Top 5 Buildings
    topEdificiosList(days: $days, limit: 5) {
      id
      name
      value
    }
  }
`;