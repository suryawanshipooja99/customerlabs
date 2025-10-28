import React, { useState } from 'react';
import './App.css';



const MASTER_OPTIONS = [
  { label: 'First Name', value: 'first_name' },
  { label: 'Last Name', value: 'last_name' },
  { label: 'Gender', value: 'gender' },
  { label: 'Age', value: 'age' },
  { label: 'Account Name', value: 'account_name' },
  { label: 'City', value: 'city' },
  { label: 'State', value: 'state' },
];

function SaveSegmentPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [segmentName, setSegmentName] = useState('');
  const [mainSelect, setMainSelect] = useState('');
  const [selectedSchemas, setSelectedSchemas] = useState([]); // array of values

  const openModal = () => setIsOpen(true);
  const closeModal = () => {
    setIsOpen(false);
    // optionally reset form
  };

  const getAvailableForMain = () => {
    return MASTER_OPTIONS.filter(o => !selectedSchemas.includes(o.value));
  };

  const handleAddNewSchema = (e) => {
    e.preventDefault();
    if (!mainSelect) return;
    setSelectedSchemas(prev => [...prev, mainSelect]);
    setMainSelect('');
  };

  const handleChangeDropdown = (index, newValue) => {
    setSelectedSchemas(prev => {
      const copy = [...prev];
      copy[index] = newValue;
      return copy;
    });
  };

  const handleRemoveSchema = (index) => {
    setSelectedSchemas(prev => prev.filter((_, i) => i !== index));
  };

  const handleSaveSegment = () => {
    const payload = {
      name: segmentName,
      schemas: selectedSchemas.map(v => MASTER_OPTIONS.find(o => o.value === v)),
    };

    fetch('https://webhook.site/15946aa1-463a-4b8f-89d6-cbf3e5d69261', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
      .then(r => {
        if (r.ok) {
          alert('Segment saved and sent to server!');
        } else {
          alert('Failed to send segment.');
        }
        closeModal();
      })
      .catch(() => {
        alert('Network error sending segment.');
        closeModal();
      });
  };

  return (
    <div className="save-segment-page">
      <div style={{ padding: 24 }}>
        <button className="btn" onClick={openModal}>Save segment</button>
      </div>

      {isOpen && (
        <div className="modal-overlay">
          <aside className="drawer">
            <div className="drawer-header">
              <button className="back-btn" onClick={closeModal}>‹</button>
              <div className="drawer-title">Saving Segment</div>
            </div>

            <div className="drawer-body">
              <label className="label">Enter the Name of the Segment</label>
              <input
                className="input"
                value={segmentName}
                onChange={e => setSegmentName(e.target.value)}
                placeholder="Name of the segment"
              />

              <p className="hint">To save your segment, you need to add the schemas to build the query</p>

              <div className="legend">
                <span><span className="dot dot-user"/> - User Traits</span>
                <span><span className="dot dot-group"/> - Group Traits</span>
              </div>

              <div className="label" style={{marginTop:12}}>Add schema to segment</div>
              <div className="row" style={{marginBottom:8}}>
                <select
                  value={mainSelect}
                  onChange={e => setMainSelect(e.target.value)}
                  className="select small-select"
                >
                  <option value="">Add schema to segment</option>
                  {getAvailableForMain().map(o => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>

                <a href="#" className="add-link" onClick={handleAddNewSchema}>+Add new schema</a>
              </div>

              <div className="blue-box">
                {selectedSchemas.length === 0 && (
                  <div className="muted">No schemas added yet</div>
                )}

                {selectedSchemas.map((val, idx) => {
                  // options for this dropdown: allow its own current value + any value not selected elsewhere
                  const others = selectedSchemas.filter((_, i) => i !== idx);
                  const options = MASTER_OPTIONS.filter(o => !others.includes(o.value) || o.value === val);

                  // map account_name as group trait (red), others user trait (green)
                  const isGroup = val === 'account_name';

                  return (
                    <div key={idx} className="schema-row boxed-row">
                      <span className={`dot ${isGroup ? 'dot-group' : 'dot-user'}`} />
                      <select
                        value={val}
                        onChange={e => handleChangeDropdown(idx, e.target.value)}
                        className="select"
                      >
                        <option value="">-- select --</option>
                        {options.map(o => (
                          <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                      </select>
                      <button className="remove-btn" onClick={() => handleRemoveSchema(idx)}>−</button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="drawer-footer">
              <button className="save-btn" onClick={handleSaveSegment}>Save the Segment</button>
              <button className="cancel-btn" onClick={closeModal}>Cancel</button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

export default SaveSegmentPage;
