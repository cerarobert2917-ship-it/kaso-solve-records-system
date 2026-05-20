import React, { useState, useEffect } from 'react';
import { fetchReports, fetchDashboardStats } from './api';

const MONTHS      = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const MONTHS_FULL = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const YEARS       = [2020,2021,2022,2023,2024,2025,2026];
const CY          = new Date().getFullYear(); // current year — monthly breakdown only for this year

const esc = s => s ? String(s).replace(/[&<>'"]/g, t=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[t]||t)) : '';
const gsc = s => ({Settled:'s-settled',Completed:'s-completed',Pending:'s-pending',Unsettled:'s-unsettled',Scheduled:'s-scheduled',Upcoming:'s-scheduled',Cancelled:'s-cancelled',Rescheduled:'s-rescheduled'}[s]||'s-pending');

/* ── Bar Chart ── */
// mode='monthly' shows 12 bars (Jan–Dec); mode='yearly' shows 1 bar for the whole year total
function BarChart({ data, loading, color='#ef5350', mode='monthly', year, total }) {
  const [tooltip, setTooltip] = useState(null);

  if (mode === 'yearly') {
    // Single-bar view: one bar representing the full-year total
    const val = typeof total === 'number' ? total : (Array.isArray(data) ? data.reduce((a,b)=>a+b,0) : 0);
    const maxVal = Math.max(val, 1);
    const h = val > 0 ? Math.max((val / maxVal) * 200, 6) : 2;
    return (
      <div style={{position:'relative',paddingLeft:'2.2rem'}}>
        <div style={{position:'absolute',left:0,top:0,bottom:20,display:'flex',flexDirection:'column',justifyContent:'space-between',fontSize:'0.68rem',color:'#aaa'}}>
          {[val,Math.round(val*0.67),Math.round(val*0.33),0].map((v,i)=><span key={i}>{v}</span>)}
        </div>
        <div style={{display:'flex',gap:'4px',alignItems:'flex-end',height:240,borderLeft:'1px solid #e0e0e0',borderBottom:'1px solid #e0e0e0',padding:'0 8px 0 4px',position:'relative'}}>
          {[0.33,0.67,1].map((p,i)=>(
            <div key={i} style={{position:'absolute',left:0,right:0,bottom:`${p*100}%`,borderTop:'1px dashed #f0f0f0',zIndex:0,pointerEvents:'none'}}/>
          ))}
          {loading
            ? <div style={{margin:'auto',alignSelf:'center'}}><div className="spinner"/></div>
            : (
              <div style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'flex-end',height:'100%',gap:3,zIndex:1,position:'relative',maxWidth:120,margin:'0 auto'}}
                onMouseEnter={()=>setTooltip(0)} onMouseLeave={()=>setTooltip(null)}>
                {tooltip===0 && val>0 && (
                  <div style={{position:'absolute',bottom:`${h+10}px`,background:'rgba(0,0,0,0.75)',color:'#fff',padding:'0.25rem 0.5rem',borderRadius:5,fontSize:'0.72rem',whiteSpace:'nowrap',zIndex:10,pointerEvents:'none'}}>
                    {year}: {val} case{val!==1?'s':''}
                  </div>
                )}
                <span style={{fontSize:'0.85rem',color:val>0?color:'transparent',fontWeight:700}}>{val||''}</span>
                <div style={{width:'60px',height:`${h}px`,background:val>0?color:'#eee',borderRadius:'3px 3px 0 0',transition:'height 0.4s'}}/>
                <span style={{fontSize:'0.8rem',color:'#888',marginTop:4}}>{year}</span>
              </div>
            )
          }
        </div>
        {!loading && val === 0 && (
          <p style={{textAlign:'center',color:'#bbb',fontSize:'0.85rem',marginTop:'0.5rem'}}>No records found for {year}.</p>
        )}
      </div>
    );
  }

  // mode === 'monthly' — original 12-bar chart
  const maxVal = Math.max(...data, 1);
  return (
    <div style={{position:'relative',paddingLeft:'2.2rem'}}>
      <div style={{position:'absolute',left:0,top:0,bottom:20,display:'flex',flexDirection:'column',justifyContent:'space-between',fontSize:'0.68rem',color:'#aaa'}}>
        {[maxVal,Math.round(maxVal*0.67),Math.round(maxVal*0.33),0].map((v,i)=><span key={i}>{v}</span>)}
      </div>
      <div style={{display:'flex',gap:'4px',alignItems:'flex-end',height:240,borderLeft:'1px solid #e0e0e0',borderBottom:'1px solid #e0e0e0',padding:'0 8px 0 4px',position:'relative'}}>
        {[0.33,0.67,1].map((p,i)=>(
          <div key={i} style={{position:'absolute',left:0,right:0,bottom:`${p*100}%`,borderTop:'1px dashed #f0f0f0',zIndex:0,pointerEvents:'none'}}/>
        ))}
        {loading
          ? <div style={{margin:'auto',alignSelf:'center'}}><div className="spinner"/></div>
          : MONTHS.map((m,i)=>{
            const h = data[i]>0 ? Math.max((data[i]/maxVal)*200,6) : 2;
            return (
              <div key={i} style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'flex-end',height:'100%',gap:3,zIndex:1,position:'relative'}}
                onMouseEnter={()=>setTooltip(i)} onMouseLeave={()=>setTooltip(null)}>
                {tooltip===i && data[i]>0 && (
                  <div style={{position:'absolute',bottom:`${h+10}px`,background:'rgba(0,0,0,0.75)',color:'#fff',padding:'0.25rem 0.5rem',borderRadius:5,fontSize:'0.72rem',whiteSpace:'nowrap',zIndex:10,pointerEvents:'none'}}>
                    {MONTHS_FULL[i]}: {data[i]} case{data[i]!==1?'s':''}
                  </div>
                )}
                <span style={{fontSize:'0.65rem',color:data[i]>0?color:'transparent',fontWeight:700}}>{data[i]||''}</span>
                <div style={{width:'100%',height:`${h}px`,background:data[i]>0?color:'#eee',borderRadius:'3px 3px 0 0',transition:'height 0.4s'}}/>
                <span style={{fontSize:'0.68rem',color:'#888',marginTop:4}}>{m}</span>
              </div>
            );
          })
        }
      </div>
    </div>
  );
}

