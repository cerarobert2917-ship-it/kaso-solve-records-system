import React, { useState, useEffect } from 'react';
import { fetchCases, deleteCase, addCase, updateCase, fetchDocuments, uploadDocument, deleteDocument } from './api';
import { Link } from 'react-router-dom';

const cTypes = ['Noise Complaint','Property Dispute','Verbal Altercation','Theft','Physical Assault','Trespassing','Other'];

const DOC_TYPES = [
  'Sinumpaang Salaysay','Barangay Blotter','Complaint Form','Barangay Certification',
  'Summons / Notice','Kasunduan / Agreement','Certification to File Action (CFA)',
  'Mediation Report','Lupon Resolution','Photo Evidence','Incident Report',
  'Certificate of Completion','Affidavit','Notice of Hearing','Other',
];

const DOC_TYPE_ICON = {
  'Complaint Form':'fa-file-alt','Barangay Certification':'fa-certificate',
  'Summon':'fa-envelope-open-text','Mediation Agreement':'fa-handshake',
  'Incident Report':'fa-file-contract','Certificate of Completion':'fa-award',
  'Affidavit':'fa-file-signature','Notice of Hearing':'fa-calendar-check','Other':'fa-file',
};

const STATUS_DOC_BADGE = {
  'Finalized':'s-settled','Pending Approval':'s-pending',
  'For Revision':'s-revision','Rejected':'s-rejected','Voided':'s-voided',
};
const STATUSES_DOC = ['Pending Approval','Finalized','For Revision','Rejected','Voided'];

