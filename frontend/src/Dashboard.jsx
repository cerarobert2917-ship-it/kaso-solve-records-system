import React, { useState, useEffect } from 'react';
import { fetchDashboardStats } from './api';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const YEARS = [2020, 2021, 2022, 2023, 2024, 2025, 2026];

export default function Dashboard() {
  const [stats, setStats] = useState({ totalCases: 0, pending: 0, settled: 0, unsettled: 0, upcoming: 0 });
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState(Array(12).fill(0));
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [chartLoading, setChartLoading] = useState(false);

  // Fetch overall stats (cards + default chart)
  useEffect(() => {
    fetchDashboardStats()
      .then(data => {
        if (data) {
          setStats({
            totalCases: data.totalCases || 0,
            pending: data.pending || 0,
            settled: data.settled || 0,
            unsettled: data.unsettled || 0,
            upcoming: data.upcomingHearings || 0,
          });
          if (data.monthlyCounts) setChartData(data.monthlyCounts);
        }
      })
      .catch(err => console.error('Dashboard error:', err))
      .finally(() => setLoading(false));
  }, []);

  // Fetch chart data when year changes
  useEffect(() => {
    setChartLoading(true);
    setChartData(Array(12).fill(0));
    fetchDashboardStats(selectedYear)
      .then(data => {
        const counts = Array.isArray(data?.monthlyCounts) ? data.monthlyCounts : [];
        const safe = Array(12).fill(0).map((_, i) => Number(counts[i]) || 0);
        setChartData(safe);
      })
      .catch(() => setChartData(Array(12).fill(0)))
      .finally(() => setChartLoading(false));
  }, [selectedYear]);

  const metrics = [
    { label: 'Total Cases',       value: stats.totalCases, icon: 'fa-folder',        color: '#2e7d32' },
    { label: 'Pending Cases',     value: stats.pending,    icon: 'fa-clock',          color: '#ff9800' },
    { label: 'Settled Cases',     value: stats.settled,    icon: 'fa-handshake',      color: '#4caf50' },
    { label: 'Unsettled Cases',   value: stats.unsettled,  icon: 'fa-times-circle',   color: '#f44336' },
    { label: 'Upcoming Hearings', value: stats.upcoming,   icon: 'fa-calendar-alt',   color: '#2196f3' },
  ];

  const maxVal = Math.max(...chartData, 1);

  // Donut chart
  const settledPct   = stats.totalCases ? Math.round(stats.settled   / stats.totalCases * 100) : 0;
  const pendingPct   = stats.totalCases ? Math.round(stats.pending   / stats.totalCases * 100) : 0;
  const unsettledPct = stats.totalCases ? Math.round(stats.unsettled / stats.totalCases * 100) : 0;
  const donutBg = stats.totalCases
    ? `conic-gradient(#4caf50 0% ${settledPct}%, #ff9800 ${settledPct}% ${settledPct + pendingPct}%, #f44336 ${settledPct + pendingPct}% ${settledPct + pendingPct + unsettledPct}%, #e0e0e0 ${settledPct + pendingPct + unsettledPct}%)`
    : '#e0e0e0';

  return (
    <div>
      {/* ── Metric Cards ── */}
      <div className="metrics-grid">
        {loading
          ? [1,2,3,4,5].map(i => (
              <div key={i} className="metric-card" style={{ display:'flex', alignItems:'center', justifyContent:'center' }}>
                <div className="spinner"></div>
              </div>
            ))
          : metrics.map(m => (
              <div key={m.label} className="metric-card" style={{ borderTop: `4px solid ${m.color}` }}>
                <div className="icon-container" style={{ background: `${m.color}22`, color: m.color }}>
                  <i className={`fas ${m.icon}`}></i>
                </div>
                <div>
                  <h3>{m.label}</h3>
                  <p className="val">{m.value}</p>
                </div>
              </div>
            ))
        }
      </div>

      {/* ── Charts Row ── */}
      {!loading && (
        <div className="charts-container" style={{ display:'flex', gap:'1rem', marginBottom:'2rem', flexWrap:'wrap' }}>

          {/* ── Bar Chart ── */}
          <div className="chart-card" style={{ flex: 2, minWidth: '340px' }}>
            {/* Header with year dropdown */}
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1rem' }}>
              <h3 style={{ fontSize:'1rem', color:'#333', margin:0 }}>Monthly Cases</h3>
              <select
                value={selectedYear}
                onChange={e => setSelectedYear(Number(e.target.value))}
                style={{
                  padding: '0.35rem 0.7rem',
                  border: '1px solid #ccc',
                  borderRadius: '6px',
                  fontSize: '0.875rem',
                  color: '#333',
                  background: '#fff',
                  cursor: 'pointer',
                  outline: 'none',
                }}
              >
                {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>

            {/* Bar Chart */}
            {chartLoading ? (
              <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'220px' }}>
                <div className="spinner"></div>
              </div>
            ) : (
              <div style={{ display:'flex', gap:'6px', alignItems:'flex-end', height:'220px', padding:'0 4px' }}>
                {chartData.map((v, i) => {
                  const barH = maxVal > 0 ? Math.max((v / maxVal) * 180, v > 0 ? 6 : 2) : 2;
                  return (
                    <div
                      key={i}
                      style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'flex-end', height:'100%', gap:'4px' }}
                      title={`${MONTHS[i]}: ${v} case${v !== 1 ? 's' : ''}`}
                    >
                      {/* value on top of bar */}
                      <span style={{ fontSize:'0.65rem', color: v > 0 ? '#2e7d32' : '#ccc', fontWeight:600, minHeight:'14px' }}>
                        {v > 0 ? v : ''}
                      </span>
                      {/* the bar */}
                      <div
                        style={{
                          width: '100%',
                          height: `${barH}px`,
                          background: v > 0 ? 'linear-gradient(180deg, #4caf50, #2e7d32)' : '#e8e8e8',
                          borderRadius: '4px 4px 0 0',
                          transition: 'height 0.4s ease',
                          cursor: 'default',
                        }}
                      ></div>
                      {/* month label */}
                      <span style={{ fontSize:'0.7rem', color:'#888', marginTop:'4px', whiteSpace:'nowrap' }}>
                        {MONTHS[i]}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* ── Donut Chart ── */}
          <div className="chart-card" style={{ flex:1, minWidth:'260px' }}>
            <div style={{ marginBottom:'1rem' }}>
              <h3 style={{ fontSize:'1rem', color:'#333', margin:0 }}>Case Distribution</h3>
            </div>
            <div style={{ display:'flex', justifyContent:'center', alignItems:'center', flexDirection:'column', padding:'1rem 0' }}>
              <div style={{
                width: '140px', height: '140px', borderRadius: '50%',
                background: donutBg,
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                position: 'relative',
              }}>
                {/* center hole */}
                <div style={{
                  position:'absolute', top:'50%', left:'50%',
                  transform:'translate(-50%,-50%)',
                  width:'80px', height:'80px', borderRadius:'50%',
                  background:'#fff',
                  display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
                }}>
                  <span style={{ fontSize:'1.2rem', fontWeight:800, color:'#333' }}>{stats.totalCases}</span>
                  <span style={{ fontSize:'0.6rem', color:'#999' }}>Total</span>
                </div>
              </div>

              <div style={{ display:'flex', gap:'1.2rem', marginTop:'1.5rem', flexWrap:'wrap', justifyContent:'center' }}>
                {[
                  { color:'#4caf50', label:'Settled',   val: stats.settled },
                  { color:'#ff9800', label:'Pending',   val: stats.pending },
                  { color:'#f44336', label:'Unsettled', val: stats.unsettled },
                ].map(d => (
                  <div key={d.label} style={{ display:'flex', alignItems:'center', gap:'6px' }}>
                    <div style={{ width:'10px', height:'10px', borderRadius:'2px', background: d.color, flexShrink:0 }}></div>
                    <span style={{ fontSize:'0.78rem', color:'#555' }}>{d.label}: <strong>{d.val}</strong></span>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}