/* ── Detail Header ── */
function DetailHeader({ title, sub, onBack, printClass }) {
  const doPrint = () => {
    // Grab the entire report container (parent of the DetailHeader's root)
    const reportRoot = document.querySelector('.report-print-root');
    const el = reportRoot || document.querySelector(`.${printClass}`);
    if (!el) return;

    // Serialize all inline SVG elements so they render in the print window
    const clone = el.cloneNode(true);

    // Copy computed styles for svg/canvas elements
    const svgs = el.querySelectorAll('svg');
    const clonedSvgs = clone.querySelectorAll('svg');
    svgs.forEach((svg, i) => {
      if (clonedSvgs[i]) {
        clonedSvgs[i].setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      }
    });

    // Remove buttons and interactive controls from the clone
    clone.querySelectorAll('button, select, input').forEach(n => n.remove());

    const w = window.open('', '_blank');
    w.document.write(`<!DOCTYPE html><html><head><title>${title}</title>
      <style>
        *{box-sizing:border-box}
        body{padding:24px 32px;font-family:Arial,sans-serif;color:#222}
        h2{color:#2e7d32;margin:0 0 2px;font-size:1.4rem}
        h3{margin:1.2rem 0 0.5rem;font-size:1rem}
        p{margin:0;font-size:0.85rem;color:#666}
        .metrics-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:16px 0}
        .metric-card{border:1px solid #e0e0e0;border-radius:10px;padding:14px 16px}
        .metric-card h3{font-size:0.65rem;letter-spacing:.05em;text-transform:uppercase;color:#888;margin:0 0 4px}
        .metric-card .val{font-size:1.6rem;font-weight:700;margin:0}
        .table-container{border:1px solid #e8e8e8;border-radius:10px;padding:16px;margin:12px 0;overflow:visible}
        table{width:100%;border-collapse:collapse}
        th,td{border:1px solid #ddd;padding:7px 10px;font-size:11px;text-align:left}
        th{background:#2e7d32;color:#fff;font-size:11px}
        tr:nth-child(even){background:#f9f9f9}
        svg{max-width:100%;height:auto}
        .icon-container{display:none}
        @media print{body{padding:10px}button{display:none!important}}
      </style></head>
      <body>
        <h2>Kaso-Solve Records System</h2>
        <h3>${title}</h3>
        <p>${sub}</p>
        ${clone.innerHTML}
      </body></html>`);
    w.document.close();
    setTimeout(() => w.print(), 600);
  };
  return (
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:'1.5rem',flexWrap:'wrap',gap:'0.75rem'}}>
      <div>
        <h2 style={{margin:0,fontSize:'1.4rem'}}>{title}</h2>
        <p style={{margin:'0.2rem 0 0',color:'#999',fontSize:'0.9rem'}}>{sub}</p>
      </div>
      <div style={{display:'flex',gap:'0.75rem'}}>
        <button onClick={doPrint} style={{padding:'0.6rem 1.1rem',background:'#333',color:'#fff',border:'none',borderRadius:8,cursor:'pointer',fontWeight:600,fontSize:'0.88rem'}}>
          <i className="fas fa-print" style={{marginRight:'0.4rem'}}/>Print Report
        </button>
        <button onClick={onBack} style={{padding:'0.6rem 1.1rem',background:'#2e7d32',color:'#fff',border:'none',borderRadius:8,cursor:'pointer',fontWeight:600,fontSize:'0.88rem'}}>
          <i className="fas fa-arrow-left" style={{marginRight:'0.4rem'}}/>Back
        </button>
      </div>
    </div>
  );
}