const gsc = s => ({'Settled':'s-settled','Completed':'s-completed','Pending':'s-pending','Unsettled':'s-unsettled','Scheduled':'s-scheduled'}[s]||'s-pending');
const esc = s => s ? String(s).replace(/[&<>'"]/g, t=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[t]||t)) : '';
const fmt = d => { try { return new Date(d).toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'}); } catch { return d||''; } };

const inputSt = { width:'100%', padding:'0.55rem 0.8rem', border:'1px solid #e0e0e0', borderRadius:7, fontSize:'0.9rem', boxSizing:'border-box' };

/* ── Small inline document upload form ── */
function DocUploadRow({ caseId, caseNumber, onUploaded }) {
  const [open, setOpen]   = useState(false);
  const [form, setForm]   = useState({ document_title:'', document_type:'', status:'Pending Approval' });
  const [file, setFile]   = useState(null);
  const [busy, setBusy]   = useState(false);

  const submit = async e => {
    e.preventDefault();
    if (!file) return alert('Please choose a file.');
    const fd = new FormData();
    fd.append('document_title',  form.document_title);
    fd.append('document_type',   form.document_type);
    fd.append('status',          form.status);
    fd.append('case_id',         caseId);
    fd.append('case_reference',  caseNumber);
    fd.append('document_file',   file);
    setBusy(true);
    try { await uploadDocument(fd); setOpen(false); setForm({ document_title:'', document_type:'', status:'Pending Approval' }); setFile(null); onUploaded(); }
    catch(e) { alert('Upload failed: '+e.message); }
    finally  { setBusy(false); }
  };

  if (!open) return (
    <button onClick={()=>setOpen(true)}
      style={{display:'flex',alignItems:'center',gap:6,padding:'7px 14px',background:'#2e7d32',color:'#fff',border:'none',borderRadius:8,fontSize:'0.85rem',cursor:'pointer',fontWeight:600}}>
      <i className="fas fa-plus"></i> Upload Document
    </button>
  );

  return (
    <div style={{background:'#f9fbe7',border:'1px solid #c5e1a5',borderRadius:10,padding:'1rem',marginBottom:'0.75rem'}}>
      <div style={{fontWeight:600,fontSize:'0.9rem',marginBottom:'0.75rem',color:'#33691e'}}>
        <i className="fas fa-upload" style={{marginRight:6}}></i>Upload new document for {caseNumber}
      </div>
      <form onSubmit={submit}>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'0.6rem',marginBottom:'0.6rem'}}>
          <div>
            <label style={{fontSize:'0.8rem',fontWeight:600,display:'block',marginBottom:3}}>Document Title *</label>
            <input style={inputSt} required value={form.document_title}
              onChange={e=>setForm(f=>({...f,document_title:e.target.value}))} placeholder="e.g. Summon for Juan Dela Cruz" />
          </div>
          <div>
            <label style={{fontSize:'0.8rem',fontWeight:600,display:'block',marginBottom:3}}>Document Type</label>
            <input
              list="doc-type-list"
              style={inputSt}
              placeholder="Select or type document type..."
              value={form.document_type}
              onChange={e=>setForm(f=>({...f,document_type:e.target.value}))}
            />
            <datalist id="doc-type-list">
              {DOC_TYPES.map(t=><option key={t} value={t}/>)}
            </datalist>
          </div>
          <div>
            <label style={{fontSize:'0.8rem',fontWeight:600,display:'block',marginBottom:3}}>File (PDF/Image) *</label>
            <input type="file" accept=".pdf,.jpg,.jpeg,.png" style={{...inputSt,padding:'0.35rem'}}
              onChange={e=>setFile(e.target.files[0])} required />
          </div>
          <div>
            <label style={{fontSize:'0.8rem',fontWeight:600,display:'block',marginBottom:3}}>Status</label>
            <select style={inputSt} value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>
              {STATUSES_DOC.map(s=><option key={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div style={{display:'flex',gap:'0.5rem'}}>
          <button type="submit" disabled={busy}
            style={{padding:'7px 16px',background:'#2e7d32',color:'#fff',border:'none',borderRadius:7,fontSize:'0.85rem',cursor:'pointer',fontWeight:600}}>
            {busy ? <><i className="fas fa-spinner fa-spin"></i> Uploading...</> : <><i className="fas fa-upload"></i> Upload</>}
          </button>
          <button type="button" onClick={()=>setOpen(false)}
            style={{padding:'7px 14px',background:'#fff',color:'#666',border:'1px solid #ddd',borderRadius:7,fontSize:'0.85rem',cursor:'pointer'}}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

/* ── Documents panel shown inside the Case View modal ── */
function CaseDocumentsPanel({ caseId, caseNumber }) {
  const [docs, setDocs]     = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const d = await fetchDocuments(caseId);
      setDocs(d?.documents || []);
    } catch(e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { if (caseId) load(); }, [caseId]);

  const handleDelete = async id => {
    if (!window.confirm('Delete this document?')) return;
    try { await deleteDocument(id); load(); }
    catch(e) { alert('Delete error: '+e.message); }
  };

  return (
    <div style={{marginTop:'1.25rem'}}>
      {/* Section header */}
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'0.75rem',borderTop:'1px solid #e8e8e8',paddingTop:'1rem'}}>
        <div style={{fontWeight:700,fontSize:'1rem',color:'#2e7d32',display:'flex',alignItems:'center',gap:8}}>
          <i className="fas fa-folder-open"></i>
          Case Documents
          {!loading && (
            <span style={{background:'#e8f5e9',color:'#2e7d32',fontSize:'0.75rem',fontWeight:700,padding:'2px 8px',borderRadius:10}}>
              {docs.length}
            </span>
          )}
        </div>
      </div>

      {/* Upload form */}
      <DocUploadRow caseId={caseId} caseNumber={caseNumber} onUploaded={load} />

      {/* Documents list */}
      {loading ? (
        <div style={{textAlign:'center',padding:'1.5rem',color:'#999'}}>
          <div className="spinner"></div>
        </div>
      ) : !docs.length ? (
        <div style={{textAlign:'center',padding:'1.5rem',color:'#bbb',background:'#fafafa',borderRadius:8,border:'1px dashed #e0e0e0'}}>
          <i className="fas fa-folder-open" style={{fontSize:'1.8rem',display:'block',marginBottom:6}}></i>
          No documents uploaded yet for this case.
        </div>
      ) : (
        <div style={{display:'flex',flexDirection:'column',gap:'0.5rem'}}>
          {docs.map(d => (
            <div key={d.id} style={{display:'flex',alignItems:'center',gap:'0.75rem',background:'#fff',border:'1px solid #e8e8e8',borderRadius:9,padding:'0.65rem 0.9rem',transition:'box-shadow 0.15s'}}
              onMouseEnter={e=>e.currentTarget.style.boxShadow='0 2px 8px rgba(0,0,0,0.08)'}
              onMouseLeave={e=>e.currentTarget.style.boxShadow='none'}>
              {/* Icon */}
              <div style={{width:36,height:36,borderRadius:8,background:'#e8f5e9',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
                <i className={`fas ${DOC_TYPE_ICON[d.document_type]||'fa-file-alt'}`} style={{color:'#2e7d32',fontSize:'1rem'}}></i>
              </div>
              {/* Info */}
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontWeight:600,fontSize:'0.88rem',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>
                  {esc(d.document_name)}
                </div>
                <div style={{display:'flex',alignItems:'center',gap:6,marginTop:2,flexWrap:'wrap'}}>
                  {d.document_type && (
                    <span style={{background:'#f1f8e9',color:'#558b2f',fontSize:'0.72rem',fontWeight:600,padding:'1px 7px',borderRadius:4}}>
                      {esc(d.document_type)}
                    </span>
                  )}
                  <span className={`badge ${STATUS_DOC_BADGE[d.status]||'s-pending'}`} style={{fontSize:'0.7rem',padding:'1px 7px'}}>
                    {esc(d.status||'Pending Approval')}
                  </span>
                  <span style={{fontSize:'0.72rem',color:'#999'}}>{fmt(d.date_uploaded)}</span>
                </div>
              </div>
              {/* Actions */}
              <div style={{display:'flex',gap:6,flexShrink:0}}>
                <a href={`http://localhost:8000/api/documents/${d.id}/download`}
                  target="_blank" rel="noopener"
                  title="Download"
                  style={{width:30,height:30,borderRadius:6,background:'#e3f2fd',display:'flex',alignItems:'center',justifyContent:'center',color:'#1976d2',textDecoration:'none',fontSize:'0.85rem'}}>
                  <i className="fas fa-download"></i>
                </a>
                <button onClick={()=>handleDelete(d.id)} title="Delete"
                  style={{width:30,height:30,borderRadius:6,background:'#ffebee',border:'none',cursor:'pointer',color:'#c62828',fontSize:'0.85rem',display:'flex',alignItems:'center',justifyContent:'center'}}>
                  <i className="fas fa-trash"></i>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════
   MAIN CaseRecords Component
══════════════════════════════════════════════ */
export default function CaseRecords() {
  const [cases, setCases]   = useState([]);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showA, setShowA]   = useState(false);
  const [showE, setShowE]   = useState(false);
  const [showV, setShowV]   = useState(false);
  const [sel, setSel]       = useState(null);

  const load = async () => {
    try { setLoading(true); const d = await fetchCases(filter, search); setCases(d?.cases || []); }
    catch(e) { console.error(e); } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [filter]);

  const nextCaseNum = () => {
    if (!cases.length) return `${new Date().getFullYear()}-001`;
    let mx = 0;
    cases.forEach(c => { const m = String(c.case_number||'').match(/^(\d{4})-(\d+)$/); if(m && parseInt(m[2])>mx) mx=parseInt(m[2]); });
    return `${new Date().getFullYear()}-${String(mx+1).padStart(3,'0')}`;
  };

  const hAdd = async e => { e.preventDefault(); try { await addCase(new FormData(e.target)); setShowA(false); load(); } catch(e) { alert('Error: '+e.message); } };
  const hEdit = async e => { e.preventDefault(); const fd=new FormData(e.target); fd.append('id',sel.id); try { await updateCase(fd); setShowE(false); load(); } catch(e) { alert('Error: '+e.message); } };
  const hDel = async id => { if (!window.confirm('Delete this case?')) return; try { await deleteCase(id); load(); } catch(e) { alert('Error: '+e.message); } };

  const filtered = search.trim()
    ? cases.filter(c =>
        (c.case_number||'').toLowerCase().includes(search.toLowerCase()) ||
        (c.complainant_name||'').toLowerCase().includes(search.toLowerCase()) ||
        (c.offender_name||'').toLowerCase().includes(search.toLowerCase()))
    : cases;

  return (
    <div>
      {/* Toolbar */}
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'1rem',flexWrap:'wrap',gap:'0.5rem'}}>
        <input className="search-bar" placeholder="Search cases..." value={search}
          onChange={e=>setSearch(e.target.value)} onKeyDown={e=>e.key==='Enter'&&load()} style={{flex:1,maxWidth:300}} />
        <button className="btn-add" onClick={()=>setShowA(true)}><i className="fas fa-plus"></i> Add Case</button>
      </div>

      <div className="filters">
        {['All','Pending','Settled','Unsettled'].map(f=>(
          <button key={f} className={`filter-pill ${filter===f?'active':''}`} onClick={()=>setFilter(f)}>
            {f==='All'?'All Cases':f}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr><th>Case #</th><th>Complainant</th><th>C.Number</th><th>C.Address</th><th>Offender</th><th>O.Address</th><th>Type</th><th>Date</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {loading
              ? <tr><td colSpan={10} style={{textAlign:'center',padding:'2rem'}}><div className="spinner"></div></td></tr>
              : !filtered.length
                ? <tr><td colSpan={10} style={{textAlign:'center',padding:'2rem',color:'#999'}}>No records found.</td></tr>
                : filtered.map(c=>(
                  <tr key={c.id}>
                    <td>
                      <span onClick={()=>{setSel(c);setShowV(true);}} style={{color:'#2e7d32',fontWeight:600,cursor:'pointer',textDecoration:'underline dotted'}}>
                        {esc(c.case_number)}
                      </span>
                    </td>
                    <td>{esc(c.complainant_name)}</td>
                    <td>{esc(c.complainant_number||'')}</td>
                    <td>{esc(c.complainant_address||'')}</td>
                    <td>{esc(c.offender_name)}</td>
                    <td>{esc(c.offender_address||'')}</td>
                    <td>{esc(c.complaint_type)}</td>
                    <td>{esc(c.date_filed)}</td>
                    <td><span className={`badge ${gsc(c.status)}`}>{esc(c.status)}</span></td>
                    <td>
                      <div className="action-icons">
                        <button className="action-btn btn-view" title="View" onClick={()=>{setSel(c);setShowV(true);}}><i className="fas fa-eye"></i></button>
                        <button className="action-btn btn-edit" title="Edit" onClick={()=>{setSel(c);setShowE(true);}}><i className="fas fa-pen"></i></button>
                        <button className="action-btn btn-delete" title="Delete" onClick={()=>hDel(c.id)}><i className="fas fa-trash"></i></button>
                      </div>
                    </td>
                  </tr>
                ))
            }
          </tbody>
        </table>
      </div>

      {/* ── ADD MODAL ── */}
      {showA && (
        <div className="modal-bg active" onClick={()=>setShowA(false)}>
          <div className="modal-box" onClick={e=>e.stopPropagation()}>
            <h2>Add Case <button className="close-btn" onClick={()=>setShowA(false)}>&times;</button></h2>
            <form onSubmit={hAdd}>
              <div className="form-grid">
                <div className="form-group full"><label>Case #</label><input name="case_number" defaultValue={nextCaseNum()} readOnly style={{background:'#f5f5f5'}} /></div>
                <div className="form-group"><label>Complainant</label><input name="complainant_name" required /></div>
                <div className="form-group"><label>C.Number</label><input name="complainant_number" placeholder="e.g. 09XX-XXX-XXXX" /></div>
                <div className="form-group"><label>C.Address</label><input name="complainant_address" required /></div>
                <div className="form-group"><label>Offender</label><input name="offender_name" required /></div>
                <div className="form-group"><label>O.Address</label><input name="offender_address" required /></div>
                <div className="form-group full"><label>Type</label>
                  <input name="complaint_type" list="ctype-list" placeholder="Select or type a complaint type..." style={{width:'100%',padding:'0.6rem 0.8rem',border:'1px solid #e0e0e0',borderRadius:6,fontSize:'0.9rem',boxSizing:'border-box'}} required defaultValue="" />
                  <datalist id="ctype-list">{cTypes.map(t=><option key={t} value={t}/>)}</datalist>
                </div>
                <div className="form-group"><label>Date Filed</label><input type="date" name="date_filed" defaultValue={new Date().toISOString().split('T')[0]} required /></div>
                <div className="form-group"><label>Status</label>
                  <select name="status"><option>Pending</option><option>Settled</option><option>Unsettled</option></select>
                </div>
              </div>
              <button type="submit" className="btn-save">Save Case</button>
              <button type="button" className="btn-cancel" onClick={()=>setShowA(false)}>Cancel</button>
            </form>
          </div>
        </div>
      )}

      {/* ── EDIT MODAL ── */}
      {showE && sel && (
        <div className="modal-bg active" onClick={()=>setShowE(false)}>
          <div className="modal-box" onClick={e=>e.stopPropagation()}>
            <h2>Edit Case <button className="close-btn" onClick={()=>setShowE(false)}>&times;</button></h2>
            <form onSubmit={hEdit}>
              <div className="form-grid">
                <div className="form-group full"><label>Case #</label><input name="case_number" defaultValue={sel.case_number} readOnly style={{background:'#f5f5f5'}} /></div>
                <div className="form-group"><label>Complainant</label><input name="complainant_name" defaultValue={sel.complainant_name} required /></div>
                <div className="form-group"><label>C.Number</label><input name="complainant_number" defaultValue={sel.complainant_number||''} placeholder="e.g. 09XX-XXX-XXXX" /></div>
                <div className="form-group"><label>C.Address</label><input name="complainant_address" defaultValue={sel.complainant_address} required /></div>
                <div className="form-group"><label>Offender</label><input name="offender_name" defaultValue={sel.offender_name} required /></div>
                <div className="form-group"><label>O.Address</label><input name="offender_address" defaultValue={sel.offender_address} required /></div>
                <div className="form-group full"><label>Type</label>
                  <input name="complaint_type" list="ctype-list-edit" placeholder="Select or type a complaint type..." style={{width:'100%',padding:'0.6rem 0.8rem',border:'1px solid #e0e0e0',borderRadius:6,fontSize:'0.9rem',boxSizing:'border-box'}} required defaultValue={sel.complaint_type} />
                  <datalist id="ctype-list-edit">{cTypes.map(t=><option key={t} value={t}/>)}</datalist>
                </div>
                <div className="form-group"><label>Date Filed</label><input type="date" name="date_filed" defaultValue={sel.date_filed} required /></div>
                <div className="form-group"><label>Status</label>
                  <select name="status" defaultValue={sel.status}><option>Pending</option><option>Settled</option><option>Unsettled</option></select>
                </div>
              </div>
              <button type="submit" className="btn-save">Update Case</button>
              <button type="button" className="btn-cancel" onClick={()=>setShowE(false)}>Cancel</button>
            </form>
          </div>
        </div>
      )}

      {/* ── VIEW MODAL (with Documents panel) ── */}
      {showV && sel && (
        <div className="modal-bg active" onClick={()=>setShowV(false)}>
          <div className="modal-box wide" style={{maxWidth:760,maxHeight:'90vh',overflowY:'auto'}} onClick={e=>e.stopPropagation()}>
            <h2>
              Case Details
              <span style={{marginLeft:10,fontSize:'0.85rem',fontWeight:400,color:'#666'}}>
                — {sel.case_number}
              </span>
              <button className="close-btn" onClick={()=>setShowV(false)}>&times;</button>
            </h2>

            {/* Case info grid */}
            <div className="detail-grid">
              <div><span className="detail-label">Case #</span><span style={{fontWeight:700,color:'#2e7d32'}}>{esc(sel.case_number)}</span></div>
              <div><span className="detail-label">Status</span><span><span className={`badge ${gsc(sel.status)}`}>{esc(sel.status)}</span></span></div>
              <div><span className="detail-label">Complainant</span><span>{esc(sel.complainant_name)}</span></div>
              <div><span className="detail-label">Contact #</span><span>{esc(sel.complainant_number||'N/A')}</span></div>
              <div><span className="detail-label">Date Filed</span><span>{esc(sel.date_filed)}</span></div>
              <div><span className="detail-label">Type</span><span>{esc(sel.complaint_type)}</span></div>
              <div className="full"><span className="detail-label">Complainant Address</span><span>{esc(sel.complainant_address||'N/A')}</span></div>
              <div><span className="detail-label">Offender</span><span>{esc(sel.offender_name)}</span></div>
              <div className="full"><span className="detail-label">Offender Address</span><span>{esc(sel.offender_address||'N/A')}</span></div>
            </div>

            {/* ── Documents panel ── */}
            <CaseDocumentsPanel caseId={sel.id} caseNumber={sel.case_number} />
          </div>
        </div>
      )}
    </div>
  );
}