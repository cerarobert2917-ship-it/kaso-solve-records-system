import React, { useState, useEffect } from 'react';
import { fetchDocuments, uploadDocument, updateDocument, deleteDocument } from './api';

const TEMPLATES = [
  { id:'t1', name:'Complaint Form',  icon:'fa-file-alt',           badge:'Common',    title:'Complaint Form',            status:'Pending Approval',
    preview: `COMPLAINT FORM\n\nDate: ___________\nCase No.: ___________\n\nCOMPLAINANT\nName: ___________________________\nAddress: ___________________________\nContact No.: ___________________________\n\nRESPONDENT / OFFENDER\nName: ___________________________\nAddress: ___________________________\n\nNATURE OF COMPLAINT\n________________________________________________\n________________________________________________\n________________________________________________\n\nRELIEF SOUGHT\n________________________________________________\n________________________________________________\n\nSignature of Complainant: ___________________\nDate: ___________` },

  { id:'t2', name:'Barangay Cert',   icon:'fa-certificate',        badge:'Official',  title:'Barangay Certification',    status:'Pending Approval',
    preview: `BARANGAY CERTIFICATION\n\nDate: ___________\n\nTO WHOM IT MAY CONCERN:\n\nThis is to certify that the dispute between:\n\nComplainant: ___________________________\nRespondent:  ___________________________\n\nwas duly registered with this Barangay on ___________\nand that the parties have appeared before the Lupong\nTagapamayapa for mediation/conciliation.\n\nIssued upon request for whatever legal purpose\nit may serve.\n\n\nPunong Barangay: ___________________________\nSignature: ___________________\nDate: ___________` },

  { id:'t3', name:'Summon',          icon:'fa-envelope-open-text', badge:'Legal',     title:'Summon Notification',       status:'Pending Approval',
    preview: `SUMMONS\n\nDate: ___________\nCase No.: ___________\n\nTO: ___________________________\n    ___________________________\n    (Name and Address of Respondent)\n\nYou are hereby summoned to appear before\nthe LUPONG TAGAPAMAYAPA of Barangay ______\non _____________ at ______ o'clock in the\n_______ to answer the complaint filed\nagainst you by ___________________________.\n\nFAILURE TO APPEAR without justifiable cause\nshall be ground for the issuance of a\ncertification for filing of the action in court.\n\n\nLupon Secretary: ___________________________\nSignature: ___________________` },

  { id:'t4', name:'Mediation',       icon:'fa-handshake',          badge:'Important', title:'Mediation Agreement',       status:'Pending Approval',
    preview: `MEDIATION AGREEMENT\n\nDate: ___________\nCase No.: ___________\n\nThis agreement is entered into by:\n\nParty A (Complainant): ___________________________\nParty B (Respondent):  ___________________________\n\nBoth parties agree to the following terms:\n\n1. ________________________________________________\n2. ________________________________________________\n3. ________________________________________________\n\nThe parties agree to abide by the terms stated\nabove in good faith and mutual respect.\n\n\nComplainant Signature: ___________________\nRespondent Signature:  ___________________\nLupon Facilitator:     ___________________\nDate: ___________` },

  { id:'t5', name:'Incident Report', icon:'fa-file-contract',      badge:'Official',  title:'Incident Report',           status:'Pending Approval',
    preview: `INCIDENT REPORT\n\nDate of Incident: ___________\nTime: ___________\nPlace: ___________________________\nCase No.: ___________\n\nPERSONS INVOLVED\nComplainant: ___________________________\nRespondent:  ___________________________\n\nDESCRIPTION OF INCIDENT\n________________________________________________\n________________________________________________\n________________________________________________\n________________________________________________\n\nWITNESSES\nName: ___________________________\nStatement: ________________________________________________\n\nACTION TAKEN\n________________________________________________\n________________________________________________\n\nReporting Officer: ___________________________\nDate: ___________` },

  { id:'t6', name:'Completion Cert', icon:'fa-award',              badge:'Final',     title:'Certificate of Completion', status:'Finalized',
    preview: `CERTIFICATE OF COMPLETION\n\nDate: ___________\nCase No.: ___________\n\nTO WHOM IT MAY CONCERN:\n\nThis certifies that the dispute between:\n\nComplainant: ___________________________\nRespondent:  ___________________________\n\nhas been SUCCESSFULLY RESOLVED through\nthe Katarungang Pambarangay proceedings\non _____________.\n\nThe parties have reached a mutual agreement\nand the case is hereby considered CLOSED.\n\n\nPunong Barangay: ___________________________\nLupon Chairman:  ___________________________\nDate: ___________` },

  { id:'t7', name:'Affidavit',       icon:'fa-file-signature',     badge:'Legal',     title:'Affidavit',                 status:'Pending Approval',
    preview: `AFFIDAVIT\n\nI, ___________________________, of legal age,\n___________ (civil status), Filipino citizen,\nand a resident of ___________________________,\nafter being sworn in accordance with law,\nhereby depose and state:\n\n1. ________________________________________________\n   ________________________________________________\n\n2. ________________________________________________\n   ________________________________________________\n\n3. ________________________________________________\n   ________________________________________________\n\nIN WITNESS WHEREOF, I have hereunto set my\nhand this ___ day of ________, 20___ at\n___________________________, Philippines.\n\n\nAffiant Signature: ___________________\n\nSUBSCRIBED AND SWORN to before me this\n___ day of ________, 20___.\n\nNotary Public: ___________________________` },

  { id:'t8', name:'Hearing Notice',  icon:'fa-calendar-check',     badge:'Official',  title:'Notice of Hearing',         status:'Pending Approval',
    preview: `NOTICE OF HEARING\n\nDate: ___________\nCase No.: ___________\n\nTO: ___________________________\n    ___________________________\n\nPlease be informed that a HEARING for the\nabove-entitled case is scheduled as follows:\n\nDate:  ___________________________\nTime:  ___________________________\nVenue: ___________________________\n\nType of Hearing: ___________________________\nPresiding Officer: ___________________________\n\nYou are requested to appear PERSONALLY on\nthe scheduled date and time. Bring any\nrelevant documents or evidence.\n\n\nLupon Secretary: ___________________________\nSignature: ___________________\nDate: ___________` },
];