/* ── 4 Stat Cards ── */
function StatCards({ cards }) {
  return (
    <div className="metrics-grid" style={{marginBottom:'1.5rem'}}>
      {cards.map(c=>(
        <div key={c.label} className="metric-card" style={{borderTop:`4px solid ${c.color||'#2e7d32'}`}}>
          <div>
            <h3 style={{fontSize:'0.72rem',letterSpacing:'0.05em',textTransform:'uppercase'}}>{c.label}</h3>
            <p className="val" style={{fontSize:'2rem',margin:'0.3rem 0 0'}}>{c.value}</p>
            <p style={{margin:0,fontSize:'0.8rem',color:c.color||'#2e7d32',fontWeight:600}}>{c.sub}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ══════════════════ MAIN COMPONENT ══════════════════ */
export default function Reports() {
  const [view, setView]     = useState('main');
  const [stats, setStats]   = useState({totalCases:0,settled:0,pending:0,unsettled:0,upcoming:0,monthlyCases:0});

  // Monthly
  const [mYear, setMYear]   = useState(CY);
  const [mData, setMData]   = useState(Array(12).fill(0));
  const [mLoad, setMLoad]   = useState(false);

  // Settled
  const [sYear, setSYear]   = useState(CY);
  const [sData, setSData]   = useState(Array(12).fill(0));
  const [sLoad, setSLoad]   = useState(false);
  const [sRows, setSRows]   = useState([]);

  // Unsettled
  const [uYear, setUYear]   = useState(CY);
  const [uData, setUData]   = useState(Array(12).fill(0));
  const [uLoad, setULoad]   = useState(false);
  const [uRows, setURows]   = useState([]);

  // Pending
  const [pYear, setPYear]   = useState(CY);
  const [pData, setPData]   = useState(Array(12).fill(0));
  const [pLoad, setPLoad]   = useState(false);
  const [pRows, setPRows]   = useState([]);

  // Hearing Sched
  const [hYear, setHYear]   = useState(CY);
  const [hData, setHData]   = useState(Array(12).fill(0));
  const [hLoad, setHLoad]   = useState(false);
  const [hRows, setHRows]   = useState([]);

  // Generate report
  const [sd,setSd]          = useState('');
  const [ed,setEd]          = useState('');
  const [rType,setRType]    = useState('hearing_schedule');
  const [genRows,setGenRows]= useState([]);
  const [genLoad,setGenLoad]= useState(false);

  useEffect(()=>{
    fetchDashboardStats().then(d=>{
      if(d) {
        const currentMonth = new Date().getMonth(); // 0-indexed
        const monthlyCases = (d.monthlyCounts && d.monthlyCounts[currentMonth]) || 0;
        setStats({
          totalCases:  d.totalCases       || 0,
          settled:     d.settled          || 0,
          pending:     d.pending          || 0,
          unsettled:   d.unsettled        || 0,
          upcoming:    d.upcomingHearings || 0,
          monthlyCases,
        });
      }
    }).catch(()=>{});
  },[]);

  // Monthly chart — on first open, find latest year that has data
  const [mAutoSet, setMAutoSet] = useState(false);
  useEffect(()=>{
    if(view!=='monthly') return;
    setMLoad(true);
    const fetchYear = (yr) =>
      fetch(`http://localhost:8000/api/dashboard?year=${yr}`,{credentials:'include'})
        .then(r=>r.json());

    if(!mAutoSet) {
      // Try current year, if empty go back year by year until data found
      const tryYears = async () => {
        for(let y = CY; y >= 2020; y--) {
          try {
            const d = await fetchYear(y);
            const counts = d?.monthlyCounts || Array(12).fill(0);
            if(counts.some(v=>v>0)) {
              setMYear(y);
              setMData(counts);
              setMAutoSet(true);
              setMLoad(false);
              return;
            }
          } catch {}
        }
        // No data found in any year — just show current year empty
        setMData(Array(12).fill(0));
        setMLoad(false);
      };
      tryYears();
    } else {
      fetchYear(mYear)
        .then(d=>setMData(d?.monthlyCounts||Array(12).fill(0)))
        .catch(()=>setMData(Array(12).fill(0)))
        .finally(()=>setMLoad(false));
    }
  },[view,mYear]);

  // Settled
  useEffect(()=>{
    if(view!=='settled') return;
    setSLoad(true);
    fetch(`http://localhost:8000/api/reports?type=settled&start_date=${sYear}-01-01&end_date=${sYear}-12-31`,{credentials:'include'})
      .then(r=>r.json()).then(d=>{
        const rows = d?.reports||[];
        setSRows(rows);
        const counts=Array(12).fill(0);
        rows.forEach(r=>{ const mo=new Date(r.date_filed||r.display_date).getMonth(); if(!isNaN(mo)) counts[mo]++; });
        setSData(counts);
      }).catch(()=>{setSData(Array(12).fill(0));setSRows([]);}).finally(()=>setSLoad(false));
  },[view,sYear]);

  // Unsettled
  useEffect(()=>{
    if(view!=='unsettled') return;
    setULoad(true);
    fetch(`http://localhost:8000/api/reports?type=unsettled&start_date=${uYear}-01-01&end_date=${uYear}-12-31`,{credentials:'include'})
      .then(r=>r.json()).then(d=>{
        const rows=d?.reports||[];
        setURows(rows);
        const counts=Array(12).fill(0);
        rows.forEach(r=>{ const mo=new Date(r.date_filed||r.display_date).getMonth(); if(!isNaN(mo)) counts[mo]++; });
        setUData(counts);
      }).catch(()=>{setUData(Array(12).fill(0));setURows([]);}).finally(()=>setULoad(false));
  },[view,uYear]);

  // Pending
  useEffect(()=>{
    if(view!=='pending') return;
    setPLoad(true);
    fetch(`http://localhost:8000/api/reports?type=pending&start_date=${pYear}-01-01&end_date=${pYear}-12-31`,{credentials:'include'})
      .then(r=>r.json()).then(d=>{
        const rows=d?.reports||[];
        setPRows(rows);
        const counts=Array(12).fill(0);
        rows.forEach(r=>{ const mo=new Date(r.date_filed||r.display_date).getMonth(); if(!isNaN(mo)) counts[mo]++; });
        setPData(counts);
      }).catch(()=>{setPData(Array(12).fill(0));setPRows([]);}).finally(()=>setPLoad(false));
  },[view,pYear]);

  // Hearing Sched
  useEffect(()=>{
    if(view!=='hearing') return;
    setHLoad(true);
    fetch(`http://localhost:8000/api/reports?type=hearing_schedule&start_date=${hYear}-01-01&end_date=${hYear}-12-31`,{credentials:'include'})
      .then(r=>r.json()).then(d=>{
        const rows=d?.reports||[];
        setHRows(rows);
        const counts=Array(12).fill(0);
        rows.forEach(r=>{ const mo=new Date(r.hearing_date||r.date_filed).getMonth(); if(!isNaN(mo)) counts[mo]++; });
        setHData(counts);
      }).catch(()=>{setHData(Array(12).fill(0));setHRows([]);}).finally(()=>setHLoad(false));
  },[view,hYear]);

  const unsettled   = stats.unsettled;
  const mTotal      = mData.reduce((a,b)=>a+b,0);
  const sTotal      = sData.reduce((a,b)=>a+b,0);
  const uTotal      = uData.reduce((a,b)=>a+b,0);
  const pTotal      = pData.reduce((a,b)=>a+b,0);
  const hTotal      = hData.reduce((a,b)=>a+b,0);
  const uPending    = uRows.filter(r=>r.status==='Pending').length;
  const uUnsettled  = uRows.filter(r=>r.status==='Unsettled').length;
  const hUpcoming   = hRows.filter(r=>['Scheduled','Upcoming'].includes(r.status)).length;
  const hCompleted  = hRows.filter(r=>r.status==='Completed').length;

  const ChartSection = ({title,data,loading,color,year,setYear,total}) => {
    const isCurrentYear = year === CY;
    const mode = isCurrentYear ? 'monthly' : 'yearly';
    return (
      <div className="table-container" style={{marginBottom:'1.5rem'}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'1rem'}}>
          <div>
            <h3 style={{margin:0,fontSize:'1rem'}}>{title}</h3>
            <span style={{fontSize:'0.78rem',color:'#999'}}>{isCurrentYear ? 'Monthly breakdown' : 'Year total'}</span>
          </div>
          <select value={year} onChange={e=>setYear(+e.target.value)}
            style={{padding:'0.4rem 0.8rem',border:'1px solid #ddd',borderRadius:6,fontSize:'0.9rem'}}>
            {YEARS.map(y=><option key={y}>{y}</option>)}
          </select>
        </div>
        <BarChart data={data} loading={loading} color={color} mode={mode} year={year} total={total}/>
      </div>
    );
  };

  /* ── MONTHLY VIEW ── */
  if(view==='monthly') {
    const maxI=mData.indexOf(Math.max(...mData));
    const minI=mData.indexOf(Math.min(...mData));
    const nonZ=mData.filter(v=>v>0);
    return (
      <div className="report-print-root">
        <DetailHeader title="Monthly Case Report" sub="Summary of cases filed per month" onBack={()=>setView('main')} printClass="m-print"/>
        <StatCards cards={[
          {label:'Total Cases',        value:mTotal,               sub:'All Months',                    color:'#2e7d32'},
          {label:'Average per Month',  value:nonZ.length?(mTotal/nonZ.length).toFixed(2):'0.00', sub:'Cases', color:'#1976d2'},
          {label:'Highest Month',      value:mData[maxI]||0,       sub:`${MONTHS_FULL[maxI]} ${mYear}`, color:'#4caf50'},
          {label:'Lowest Month',       value:Math.min(...mData),   sub:`${MONTHS_FULL[minI]} ${mYear}`, color:'#ff9800'},
        ]}/>
        <ChartSection title="Cases per Month" data={mData} loading={mLoad} color="#ef5350" year={mYear} setYear={setMYear} total={mTotal}/>
        <div className="table-container">
          <h3 style={{margin:'0 0 1rem',fontSize:'1rem'}}>Monthly Breakdown</h3>
          <table className="data-table m-print">
            <thead><tr><th>Month</th><th>Cases</th></tr></thead>
            <tbody>{MONTHS_FULL.map((m,i)=><tr key={i}><td>{m} {mYear}</td><td>{mData[i]}</td></tr>)}<tr><td><b>Total</b></td><td><b>{mTotal}</b></td></tr></tbody>
          </table>
        </div>
      </div>
    );
  }

  /* ── SETTLED VIEW ── */
  if(view==='settled') {
    const maxI=sData.indexOf(Math.max(...sData));
    const minI=sData.indexOf(Math.min(...sData));
    const nonZ=sData.filter(v=>v>0);
    return (
      <div className="report-print-root">
        <DetailHeader title="Settled Cases Report" sub="Comprehensive breakdown of resolved cases" onBack={()=>setView('main')} printClass="s-print"/>
        <StatCards cards={[
          {label:'Total Settled Cases',value:sTotal,               sub:'All Months',                    color:'#2e7d32'},
          {label:'Average per Month',  value:nonZ.length?(sTotal/nonZ.length).toFixed(2):'0.00', sub:'Cases', color:'#1976d2'},
          {label:'Highest Month',      value:sData[maxI]||0,       sub:`${MONTHS_FULL[maxI]} ${sYear}`, color:'#4caf50'},
          {label:'Lowest Month',       value:Math.min(...sData),   sub:`${MONTHS_FULL[minI]} ${sYear}`, color:'#ff9800'},
        ]}/>
        <ChartSection title="Settled Cases Distribution" data={sData} loading={sLoad} color="#ef5350" year={sYear} setYear={setSYear} total={sTotal}/>
        <div className="table-container">
          <h3 style={{margin:'0 0 1rem',fontSize:'1rem'}}>Monthly Breakdown</h3>
          <table className="data-table s-print">
            <thead><tr><th>Month</th><th>Settled Cases</th><th>Status</th><th>Percentage</th></tr></thead>
            <tbody>
              {MONTHS_FULL.map((m,i)=>(
                <tr key={i}>
                  <td>{m} {sYear}</td><td>{sData[i]}</td>
                  <td><span className={`badge ${sData[i]>0?'s-settled':'s-pending'}`}>{sData[i]>0?'Settled':'No Records'}</span></td>
                  <td>{sTotal>0?((sData[i]/sTotal)*100).toFixed(1)+'%':'0%'}</td>
                </tr>
              ))}
              <tr style={{fontWeight:700,background:'#f5f5f5'}}><td>Total</td><td>{sTotal}</td><td>—</td><td>100%</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  /* ── PENDING VIEW ── */
  if(view==='pending') {
    const maxI=pData.indexOf(Math.max(...pData));
    const minI=pData.indexOf(Math.min(...pData));
    return (
      <div className="report-print-root">
        <DetailHeader title="Pending Cases Report" sub="Summary of cases currently pending resolution." onBack={()=>setView('main')} printClass="p-print"/>
        <StatCards cards={[
          {label:'Total Pending Cases', value:pTotal,                                          sub:'All Months',                    color:'#ff9800'},
          {label:'Average per Month',   value:pData.filter(v=>v>0).length?(pTotal/pData.filter(v=>v>0).length).toFixed(2):'0.00', sub:'Cases', color:'#f57c00'},
          {label:'Highest Month',       value:pData[maxI]||0,                                  sub:`${MONTHS_FULL[maxI]} ${pYear}`, color:'#ffa726'},
          {label:'Lowest Month',        value:Math.min(...pData),                              sub:`${MONTHS_FULL[minI]} ${pYear}`, color:'#fb8c00'},
        ]}/>
        <ChartSection title="Pending Cases per Month" data={pData} loading={pLoad} color="#ff9800" year={pYear} setYear={setPYear} total={pTotal}/>
        <div className="table-container">
          <h3 style={{margin:'0 0 1rem',fontSize:'1rem'}}>Pending Case Details</h3>
          <table className="data-table p-print">
            <thead><tr><th>Case #</th><th>Complainant</th><th>Offender</th><th>Date Filed</th><th>Status</th></tr></thead>
            <tbody>
              {pLoad
                ?<tr><td colSpan={5} style={{textAlign:'center',padding:'2rem'}}><div className="spinner"/></td></tr>
                :!pRows.length
                  ?<tr><td colSpan={5} style={{textAlign:'center',padding:'2rem',color:'#999'}}>No pending cases for {pYear}.</td></tr>
                  :pRows.map((r,i)=>(
                    <tr key={i}>
                      <td style={{fontWeight:600}}>{esc(r.case_number)}</td>
                      <td>{esc(r.complainant_name)}</td>
                      <td>{esc(r.offender_name||'N/A')}</td>
                      <td>{esc(r.date_filed||r.display_date||'')}</td>
                      <td><span className={`badge ${gsc(r.status)}`}>{esc(r.status)}</span></td>
                    </tr>
                  ))
              }
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  /* ── UNSETTLED VIEW ── */
  if(view==='unsettled') {
    const maxI=uData.indexOf(Math.max(...uData));
    const minI=uData.indexOf(Math.min(...uData));
    return (
      <div className="report-print-root">
        <DetailHeader title="Unsettled Cases Report" sub="Unresolved cases." onBack={()=>setView('main')} printClass="u-print"/>
        <StatCards cards={[
          {label:'Total Unsettled Cases', value:uTotal,                                        sub:'Cases',                         color:'#f44336'},
          {label:'Highest Month',         value:uData[maxI]||0,                                sub:`${MONTHS_FULL[maxI]} ${uYear}`, color:'#e53935'},
          {label:'Lowest Month',          value:Math.min(...uData),                            sub:`${MONTHS_FULL[minI]} ${uYear}`, color:'#ef9a9a'},
          {label:'Date Range',            value:uYear,                                         sub:'All Records',                   color:'#555'},
        ]}/>
        <ChartSection title="Unsettled Cases Distribution" data={uData} loading={uLoad} color="#ef5350" year={uYear} setYear={setUYear} total={uTotal}/>
        <div className="table-container">
          <h3 style={{margin:'0 0 1rem',fontSize:'1rem'}}>Unsettled Cases List</h3>
          <table className="data-table u-print">
            <thead><tr><th>Case Number</th><th>Complainant</th><th>Offender</th><th>Date Filed</th><th>Status</th></tr></thead>
            <tbody>
              {uLoad
                ?<tr><td colSpan={5} style={{textAlign:'center',padding:'2rem'}}><div className="spinner"/></td></tr>
                :!uRows.length
                  ?<tr><td colSpan={5} style={{textAlign:'center',padding:'2rem',color:'#999'}}>No unsettled cases for {uYear}.</td></tr>
                  :uRows.map((r,i)=>(
                    <tr key={i}>
                      <td style={{fontWeight:600}}>{esc(r.case_number)}</td>
                      <td>{esc(r.complainant_name)}</td>
                      <td>{esc(r.offender_name||'N/A')}</td>
                      <td>{esc(r.date_filed||r.display_date||'')}</td>
                      <td><span className={`badge ${gsc(r.status)}`}>{esc(r.status)}</span></td>
                    </tr>
                  ))
              }
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  /* ── HEARING SCHED VIEW ── */
  if(view==='hearing') {
    const maxI=hData.indexOf(Math.max(...hData));
    const minI=hData.indexOf(Math.min(...hData));
    return (
      <div className="report-print-root">
        <DetailHeader title="Hearing Schedule Report" sub="Summary of upcoming hearing schedules." onBack={()=>setView('main')} printClass="h-print"/>
        <StatCards cards={[
          {label:'Total Scheduled',  value:hTotal,      sub:'Hearings',    color:'#2196f3'},
          {label:'Upcoming',         value:hUpcoming,   sub:'Hearings',    color:'#1976d2'},
          {label:'Completed',        value:hCompleted,  sub:'Hearings',    color:'#4caf50'},
          {label:'Date Range',       value:hYear,       sub:'All Records', color:'#555'},
        ]}/>
        <ChartSection title="Hearings per Month" data={hData} loading={hLoad} color="#2e7d32" year={hYear} setYear={setHYear} total={hTotal}/>
        <div className="table-container">
          <h3 style={{margin:'0 0 1rem',fontSize:'1rem'}}>Hearing Schedule Details</h3>
          <table className="data-table h-print">
            <thead><tr><th>Case Number</th><th>Complainant</th><th>Offender</th><th>Hearing Date</th><th>Hearing Time</th><th>Status</th></tr></thead>
            <tbody>
              {hLoad
                ?<tr><td colSpan={6} style={{textAlign:'center',padding:'2rem'}}><div className="spinner"/></td></tr>
                :!hRows.length
                  ?<tr><td colSpan={6} style={{textAlign:'center',padding:'2rem',color:'#999'}}>No hearing schedules for {hYear}.</td></tr>
                  :hRows.map((r,i)=>(
                    <tr key={i}>
                      <td style={{fontWeight:600}}>{esc(r.case_number)}</td>
                      <td>{esc(r.complainant_name)}</td>
                      <td>{esc(r.offender_name||'N/A')}</td>
                      <td>{esc(r.hearing_date||'')}</td>
                      <td>{esc(r.hearing_time||'-')}</td>
                      <td><span className={`badge ${gsc(r.status||'Scheduled')}`}>{esc(r.status||'Scheduled')}</span></td>
                    </tr>
                  ))
              }
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  /* ── MAIN VIEW ── */
  return (
    <div>
      <div className="metrics-grid">
        {[
          {label:'Monthly Cases', value:stats.monthlyCases, color:'#2e7d32', icon:'fa-chart-bar',    key:'monthly'},
          {label:'Pending',       value:stats.pending,     color:'#ff9800', icon:'fa-clock',         key:'pending'},
          {label:'Settled',       value:stats.settled,    color:'#4caf50', icon:'fa-handshake',    key:'settled'},
          {label:'Unsettled',     value:unsettled,         color:'#f44336', icon:'fa-times-circle', key:'unsettled'},
          {label:'Hearing Sched', value:stats.upcoming,   color:'#2196f3', icon:'fa-calendar-alt', key:'hearing'},
        ].map(m=>(
          <div key={m.label} className="metric-card"
            style={{borderTop:`4px solid ${m.color}`,cursor:'pointer',transition:'transform 0.15s,box-shadow 0.15s'}}
            onClick={()=>setView(m.key)}
            onMouseEnter={e=>{e.currentTarget.style.transform='translateY(-3px)';e.currentTarget.style.boxShadow='0 8px 20px rgba(0,0,0,0.12)';}}
            onMouseLeave={e=>{e.currentTarget.style.transform='translateY(0)';e.currentTarget.style.boxShadow='';}}>
            <div className="icon-container" style={{background:`${m.color}22`,color:m.color}}>
              <i className={`fas ${m.icon}`}/>
            </div>
            <div>
              <h3>{m.label}</h3>
              <p className="val">{m.value}</p>
              <p style={{margin:0,fontSize:'0.75rem',color:m.color,fontWeight:600}}>Click to view details →</p>
            </div>
          </div>
        ))}
      </div>

      {/* Generate Report */}
      <div className="table-container" style={{marginTop:'1rem'}}>
        <div style={{display:'flex',gap:'1rem',alignItems:'flex-end',flexWrap:'wrap'}}>
          <div>
            <label style={{display:'block',marginBottom:'0.4rem',fontWeight:600,fontSize:'0.9rem'}}>Report Type</label>
            <select value={rType} onChange={e=>setRType(e.target.value)}
              style={{padding:'0.7rem',border:'1px solid #e0e0e0',borderRadius:8,fontSize:'0.9rem',minWidth:220}}>
              <option value="hearing_schedule">Hearing Schedule Report</option>
              <option value="monthly">Monthly Case Report</option>
              <option value="settled">Settled Cases Report</option>
              <option value="unsettled">Unsettled Cases Report</option>
            </select>
          </div>
          <div>
            <label style={{display:'block',marginBottom:'0.4rem',fontWeight:600,fontSize:'0.9rem'}}>Start Date</label>
            <input type="date" value={sd} onChange={e=>setSd(e.target.value)}
              style={{padding:'0.7rem',border:'1px solid #e0e0e0',borderRadius:8,fontSize:'0.9rem'}}/>
          </div>
          <div>
            <label style={{display:'block',marginBottom:'0.4rem',fontWeight:600,fontSize:'0.9rem'}}>End Date</label>
            <input type="date" value={ed} onChange={e=>setEd(e.target.value)}
              style={{padding:'0.7rem',border:'1px solid #e0e0e0',borderRadius:8,fontSize:'0.9rem'}}/>
          </div>
          <button className="btn-add" onClick={async()=>{
            if(!sd||!ed){alert('Select both dates.');return;}
            setGenLoad(true);
            try{const d=await fetchReports(sd,ed,rType);setGenRows(d?.reports||[]);}
            catch(e){alert(e.message);setGenRows([]);}
            finally{setGenLoad(false);}
          }} disabled={genLoad}>{genLoad?'Generating...':'Generate Report'}</button>
        </div>
      </div>

      <div className="table-container" style={{marginTop:'1.5rem'}}>
        <table className="data-table gen-print">
          <thead><tr><th>Case #</th><th>Complainant</th><th>Address</th><th>Offender</th><th>O.Address</th><th>Type</th><th>Date</th><th>Time</th><th>Status</th></tr></thead>
          <tbody>
            {genLoad
              ?<tr><td colSpan={9} style={{textAlign:'center',padding:'2rem'}}><div className="spinner"/></td></tr>
              :!genRows.length
                ?<tr><td colSpan={9} style={{textAlign:'center',padding:'2rem',color:'#999'}}>{sd?'No records found.':'Select dates and click Generate Report.'}</td></tr>
                :genRows.map((r,i)=>(
                  <tr key={i}>
                    <td>{esc(r.case_number)}</td><td>{esc(r.complainant_name)}</td>
                    <td>{esc(r.complainant_address||'N/A')}</td><td>{esc(r.offender_name||'N/A')}</td>
                    <td>{esc(r.offender_address||'N/A')}</td><td>{esc(r.complaint_type||'N/A')}</td>
                    <td>{esc(r.hearing_date||r.display_date||r.date_filed||'')}</td>
                    <td>{esc(r.hearing_time||'-')}</td>
                    <td><span className={`badge ${gsc(r.status||'Pending')}`}>{esc(r.status||'Pending')}</span></td>
                  </tr>
                ))
            }
          </tbody>
        </table>
      </div>
    </div>
  );
}