import React from 'react';

const inputStyle = { width: '100%', padding: '14px', borderRadius: '8px', border: '1px solid #ddd', marginBottom: '12px', fontSize: '1rem', boxSizing: 'border-box', background: '#fff' };
const btnStyle = { width: '100%', padding: '16px', background: '#27ae60', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem', display: 'block' };
const linkBtn = { background: 'none', border: 'none', color: '#3498db', cursor: 'pointer', marginTop: '8px', width: '100%', textAlign: 'center', fontSize: '0.95rem' };
const labelStyle = { textAlign: 'left', fontSize: '0.85rem', color: '#7f8c8d', marginBottom: '4px', marginTop: '4px', display: 'block' };

const Profile = ({ profile, onChange, onSave, onSkip, message }) => (
  <>
    <h3 style={{ marginBottom: '5px' }}>Your Profile</h3>
    <p style={{ color: '#7f8c8d', fontSize: '0.9rem', marginBottom: '20px', textAlign: 'center' }}>
      This helps Thinkora personalize explanations for you.
    </p>
    {message && (
      <p style={{ padding: '10px', borderRadius: '6px', marginBottom: '12px', textAlign: 'center',
        background: message === 'Profile saved!' ? '#d5f5e3' : '#fdecea',
        color: message === 'Profile saved!' ? '#1e8449' : '#c0392b' }}>
        {message}
      </p>
    )}
    <input style={inputStyle} placeholder="University (e.g. GSU, UNILAG)" value={profile.university}
      onChange={e => onChange('university', e.target.value)} />
    <input style={inputStyle} placeholder="Department (e.g. Computer Science)" value={profile.department}
      onChange={e => onChange('department', e.target.value)} />
    <input style={inputStyle} placeholder="City (e.g. Gombe, Lagos)" value={profile.city}
      onChange={e => onChange('city', e.target.value)} />

    <span style={labelStyle}>Explanation style — always in English, with cultural references from your chosen language</span>
    <select style={inputStyle} value={profile.language} onChange={e => onChange('language', e.target.value)}>
      <option value="english">English (neutral)</option>
      <option value="pidgin">English + Pidgin flavour</option>
      <option value="hausa">English + Hausa references</option>
      <option value="yoruba">English + Yoruba references</option>
      <option value="igbo">English + Igbo references</option>
    </select>

    <select style={inputStyle} value={profile.level} onChange={e => onChange('level', e.target.value)}>
      <option value="">Select Level</option>
      <option value="100">100 Level</option>
      <option value="200">200 Level</option>
      <option value="300">300 Level</option>
      <option value="400">400 Level</option>
      <option value="500">500 Level</option>
      <option value="600">600 Level</option>
    </select>

    <select style={inputStyle} value={profile.study_goal} onChange={e => onChange('study_goal', e.target.value)}>
      <option value="">Select Study Goal</option>
      <option value="pass">Pass Exams</option>
      <option value="deep">Deep Understanding</option>
      <option value="both">Both</option>
    </select>

    <select style={inputStyle} value={profile.exam_focus} onChange={e => onChange('exam_focus', e.target.value)}>
      <option value="">Select Exam Focus</option>
      <option value="waec">WAEC</option>
      <option value="jamb">JAMB</option>
      <option value="university">University Exams</option>
      <option value="professional">Professional Certs</option>
    </select>

    <button onClick={onSave} style={btnStyle}>Save Profile</button>
    <button onClick={onSkip} style={linkBtn}>Skip for now</button>
  </>
);

export default Profile;
