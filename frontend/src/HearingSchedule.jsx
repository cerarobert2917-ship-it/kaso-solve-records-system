import React, { useState, useEffect } from 'react';
import { fetchSchedules, addSchedule, updateSchedule, deleteSchedule, fetchCaseDetails, lookupCase } from './api';

const HEARING_TYPES   = ['Mediation','Conciliation','Arbitration','Follow-up Hearing','Final Hearing / Resolution'];
const STATUSES        = ['Scheduled','Completed','Cancelled','Rescheduled'];
const PHASES          = ['First Hearing','Second Hearing'];
const MONTHS          = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS            = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

const badgeClass = s => ({Scheduled:'s-scheduled',Completed:'s-completed',Cancelled:'s-cancelled',Rescheduled:'s-rescheduled'}[s]||'s-scheduled');
const esc = s => s ? String(s).replace(/[&<>'"]/g,t=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[t]||t)) : '';
const fmt = d => { try { return new Date(d).toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'}); } catch { return d||''; } };

const EMPTY_FORM = { case_number:'', complainant:'', complainant_number:'', complainant_address:'', offender:'', offender_address:'', hearing_date:'', time:'', lupon_name:'', hearing_type:'Mediation', status:'Scheduled', hearing_phase:'First Hearing' };
const EMPTY_WITNESS = { full_name:'', address:'', statement:'', photo:null, photoPreview:null, existing_photo:null };

// ── WITNESS SECTION with photo upload ──
function WitnessSection({ witnesses, setWitnesses }) {
  const inputSt = {width:'100%',padding:'0.6rem 0.8rem',border:'1px solid #e0e0e0',borderRadius:6,fontSize:'0.9rem',boxSizing:'border-box'};

  const handlePhotoChange = (i, file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
      setWitnesses(ws => ws.map((x,j) => j===i ? {...x, photo:file, photoPreview:e.target.result} : x));
    };
    reader.readAsDataURL(file);
  };

  const removePhoto = i => {
    setWitnesses(ws => ws.map((x,j) => j===i ? {...x, photo:null, photoPreview:null, existing_photo:null} : x));
  };

  return (
    <div className="form-group full" style={{marginTop:'0.5rem'}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'0.5rem'}}>
        <label style={{fontWeight:700,fontSize:'0.88rem',color:'#2e7d32',display:'flex',alignItems:'center',gap:'0.4rem'}}>
          <i className="fas fa-user-friends"/> Witness Information
        </label>
        <button type="button"
          onClick={()=>setWitnesses(w=>[...w,{...EMPTY_WITNESS}])}
          style={{background:'#e8f5e9',border:'1px solid #2e7d32',color:'#2e7d32',borderRadius:6,padding:'3px 10px',fontSize:'0.8rem',cursor:'pointer',fontWeight:600}}>
          + Add Witness
        </button>
      </div>
      <div style={{background:'#f9f9f9',border:'1px solid #e8e8e8',borderRadius:8,padding:'0.75rem',display:'flex',flexDirection:'column',gap:'0.9rem'}}>
        {witnesses.map((w,i)=>(
          <div key={i} style={{background:'#fff',border:'1px solid #e0e0e0',borderRadius:7,padding:'0.75rem',position:'relative'}}>
            {witnesses.length > 1 && (
              <button type="button"
                onClick={()=>setWitnesses(ws=>ws.filter((_,j)=>j!==i))}
                style={{position:'absolute',top:8,right:8,background:'#ffebee',border:'1px solid #e57373',color:'#c62828',borderRadius:5,padding:'2px 7px',cursor:'pointer',fontSize:'0.75rem'}}>
                <i className="fas fa-times"/>
              </button>
            )}
            <div style={{fontSize:'0.78rem',fontWeight:700,color:'#2e7d32',marginBottom:'0.5rem',textTransform:'uppercase',letterSpacing:'0.04em'}}>
              Witness {i+1}
            </div>

            {/* Name + Address */}
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'0.5rem',marginBottom:'0.5rem'}}>
              <div>
                <label style={{display:'block',fontSize:'0.75rem',color:'#888',fontWeight:600,marginBottom:'0.2rem'}}>Full Name <span style={{color:'#e53935'}}>*</span></label>
                <input placeholder="Enter full name" value={w.full_name}
                  onChange={e=>setWitnesses(ws=>ws.map((x,j)=>j===i?{...x,full_name:e.target.value}:x))}
                  style={{...inputSt,fontSize:'0.85rem',padding:'0.5rem 0.7rem'}} />
              </div>
              <div>
                <label style={{display:'block',fontSize:'0.75rem',color:'#888',fontWeight:600,marginBottom:'0.2rem'}}>Address</label>
                <input placeholder="Enter address" value={w.address}
                  onChange={e=>setWitnesses(ws=>ws.map((x,j)=>j===i?{...x,address:e.target.value}:x))}
                  style={{...inputSt,fontSize:'0.85rem',padding:'0.5rem 0.7rem'}} />
              </div>
            </div>

            {/* Statement */}
            <div style={{marginBottom:'0.5rem'}}>
              <label style={{display:'block',fontSize:'0.75rem',color:'#888',fontWeight:600,marginBottom:'0.2rem'}}>Witness Statement</label>
              <textarea placeholder="Enter witness statement or testimony..."
                value={w.statement||''}
                onChange={e=>setWitnesses(ws=>ws.map((x,j)=>j===i?{...x,statement:e.target.value}:x))}
                rows={3}
                style={{...inputSt,fontSize:'0.85rem',padding:'0.5rem 0.7rem',resize:'vertical',minHeight:70,fontFamily:'inherit'}} />
            </div>

            {/* ── PHOTO UPLOAD ── */}
            <div>
              <label style={{display:'block',fontSize:'0.75rem',color:'#888',fontWeight:600,marginBottom:'0.4rem'}}>
                <i className="fas fa-image" style={{marginRight:4}}/> Photo Proof
              </label>
              {/* Preview */}
              {(w.photoPreview || w.existing_photo) ? (
                <div style={{position:'relative',display:'inline-block',marginBottom:'0.4rem'}}>
                  <img
                    src={w.photoPreview || `http://localhost:8000/api/witness-photo?path=${encodeURIComponent(w.existing_photo)}`}
                    alt="Witness proof"
                    style={{width:120,height:120,objectFit:'cover',borderRadius:6,border:'2px solid #c8e6c9',display:'block'}}
                  />
                  <button type="button" onClick={()=>removePhoto(i)}
                    style={{position:'absolute',top:-6,right:-6,background:'#c62828',color:'#fff',border:'none',borderRadius:'50%',width:20,height:20,cursor:'pointer',fontSize:'0.7rem',display:'flex',alignItems:'center',justifyContent:'center'}}>
                    <i className="fas fa-times"/>
                  </button>
                </div>
              ) : null}
              {/* File input */}
              <label style={{display:'inline-flex',alignItems:'center',gap:'0.4rem',background:'#e8f5e9',border:'1px dashed #2e7d32',color:'#2e7d32',borderRadius:6,padding:'0.4rem 0.9rem',cursor:'pointer',fontSize:'0.8rem',fontWeight:600}}>
                <i className="fas fa-upload"/>
                {(w.photoPreview || w.existing_photo) ? 'Change Photo' : 'Upload Photo'}
                <input type="file" accept="image/*"
                  style={{display:'none'}}
                  onChange={e=>{ if(e.target.files[0]) handlePhotoChange(i, e.target.files[0]); }}
                />
              </label>
              <span style={{fontSize:'0.72rem',color:'#bbb',marginLeft:'0.5rem'}}>JPG, PNG (max 5MB)</span>
            </div>
          </div>
        ))}
        {witnesses.length === 0 && (
          <p style={{color:'#bbb',fontSize:'0.82rem',textAlign:'center',margin:0}}>No witnesses added.</p>
        )}
      </div>
    </div>
  );
}