const STATUS_BADGE = { 'Finalized':'s-settled', 'Pending Approval':'s-pending', 'For Revision':'s-revision', 'Rejected':'s-rejected', 'Voided':'s-voided' };
const STATUSES = ['Pending Approval','Finalized','For Revision','Rejected','Voided'];
const esc = s => s ? String(s).replace(/[&<>'"]/g, t=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[t]||t)) : '';
const fmt = d => { try { return new Date(d).toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'}); } catch { return d||''; } };

const EMPTY_ADD = { document_title:'', case_reference:'', status:'Pending Approval', document_file: null };

export default function Documents() {
  const [docs, setDocs]         = useState([]);
  const [search, setSearch]     = useState('');
  const [loading, setLoading]   = useState(true);

  // Modal visibility
  const [showTpl, setShowTpl]   = useState(false);
  const [showAdd, setShowAdd]   = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showView, setShowView] = useState(false);
  const [hoveredTpl, setHoveredTpl] = useState(null);

  // Form state (React-controlled, no getElementById)
  const [addForm, setAddForm]   = useState(EMPTY_ADD);
  const [editForm, setEditForm] = useState({ id:'', document_title:'', case_reference:'', status:'Pending Approval' });
  const [viewItem, setViewItem] = useState(null);

  const load = async () => {
    try {
      setLoading(true);
      const d = await fetchDocuments();
      setDocs(d?.documents || []);
    } catch(e) { console.error('fetchDocuments error:', e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const filtered = search.trim()
    ? docs.filter(d =>
        (d.document_name||'').toLowerCase().includes(search.toLowerCase()) ||
        (d.case_number||'').toLowerCase().includes(search.toLowerCase()) ||
        (d.case_reference||'').toLowerCase().includes(search.toLowerCase())
      )
    : docs;

  const pickTemplate = t => {
    setAddForm({ document_title: t.title, case_reference:'', status: t.status, document_file: null });
    setShowTpl(false);
    setShowAdd(true);
  };

  const handleAdd = async e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try { await uploadDocument(fd); setShowAdd(false); setAddForm(EMPTY_ADD); load(); }
    catch(e) { alert('Upload error: '+e.message); }
  };

  const handleEditSubmit = async e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try { await updateDocument(fd); setShowEdit(false); load(); }
    catch(e) { alert('Update error: '+e.message); }
  };

  const handleDelete = async id => {
    if (!window.confirm('Delete this document?')) return;
    try { await deleteDocument(id); load(); }
    catch(e) { alert('Delete error: '+e.message); }
  };

  const openEdit = d => {
    setEditForm({
      id: d.id||'',
      document_title: d.document_name||'',
      case_reference: d.case_number||d.case_reference||'',
      status: d.status||'Pending Approval',
    });
    setShowEdit(true);
  };

  const inputSt = { width:'100%', padding:'0.7rem 1rem', border:'1px solid #e0e0e0', borderRadius:8, fontSize:'0.95rem', boxSizing:'border-box' };

  return (
    <div>
      {/* Toolbar */}
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'1rem',flexWrap:'wrap',gap:'0.5rem'}}>
        <input
          className="search-bar"
          placeholder="Search by document name or case #..."
          value={search}
          onChange={e=>setSearch(e.target.value)}
          style={{flex:1, maxWidth:420}}
        />
        <button className="btn-add" onClick={()=>setShowTpl(true)}>
          <i className="fas fa-plus"></i> Add Document
        </button>
      </div>

      {/* Table */}
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr><th>Document Name</th><th>Case #</th><th>Date Uploaded</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {loading
              ? <tr><td colSpan={5} style={{textAlign:'center',padding:'2rem'}}><div className="spinner"></div></td></tr>
              : !filtered.length
                ? <tr><td colSpan={5} style={{textAlign:'center',padding:'2rem',color:'#999'}}>No documents found.</td></tr>
                : filtered.map(d => (
                  <tr key={d.id}>
                    <td><i className="fas fa-file-alt" style={{color:'#1976d2',marginRight:'0.5rem'}}></i>{esc(d.document_name)}</td>
                    <td>{esc(d.case_number||d.case_reference||'N/A')}</td>
                    <td>{fmt(d.date_uploaded)}</td>
                    <td><span className={`badge ${STATUS_BADGE[d.status]||'s-pending'}`}>{esc(d.status||'Pending Approval')}</span></td>
                    <td>
                      <div className="action-icons">
                        <button className="action-btn btn-view" title="View" onClick={()=>{setViewItem(d);setShowView(true);}}><i className="fas fa-eye"></i></button>
                        <button className="action-btn btn-edit" title="Edit" onClick={()=>openEdit(d)}><i className="fas fa-pen"></i></button>
                        <a className="action-btn" style={{color:'#1976d2',fontSize:'1.1rem',cursor:'pointer'}}
                          href={`/kaso-solve/backend/download_document.php?file=${encodeURIComponent(d.file_path||'')}`}
                          target="_blank" rel="noopener" title="Download">
                          <i className="fas fa-download"></i>
                        </a>
                        <button className="action-btn btn-delete" title="Delete" onClick={()=>handleDelete(d.id)}><i className="fas fa-trash"></i></button>
                      </div>
                    </td>
                  </tr>
                ))
            }
          </tbody>
        </table>
      </div>

      {/* ── TEMPLATE MODAL ── */}
      {showTpl && (
        <div className="modal-bg active" onClick={()=>{setShowTpl(false);setHoveredTpl(null);}}>
          <div className="modal-box" style={{maxWidth:900,width:'95vw',padding:0,overflow:'hidden'}} onClick={e=>e.stopPropagation()}>
            {/* Header */}
            <div style={{padding:'1.1rem 1.5rem',borderBottom:'1px solid #eee',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <h2 style={{margin:0,fontSize:'1.1rem'}}>Select Document Template</h2>
              <button className="close-btn" onClick={()=>{setShowTpl(false);setHoveredTpl(null);}}>×</button>
            </div>

            <div style={{display:'flex',height:480}}>
              {/* Left — template cards */}
              <div style={{width:340,flexShrink:0,overflowY:'auto',padding:'1rem',borderRight:'1px solid #eee',display:'grid',gridTemplateColumns:'1fr 1fr',gap:'0.7rem',alignContent:'start'}}>
                {TEMPLATES.map(t => {
                  const isHovered = hoveredTpl?.id === t.id;
                  return (
                    <div key={t.id}
                      onClick={()=>pickTemplate(t)}
                      onMouseEnter={()=>setHoveredTpl(t)}
                      onMouseLeave={()=>setHoveredTpl(null)}
                      style={{
                        position:'relative',
                        background: isHovered ? '#e8f5e9' : '#f8f9fa',
                        border: `2px solid ${isHovered ? '#2e7d32' : '#e9ecef'}`,
                        borderRadius:10, padding:'1rem', textAlign:'center',
                        cursor:'pointer', transition:'all 0.18s',
                        transform: isHovered ? 'translateY(-2px)' : 'none',
                        boxShadow: isHovered ? '0 4px 12px rgba(46,125,50,0.15)' : 'none',
                      }}>
                      <div style={{position:'absolute',top:5,right:5,background:'#2e7d32',color:'#fff',padding:'1px 6px',borderRadius:3,fontSize:'0.6rem',fontWeight:700}}>{t.badge}</div>
                      <div style={{fontSize:'1.8rem',color: isHovered ? '#1b5e20' : '#2e7d32',marginBottom:'0.4rem'}}>
                        <i className={`fas ${t.icon}`}/>
                      </div>
                      <div style={{fontWeight:600,fontSize:'0.82rem',color: isHovered ? '#1b5e20' : '#333'}}>{t.name}</div>
                    </div>
                  );
                })}
              </div>

              {/* Right — live preview */}
              <div style={{flex:1,overflowY:'auto',padding:'1.25rem',background:'#fafafa',display:'flex',flexDirection:'column'}}>
                {hoveredTpl ? (
                  <>
                    <div style={{display:'flex',alignItems:'center',gap:'0.6rem',marginBottom:'0.75rem'}}>
                      <div style={{width:36,height:36,borderRadius:'50%',background:'#e8f5e9',display:'flex',alignItems:'center',justifyContent:'center'}}>
                        <i className={`fas ${hoveredTpl.icon}`} style={{color:'#2e7d32',fontSize:'1rem'}}/>
                      </div>
                      <div>
                        <div style={{fontWeight:700,fontSize:'0.95rem',color:'#1b5e20'}}>{hoveredTpl.title}</div>
                        <div style={{fontSize:'0.72rem',color:'#888'}}>{hoveredTpl.badge} Template</div>
                      </div>
                    </div>
                    {/* Document preview box */}
                    <div style={{
                      flex:1, background:'#fff', border:'1px solid #e0e0e0',
                      borderRadius:8, padding:'1.2rem 1.4rem',
                      fontFamily:'monospace', fontSize:'0.75rem', lineHeight:1.7,
                      whiteSpace:'pre-wrap', color:'#333',
                      boxShadow:'0 2px 8px rgba(0,0,0,0.06)',
                      position:'relative',
                    }}>
                      {/* Page corner fold */}
                      <div style={{position:'absolute',top:0,right:0,width:0,height:0,borderStyle:'solid',borderWidth:'0 24px 24px 0',borderColor:`transparent #e8f5e9 transparent transparent`}}/>
                      {hoveredTpl.preview}
                    </div>
                    <button onClick={()=>pickTemplate(hoveredTpl)}
                      style={{marginTop:'0.75rem',background:'#2e7d32',color:'#fff',border:'none',borderRadius:8,padding:'0.65rem 1.2rem',fontWeight:700,fontSize:'0.9rem',cursor:'pointer',width:'100%'}}>
                      Use This Template →
                    </button>
                  </>
                ) : (
                  <div style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',color:'#bbb',gap:'0.75rem'}}>
                    <i className="fas fa-hand-pointer" style={{fontSize:'2.5rem'}}/>
                    <div style={{fontSize:'0.9rem',textAlign:'center'}}>
                      Hover over a template<br/>to preview its contents
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div style={{padding:'0.75rem 1.5rem',borderTop:'1px solid #eee',textAlign:'right',background:'#fff'}}>
              <button className="btn-cancel" onClick={()=>{setShowTpl(false);setHoveredTpl(null);}}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* ── ADD MODAL ── */}
      {showAdd && (
        <div className="modal-bg active" onClick={()=>setShowAdd(false)}>
          <div className="modal-box" onClick={e=>e.stopPropagation()}>
            <h2>Upload Document <button className="close-btn" onClick={()=>setShowAdd(false)}>&times;</button></h2>
            <form onSubmit={handleAdd} encType="multipart/form-data">
              <div className="form-grid">
                <div className="form-group full">
                  <label style={{display:'block',marginBottom:'0.4rem',fontWeight:600,fontSize:'0.9rem'}}>Document Title</label>
                  <input
                    name="document_title" style={inputSt} required
                    value={addForm.document_title}
                    onChange={e=>setAddForm(f=>({...f,document_title:e.target.value}))}
                  />
                </div>
                <div className="form-group full">
                  <label style={{display:'block',marginBottom:'0.4rem',fontWeight:600,fontSize:'0.9rem'}}>File (PDF / Image)</label>
                  <input type="file" name="document_file" accept=".pdf,.jpg,.jpeg,.png" style={{...inputSt,padding:'0.5rem'}} required />
                </div>
                <div className="form-group full">
                  <label style={{display:'block',marginBottom:'0.4rem',fontWeight:600,fontSize:'0.9rem'}}>Case Reference #</label>
                  <input
                    name="case_reference" placeholder="e.g. 2026-001" style={inputSt} required
                    value={addForm.case_reference}
                    onChange={e=>setAddForm(f=>({...f,case_reference:e.target.value}))}
                  />
                </div>
                <div className="form-group full">
                  <label style={{display:'block',marginBottom:'0.4rem',fontWeight:600,fontSize:'0.9rem'}}>Status</label>
                  <select name="status" style={inputSt} required
                    value={addForm.status}
                    onChange={e=>setAddForm(f=>({...f,status:e.target.value}))}>
                    {STATUSES.map(s=><option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <button type="submit" className="btn-save">Upload</button>
              <button type="button" className="btn-cancel" onClick={()=>setShowAdd(false)}>Cancel</button>
            </form>
          </div>
        </div>
      )}

      {/* ── EDIT MODAL ── */}
      {showEdit && (
        <div className="modal-bg active" onClick={()=>setShowEdit(false)}>
          <div className="modal-box" onClick={e=>e.stopPropagation()}>
            <h2>Edit Document <button className="close-btn" onClick={()=>setShowEdit(false)}>&times;</button></h2>
            <form onSubmit={handleEditSubmit}>
              <input type="hidden" name="id" value={editForm.id} />
              <div className="form-grid">
                <div className="form-group full">
                  <label style={{display:'block',marginBottom:'0.4rem',fontWeight:600,fontSize:'0.9rem'}}>Document Name/label</label>
                  <input name="document_title" style={inputSt} required
                    value={editForm.document_title}
                    onChange={e=>setEditForm(f=>({...f,document_title:e.target.value}))}
                  />
                </div>
                <div className="form-group full">
                  <label style={{display:'block',marginBottom:'0.4rem',fontWeight:600,fontSize:'0.9rem'}}>Case Reference #</label>
                  <input name="case_reference" style={inputSt} required
                    value={editForm.case_reference}
                    onChange={e=>setEditForm(f=>({...f,case_reference:e.target.value}))}
                  />
                </div>
                <div className="form-group full">
                  <label style={{display:'block',marginBottom:'0.4rem',fontWeight:600,fontSize:'0.9rem'}}>Status</label>
                  <select name="status" style={inputSt} required
                    value={editForm.status}
                    onChange={e=>setEditForm(f=>({...f,status:e.target.value}))}>
                    {STATUSES.map(s=><option key={s}>{s}</option>)}
                  </select>
                </div>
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
          <div className="modal-box wide" onClick={e=>e.stopPropagation()}>
            <h2>Document Details <button className="close-btn" onClick={()=>setShowView(false)}>&times;</button></h2>
            <div style={{padding:'1.5rem'}}>
              <div className="detail-grid">
                <div className="full"><span className="detail-label">Document Name</span><span>{esc(viewItem.document_name)}</span></div>
                <div><span className="detail-label">Case #</span><span>{esc(viewItem.case_number||viewItem.case_reference||'N/A')}</span></div>
                <div><span className="detail-label">Date Uploaded</span><span>{fmt(viewItem.date_uploaded)}</span></div>
                <div><span className="detail-label">Status</span><span><span className={`badge ${STATUS_BADGE[viewItem.status]||'s-pending'}`}>{esc(viewItem.status)}</span></span></div>
                <div className="full"><span className="detail-label">File Path</span><span style={{wordBreak:'break-all',fontSize:'0.85rem',color:'#666'}}>{esc(viewItem.file_path||'N/A')}</span></div>
              </div>
              {viewItem.file_path && /\.(jpg|jpeg|png)$/i.test(viewItem.file_path) && (
                <div style={{marginTop:'1rem',textAlign:'center'}}>
                  <img
                    src={`/kaso-solve/backend/download_document.php?file=${encodeURIComponent(viewItem.file_path)}`}
                    alt="Preview"
                    style={{maxWidth:'100%',maxHeight:400,borderRadius:8,border:'1px solid #ddd'}}
                    onError={e=>e.target.style.display='none'}
                  />
                </div>
              )}

            </div>
          </div>
        </div>
      )}
    </div>
  );
}