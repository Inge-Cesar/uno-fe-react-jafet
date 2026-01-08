
import React, { useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { Sidebar } from '../../shared/components/Sidebar';
import { TopBar } from '../../shared/components/Topbar';
import { GET_DASHBOARD_DATA } from '../../graphql/queries/dashboard.query';
import type { DashboardDataResponse, DashboardVars, StatCard, RankingItem } from '../../models/dashboard.types';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import {
  FaUsers,
  FaCalendarCheck,
  FaBuilding,
  FaDoorOpen,
  FaArrowUp,
  FaArrowDown,
  FaMinus
} from 'react-icons/fa';
import './dashboard.css';

export const DashboardPage: React.FC = () => {
  const [days, setDays] = useState(30);

  const { data, loading, error } = useQuery<DashboardDataResponse, DashboardVars>(
    GET_DASHBOARD_DATA,
    { variables: { days } }
  );

  if (loading) return <div className="loading-screen">Cargando Dashboard...</div>;
  if (error) return <div className="error-screen">Error: {error.message}</div>;

  console.log('Dashboard Query Data:', data);

  const { dashboardStats, topEspaciosList, topEdificiosList } = data!;
  const { statCards, reservationsOverTime } = dashboardStats;
  const topEspacios = topEspaciosList;
  const topEdificios = topEdificiosList;

  // Función para rellenar los días sin datos con valor 0
  const processChartData = (points: { date: string; value: number }[], limitDays: number) => {
    const processed = [];
    const today = new Date();
    const dataMap = new Map(points.map(p => [p.date, p.value]));

    // Generar últimos N días (en orden cronológico)
    for (let i = limitDays - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0]; // YYYY-MM-DD

      processed.push({
        date: dateStr,
        value: dataMap.get(dateStr) || 0
      });
    }
    return processed;
  };

  const chartData = processChartData(reservationsOverTime.points, days);


  const getIcon = (label: string) => {
    if (label.includes('Usuarios')) return <FaUsers />;
    if (label.includes('Reservas')) return <FaCalendarCheck />;
    if (label.includes('Espacios')) return <FaDoorOpen />;
    if (label.includes('Edificios')) return <FaBuilding />;
    return <FaCalendarCheck />;
  };

  const getChangeIcon = (type: string) => {
    if (type === 'increase') return <FaArrowUp />;
    if (type === 'decrease') return <FaArrowDown />;
    return <FaMinus />;
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main-content">
        <TopBar />
        <div className="dashboard-page-content">

          <div className="dashboard-header">
            <div>
              <h1>Dashboard General</h1>
              <p>Visión general del estado del sistema en los últimos {days} días.</p>
            </div>
            <select
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              className="days-selector"
            >
              <option value={7}>Últimos 7 días</option>
              <option value={30}>Últimos 30 días</option>
              <option value={90}>Últimos 3 meses</option>
            </select>
          </div>

          {/* Stat Cards */}
          <div className="stats-grid">
            {statCards.map((card: StatCard, idx: number) => (
              <div key={idx} className="stat-card">
                <div className="stat-icon">
                  {getIcon(card.label)}
                </div>
                <div className="stat-content">
                  <h3>{card.value}</h3>
                  <p>{card.label}</p>
                  <div className={`stat-change ${card.changeType}`}>
                    {getChangeIcon(card.changeType)}
                    <span>{card.change}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Main Chart */}
          <div className="chart-section">
            <h2>{reservationsOverTime.label}</h2>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorReservas" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="date"
                    stroke="#94a3b8"
                    fontSize={12}
                    tickFormatter={(val) => new Date(val).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <Tooltip
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#3b82f6"
                    fillOpacity={1}
                    fill="url(#colorReservas)"
                    name="Reservas"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Rankings Grid */}
          <div className="rankings-grid">
            <div className="ranking-card">
              <h3>Top Espacios Más Reservados</h3>
              <ul className="ranking-list">
                {topEspacios.map((item: RankingItem, idx: number) => (
                  <li key={item.id}>
                    <span className="rank-number">#{idx + 1}</span>
                    <div className="rank-info">
                      <span className="rank-name">{item.name}</span>
                      <span className="rank-value">{item.value} reservas</span>
                    </div>
                  </li>
                ))}
                {topEspacios.length === 0 && <li className="empty-rank">Sin datos</li>}
              </ul>
            </div>

            <div className="ranking-card">
              <h3>Edificios con Mayor Actividad</h3>
              <ul className="ranking-list">
                {topEdificios.map((item: RankingItem, idx: number) => (
                  <li key={item.id}>
                    <span className="rank-number">#{idx + 1}</span>
                    <div className="rank-info">
                      <span className="rank-name">{item.name}</span>
                      <span className="rank-value">{item.value} reservas</span>
                    </div>
                  </li>
                ))}
                {topEdificios.length === 0 && <li className="empty-rank">Sin datos</li>}
              </ul>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};