export default function HearingSchedule() {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [view, setView]           = useState('table');
  const [month, setMonth]         = useState(new Date().getMonth());
  const [year, setYear]           = useState(new Date().getFullYear());

  const [showAdd, setShowAdd]     = useState(false);
  const [showEdit, setShowEdit]   = useState(false);
  const [showView, setShowView]   = useState(false);

  const [addForm, setAddForm]     = useState(EMPTY_FORM);
  const [editForm, setEditForm]   = useState({...EMPTY_FORM, id:'', case_id:'', witness_id:''});
  const [addWitnesses, setAddWitnesses]   = useState([{...EMPTY_WITNESS}]);
  const [editWitnesses, setEditWitnesses] = useState([{...EMPTY_WITNESS}]);
  const [viewItem, setViewItem]   = useState(null);
  const [caseDetails, setCaseDetails] = useState(null);

  const load = async () => {
    try {
      setLoading(true);
      const d = await fetchSchedules();
      setSchedules(d?.schedules || []);
    } catch(e) { console.error('fetchSchedules error:', e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const firstH  = schedules.filter(s => s.hearing_phase === 'First Hearing');
  const secondH = schedules.filter(s => s.hearing_phase === 'Second Hearing');

  const handleCaseBlur = async (val, isEdit) => {
    if (!val.trim()) return;
    try {
      const d = await lookupCase(val.trim());
      if (d?.success && d.case) {
        const c = d.case;
        if (isEdit) {
          setEditForm(f => ({...f, complainant: c.complainant_name||f.complainant, complainant_number: c.complainant_number||f.complainant_number, complainant_address: c.complainant_address||f.complainant_address, offender: c.offender_name||f.offender, offender_address: c.offender_address||f.offender_address}));
        } else {
          setAddForm(f => ({...f, complainant: c.complainant_name||'', complainant_number: c.complainant_number||'', complainant_address: c.complainant_address||'', offender: c.offender_name||'', offender_address: c.offender_address||''}));
        }
      }
    } catch {}
  };

  const handleAdd = async e => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(addForm).forEach(([k,v]) => fd.append(k,v));
    const validWitnesses = addWitnesses.filter(w => w.full_name.trim());
    if (validWitnesses.length) {
      fd.append('witnesses', JSON.stringify(validWitnesses.map(w=>({full_name:w.full_name,address:w.address,statement:w.statement,existing_photo:w.existing_photo}))));
      validWitnesses.forEach((w,i) => { if (w.photo) fd.append('witness_photo_'+i, w.photo); });
    }
    try { await addSchedule(fd); setShowAdd(false); setAddForm(EMPTY_FORM); setAddWitnesses([{...EMPTY_WITNESS}]); load(); }
    catch(e) { alert('Error: '+e.message); }
  };

  const handleEdit = async e => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(editForm).forEach(([k,v]) => fd.append(k,v));
    const validWitnesses = editWitnesses.filter(w => w.full_name.trim());
    if (validWitnesses.length) {
      fd.append('witnesses', JSON.stringify(validWitnesses.map(w=>({full_name:w.full_name,address:w.address,statement:w.statement,existing_photo:w.existing_photo}))));
      validWitnesses.forEach((w,i) => { if (w.photo) fd.append('witness_photo_'+i, w.photo); });
    }
    try { await updateSchedule(fd); setShowEdit(false); load(); }
    catch(e) { alert('Error: '+e.message); }
  };

  const handleDelete = async id => {
    if (!window.confirm('Delete this schedule?')) return;
    try { await deleteSchedule(id); load(); }
    catch(e) { alert('Error: '+e.message); }
  };

  const openView = async hs => {
    setViewItem(hs); setCaseDetails(null); setShowView(true);
    try { const d = await fetchCaseDetails(hs.case_id); if(d?.success) setCaseDetails(d); }
    catch { console.error('fetchCaseDetails failed'); }
  };

  const openEdit = hs => {
    setEditForm({
      id: hs.id||'', case_id: hs.case_id||'', witness_id: hs.witness_id||'',
      case_number: hs.case_number||'', complainant: hs.complainant_name||'',
      complainant_number: hs.complainant_number||'',
      complainant_address: hs.complainant_address||'', offender: hs.offender_name||'',
      offender_address: hs.offender_address||'', hearing_date: hs.hearing_date||'',
      time: hs.time||'', lupon_name: hs.lupon_name||'', hearing_type: hs.hearing_type||'Mediation',
      status: hs.status||'Scheduled', hearing_phase: hs.hearing_phase||'First Hearing',
    });
    setEditWitnesses(hs.witnesses?.length
      ? hs.witnesses.map(w=>({full_name:w.full_name||'',address:w.address||'',statement:w.statement||'',photo:null,photoPreview:null,existing_photo:w.photo||null}))
      : [{...EMPTY_WITNESS}]);
    setShowEdit(true);
  };

  // Calendar grid
  const renderCal = () => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month+1, 0).getDate();
    const normalize = d => {
      if (!d) return '';
      const m = String(d).match(/^(\d{4}-\d{2}-\d{2})/);
      if (m) return m[1];
      try { const dt = new Date(d); if (isNaN(dt)) return ''; return `${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}-${String(dt.getDate()).padStart(2,'0')}`; } catch { return ''; }
    };
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
    const statusMeta = s => ({
      Scheduled:   { bg:'#e8f5e9', border:'#2e7d32', text:'#1b5e20', dot:'#2e7d32',  label:'Scheduled'   },
      Completed:   { bg:'#e3f2fd', border:'#1565c0', text:'#0d47a1', dot:'#1565c0',  label:'Completed'   },
      Cancelled:   { bg:'#ffebee', border:'#c62828', text:'#b71c1c', dot:'#c62828',  label:'Cancelled'   },
      Rescheduled: { bg:'#fff3e0', border:'#e65100', text:'#bf360c', dot:'#e65100',  label:'Rescheduled' },
    }[s] || { bg:'#e8f5e9', border:'#2e7d32', text:'#1b5e20', dot:'#2e7d32', label:'Scheduled' });
    const cells = [];
    for (let i=0; i<firstDay; i++) cells.push(<div key={'e'+i} className="cal-cell"></div>);
    for (let d=1; d<=daysInMonth; d++) {
      const ds = `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      const evs = schedules.filter(s => normalize(s.hearing_date) === ds);
      const isToday = ds === todayStr;
      cells.push(
        <div key={d} className="cal-cell" style={isToday ? {background:'#f1f8e9'} : {}}>
          <span className="num" style={isToday ? {background:'#2e7d32',color:'#fff',borderRadius:'50%',width:22,height:22,display:'inline-flex',alignItems:'center',justifyContent:'center',fontSize:'0.78rem'} : {}}>{d}</span>
          {evs.map((ev,i) => {
            const m = statusMeta(ev.status);
            return (
              <div key={i} onClick={()=>openView(ev)} title={`Case #${ev.case_number} — ${ev.hearing_type} · ${ev.status}`}
                style={{cursor:'pointer',background:m.bg,border:`1px solid ${m.border}`,borderLeft:`3px solid ${m.border}`,borderRadius:5,padding:'3px 6px',marginTop:3,fontSize:'0.7rem',lineHeight:1.5,overflow:'hidden'}}>
                <div style={{fontWeight:700,color:m.text,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>📋 Case #{ev.case_number}{ev.time ? ` · ${ev.time}` : ''}</div>
                <div style={{color:m.text,opacity:0.8,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis',fontSize:'0.66rem'}}>{ev.hearing_type||''}</div>
                <div style={{display:'flex',alignItems:'center',gap:3,marginTop:1}}>
                  <span style={{width:6,height:6,borderRadius:'50%',background:m.dot,flexShrink:0,display:'inline-block'}}/>
                  <span style={{color:m.dot,fontWeight:600,fontSize:'0.65rem'}}>{m.label}</span>
                </div>
              </div>
            );
          })}
        </div>
      );
    }
    return cells;
  };

  const inputSt = {width:'100%',padding:'0.6rem 0.8rem',border:'1px solid #e0e0e0',borderRadius:6,fontSize:'0.9rem',boxSizing:'border-box'};
  const selSt   = {...inputSt};
  const FormField = ({label, children}) => (
    <div className="form-group">
      <label style={{display:'block',marginBottom:'0.3rem',fontWeight:600,fontSize:'0.85rem',color:'#555'}}>{label}</label>
      {children}
    </div>
  );
  const TableSection = ({title, data, color}) => (
    <div style={{marginBottom:'2rem'}}>
      <h3 style={{color, marginBottom:'1rem',fontSize:'1.05rem'}}>{title}</h3>
      <div className="table-container">
        <table className="data-table">
          <thead><tr>
            <th>Case #</th><th>Complainant</th><th>C.Address</th><th>Offender</th><th>O.Address</th>
            <th>Type</th><th>Date</th><th>Time</th><th>Lupon</th><th>Status</th><th>Actions</th>
          </tr></thead>
          <tbody>
            {loading
              ? <tr><td colSpan={11} style={{textAlign:'center',padding:'2rem'}}><div className="spinner"></div></td></tr>
              : !data.length
                ? <tr><td colSpan={11} style={{textAlign:'center',padding:'2rem',color:'#999'}}>No schedules found.</td></tr>
                : data.map(hs => (
                  <tr key={hs.id}>
                    <td>{esc(hs.case_number)}</td>
                    <td>{esc(hs.complainant_name)}</td>
                    <td>{esc(hs.complainant_address||'')}</td>
                    <td>{esc(hs.offender_name)}</td>
                    <td>{esc(hs.offender_address||'')}</td>
                    <td>{esc(hs.hearing_type)}</td>
                    <td>{esc(hs.hearing_date)}</td>
                    <td>{esc(hs.time||'')}</td>
                    <td>{esc(hs.lupon_name||'Unassigned')}</td>
                    <td><span className={`badge ${badgeClass(hs.status)}`}>{esc(hs.status||'Scheduled')}</span></td>
                    <td>
                      <div className="action-icons">
                        <button className="action-btn btn-view" onClick={()=>openView(hs)}><i className="fas fa-eye"></i></button>
                        <button className="action-btn btn-edit" onClick={()=>openEdit(hs)}><i className="fas fa-pen"></i></button>
                        <button className="action-btn btn-delete" onClick={()=>handleDelete(hs.id)}><i className="fas fa-trash"></i></button>
                      </div>
                    </td>
                  </tr>
                ))
            }
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div>
      {/* Toolbar */}
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'1.5rem',flexWrap:'wrap',gap:'0.5rem'}}>
        <div className="filters">
          <button className={`filter-pill${view==='table'?' active':''}`} onClick={()=>setView('table')}>Table View</button>
          <button className={`filter-pill${view==='calendar'?' active':''}`} onClick={()=>setView('calendar')}>Calendar View</button>
        </div>
        <button className="btn-add" onClick={()=>{setAddForm(EMPTY_FORM);setAddWitnesses([{...EMPTY_WITNESS}]);setShowAdd(true);}}>
          <i className="fas fa-plus"></i> Add Schedule
        </button>
      </div>

      {/* Table View */}
      {view === 'table' && (
        <div>
          <TableSection title="First Hearing Schedule"  data={firstH}  color="#2e7d32" />
          <TableSection title="Second Hearing Schedule" data={secondH} color="#9c27b0" />
        </div>
      )}

      {/* Calendar View */}
      {view === 'calendar' && (
        <div>
          <div style={{display:'flex',gap:'1rem',marginBottom:'1rem',flexWrap:'wrap'}}>
            <div>
              <label style={{display:'block',fontSize:'0.75rem',color:'#999',fontWeight:600,marginBottom:'0.3rem',textTransform:'uppercase'}}>Month</label>
              <select value={month} onChange={e=>setMonth(+e.target.value)} style={selSt}>{MONTHS.map((m,i)=><option key={i} value={i}>{m}</option>)}</select>
            </div>
            <div>
              <label style={{display:'block',fontSize:'0.75rem',color:'#999',fontWeight:600,marginBottom:'0.3rem',textTransform:'uppercase'}}>Year</label>
              <select value={year} onChange={e=>setYear(+e.target.value)} style={selSt}>{[2020,2021,2022,2023,2024,2025,2026,2027,2028,2029,2030].map(y=><option key={y}>{y}</option>)}</select>
            </div>
          </div>
          <div className="calendar-card">
            <div className="calendar-header"><h2>{MONTHS[month]} {year}</h2></div>
            <div className="cal-grid">
              {DAYS.map(d=><div key={d} className="cal-day-hdr">{d}</div>)}
              {renderCal()}
            </div>
          </div>
          <div style={{display:'flex',gap:'1rem',flexWrap:'wrap',marginTop:'0.85rem',padding:'0.6rem 1rem',background:'#fff',borderRadius:8,border:'1px solid #e8e8e8',alignItems:'center'}}>
            <span style={{fontSize:'0.78rem',fontWeight:700,color:'#888',marginRight:'0.25rem'}}>Status:</span>
            {[{label:'Scheduled',bg:'#e8f5e9',border:'#2e7d32',dot:'#2e7d32'},{label:'Completed',bg:'#e3f2fd',border:'#1565c0',dot:'#1565c0'},{label:'Cancelled',bg:'#ffebee',border:'#c62828',dot:'#c62828'},{label:'Rescheduled',bg:'#fff3e0',border:'#e65100',dot:'#e65100'}].map(s=>(
              <div key={s.label} style={{display:'flex',alignItems:'center',gap:'0.4rem'}}>
                <div style={{width:28,height:16,borderRadius:3,background:s.bg,border:`1.5px solid ${s.border}`,borderLeft:`3px solid ${s.border}`}}/>
                <span style={{fontSize:'0.78rem',color:'#555',fontWeight:500}}>{s.label}</span>
              </div>
            ))}
            <span style={{marginLeft:'auto',fontSize:'0.75rem',color:'#aaa'}}>Click a hearing to view details</span>
          </div>
        </div>
      )}

      {/* ── ADD MODAL ── */}
      {showAdd && (
        <div className="modal-bg active" onClick={()=>setShowAdd(false)}>
          <div className="modal-box wide" onClick={e=>e.stopPropagation()}>
            <h2>Add Schedule <button className="close-btn" onClick={()=>setShowAdd(false)}>&times;</button></h2>
            <form onSubmit={handleAdd}>
              <div className="form-grid">
                <div className="form-group full">
                  <label style={{display:'block',marginBottom:'0.3rem',fontWeight:600,fontSize:'0.85rem',color:'#555'}}>Case #</label>
                  <input style={inputSt} value={addForm.case_number} onChange={e=>setAddForm(f=>({...f,case_number:e.target.value}))} onBlur={e=>handleCaseBlur(e.target.value,false)} required />
                </div>
                <FormField label="Complainant"><input style={inputSt} value={addForm.complainant} onChange={e=>setAddForm(f=>({...f,complainant:e.target.value}))} required /></FormField>
                <FormField label="C.Number"><input style={inputSt} value={addForm.complainant_number} onChange={e=>setAddForm(f=>({...f,complainant_number:e.target.value}))} placeholder="e.g. 09XX-XXX-XXXX" /></FormField>
                <FormField label="C.Address"><input style={inputSt} value={addForm.complainant_address} onChange={e=>setAddForm(f=>({...f,complainant_address:e.target.value}))} /></FormField>
                <FormField label="Offender"><input style={inputSt} value={addForm.offender} onChange={e=>setAddForm(f=>({...f,offender:e.target.value}))} required /></FormField>
                <FormField label="O.Address"><input style={inputSt} value={addForm.offender_address} onChange={e=>setAddForm(f=>({...f,offender_address:e.target.value}))} /></FormField>
                <FormField label="Date"><input type="date" style={inputSt} value={addForm.hearing_date} onChange={e=>setAddForm(f=>({...f,hearing_date:e.target.value}))} required /></FormField>
                <FormField label="Time"><input type="time" style={inputSt} value={addForm.time} onChange={e=>setAddForm(f=>({...f,time:e.target.value}))} required /></FormField>
                <div className="form-group full">
                  <label style={{display:'block',marginBottom:'0.3rem',fontWeight:600,fontSize:'0.85rem',color:'#555'}}>Lupon Member</label>
                  <input style={inputSt} value={addForm.lupon_name} onChange={e=>setAddForm(f=>({...f,lupon_name:e.target.value}))} required />
                </div>
                <FormField label="Hearing Type">
                  <select style={selSt} value={addForm.hearing_type} onChange={e=>setAddForm(f=>({...f,hearing_type:e.target.value}))} required>
                    {HEARING_TYPES.map(t=><option key={t}>{t}</option>)}
                  </select>
                </FormField>
                <FormField label="Status">
                  <select style={selSt} value={addForm.status} onChange={e=>setAddForm(f=>({...f,status:e.target.value}))}>
                    {STATUSES.map(s=><option key={s}>{s}</option>)}
                  </select>
                </FormField>
                <FormField label="Phase">
                  <select style={selSt} value={addForm.hearing_phase} onChange={e=>setAddForm(f=>({...f,hearing_phase:e.target.value}))}>
                    {PHASES.map(p=><option key={p}>{p}</option>)}
                  </select>
                </FormField>
                <WitnessSection witnesses={addWitnesses} setWitnesses={setAddWitnesses}/>
              </div>
              <button type="submit" className="btn-save">Save</button>
              <button type="button" className="btn-cancel" onClick={()=>setShowAdd(false)}>Cancel</button>
            </form>
          </div>
        </div>
      )}

      {/* ── EDIT MODAL ── */}
      {showEdit && (
        <div className="modal-bg active" onClick={()=>setShowEdit(false)}>
          <div className="modal-box wide" onClick={e=>e.stopPropagation()}>
            <h2>Edit Schedule <button className="close-btn" onClick={()=>setShowEdit(false)}>&times;</button></h2>
            <form onSubmit={handleEdit}>
              <div className="form-grid">
                <div className="form-group full">
                  <label style={{display:'block',marginBottom:'0.3rem',fontWeight:600,fontSize:'0.85rem',color:'#555'}}>Case #</label>
                  <input style={inputSt} value={editForm.case_number} onChange={e=>setEditForm(f=>({...f,case_number:e.target.value}))} onBlur={e=>handleCaseBlur(e.target.value,true)} required />
                </div>
                <FormField label="Complainant"><input style={inputSt} value={editForm.complainant} onChange={e=>setEditForm(f=>({...f,complainant:e.target.value}))} required /></FormField>
                <FormField label="C.Number"><input style={inputSt} value={editForm.complainant_number||''} onChange={e=>setEditForm(f=>({...f,complainant_number:e.target.value}))} placeholder="e.g. 09XX-XXX-XXXX" /></FormField>
                <FormField label="C.Address"><input style={inputSt} value={editForm.complainant_address} onChange={e=>setEditForm(f=>({...f,complainant_address:e.target.value}))} /></FormField>
                <FormField label="Offender"><input style={inputSt} value={editForm.offender} onChange={e=>setEditForm(f=>({...f,offender:e.target.value}))} required /></FormField>
                <FormField label="O.Address"><input style={inputSt} value={editForm.offender_address} onChange={e=>setEditForm(f=>({...f,offender_address:e.target.value}))} /></FormField>
                <FormField label="Date"><input type="date" style={inputSt} value={editForm.hearing_date} onChange={e=>setEditForm(f=>({...f,hearing_date:e.target.value}))} required /></FormField>
                <FormField label="Time"><input type="time" style={inputSt} value={editForm.time} onChange={e=>setEditForm(f=>({...f,time:e.target.value}))} required /></FormField>
                <div className="form-group full">
                  <label style={{display:'block',marginBottom:'0.3rem',fontWeight:600,fontSize:'0.85rem',color:'#555'}}>Lupon Member</label>
                  <input style={inputSt} value={editForm.lupon_name} onChange={e=>setEditForm(f=>({...f,lupon_name:e.target.value}))} required />
                </div>
                <FormField label="Hearing Type">
                  <select style={selSt} value={editForm.hearing_type} onChange={e=>setEditForm(f=>({...f,hearing_type:e.target.value}))} required>
                    {HEARING_TYPES.map(t=><option key={t}>{t}</option>)}
                  </select>
                </FormField>
                <FormField label="Status">
                  <select style={selSt} value={editForm.status} onChange={e=>setEditForm(f=>({...f,status:e.target.value}))}>
                    {STATUSES.map(s=><option key={s}>{s}</option>)}
                  </select>
                </FormField>
                <FormField label="Phase">
                  <select style={selSt} value={editForm.hearing_phase} onChange={e=>setEditForm(f=>({...f,hearing_phase:e.target.value}))}>
                    {PHASES.map(p=><option key={p}>{p}</option>)}
                  </select>
                </FormField>
                <WitnessSection witnesses={editWitnesses} setWitnesses={setEditWitnesses}/>
              </div>
              <button type="submit" className="btn-save">Update</button>
              <button type="button" className="btn-cancel" onClick={()=>setShowEdit(false)}>Cancel</button>
            </form>
          </div>
        </div>
      )}

      {/* ── VIEW MODAL ── */}
      {showView && viewItem && (
        <div className="modal-bg active" onClick={()=>setShowView(false)}>
          <div className="modal-box wide" style={{maxHeight:'85vh',overflowY:'auto'}} onClick={e=>e.stopPropagation()}>
            <h2>Hearing Details — Case #{esc(viewItem.case_number)} <button className="close-btn" onClick={()=>setShowView(false)}>&times;</button></h2>
            <div style={{padding:'1rem'}}>
              <div className="detail-section">
                <div className="detail-hdr">Case Information</div>
                <div className="detail-grid">
                  <div><span className="detail-label">Case #</span><span>{esc(viewItem.case_number)}</span></div>
                  <div><span className="detail-label">Complainant</span><span>{esc(viewItem.complainant_name)}</span></div>
                  <div><span className="detail-label">C.Number</span><span>{esc(viewItem.complainant_number||'N/A')}</span></div>
                  <div className="full"><span className="detail-label">C.Address</span><span>{esc(viewItem.complainant_address||'N/A')}</span></div>
                  <div><span className="detail-label">Offender</span><span>{esc(viewItem.offender_name)}</span></div>
                  <div><span className="detail-label">O.Address</span><span>{esc(viewItem.offender_address||'N/A')}</span></div>
                  <div><span className="detail-label">Status</span><span><span className={`badge ${badgeClass(viewItem.status)}`}>{esc(viewItem.status)}</span></span></div>
                </div>
              </div>
              <div className="detail-section">
                <div className="detail-hdr">Hearing Information</div>
                {caseDetails?.hearings ? (
                  <table className="data-table" style={{fontSize:'0.85rem'}}>
                    <thead><tr><th>Date</th><th>Time</th><th>Type</th><th>Phase</th><th>Lupon</th><th>Status</th></tr></thead>
                    <tbody>
                      {[viewItem,...(caseDetails.hearings||[]).filter(h=>h.id!==viewItem.id)].map((h,i)=>(
                        <tr key={i}>
                          <td>{esc(h.hearing_date)}</td><td>{esc(h.time||'')}</td>
                          <td>{esc(h.hearing_type)}</td><td>{esc(h.hearing_phase||'First')}</td>
                          <td>{esc(h.lupon_name||'Unassigned')}</td>
                          <td><span className={`badge ${badgeClass(h.status)}`}>{esc(h.status||'Scheduled')}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : <p style={{textAlign:'center',color:'#999',padding:'1rem'}}>Loading hearings...</p>}
              </div>

              {/* ── WITNESS INFO WITH PHOTO ── */}
              <div className="detail-section">
                <div className="detail-hdr">Witness Information</div>
                {(() => {
                  const witnesses = viewItem.witnesses || [];
                  if (!witnesses.length) {
                    return <p style={{textAlign:'center',color:'#999',padding:'1rem'}}>No witness information for this hearing.</p>;
                  }
                  return (
                    <div style={{display:'flex',flexDirection:'column',gap:'0.75rem'}}>
                      {witnesses.map((w,i)=>(
                        <div key={i} style={{background:'#fff',borderRadius:8,border:'1px solid #e8e8e8',overflow:'hidden'}}>
                          <div style={{display:'flex',gap:'1rem',padding:'0.75rem',alignItems:'flex-start'}}>
                            {/* Photo or avatar */}
                            <div style={{flexShrink:0}}>
                              {w.photo ? (
                                <img
                                  src={`http://localhost:8000/api/witness-photo?path=${encodeURIComponent(w.photo)}`}
                                  alt={w.full_name}
                                  style={{width:80,height:80,objectFit:'cover',borderRadius:8,border:'2px solid #c8e6c9'}}
                                  onError={e=>{e.target.style.display='none';e.target.nextSibling.style.display='flex';}}
                                />
                              ) : null}
                              <div style={{width:80,height:80,borderRadius:8,background:'#e8f5e9',display: w.photo ? 'none' : 'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
                                <i className="fas fa-user" style={{fontSize:'2rem',color:'#2e7d32'}}></i>
                              </div>
                            </div>
                            {/* Info */}
                            <div style={{flex:1,minWidth:0}}>
                              <div style={{fontWeight:700,fontSize:'0.95rem',color:'#222',marginBottom:'0.2rem'}}>{esc(w.full_name)}</div>
                              {w.address && <div style={{fontSize:'0.82rem',color:'#777',marginBottom:'0.2rem'}}><i className="fas fa-map-marker-alt" style={{marginRight:4,color:'#2e7d32'}}/>{esc(w.address)}</div>}
                              {w.photo && (
                                <a href={`http://localhost:8000/api/witness-photo?path=${encodeURIComponent(w.photo)}`} target="_blank" rel="noreferrer"
                                  style={{display:'inline-flex',alignItems:'center',gap:'0.3rem',fontSize:'0.78rem',color:'#1565c0',marginTop:'0.25rem'}}>
                                  <i className="fas fa-external-link-alt"/> View Full Photo
                                </a>
                              )}
                            </div>
                          </div>
                          {w.statement && (
                            <div style={{padding:'0.5rem 0.75rem',background:'#fafafa',borderTop:'1px solid #f0f0f0',color:'#555',fontSize:'0.82rem',lineHeight:1.6}}>
                              <span style={{fontWeight:600,color:'#888',marginRight:'0.4rem'}}>Statement:</span>
                              {esc(w.statement)}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}