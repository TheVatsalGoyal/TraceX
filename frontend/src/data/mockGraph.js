const mockGraph = {
  nodes: [
    // Case nodes
    { id: 'case_001', label: 'FIR/2024/0412\nMumbai Digital Arrest', group: 'case', title: 'CBI Impersonation - Mumbai | ₹14.5L' },
    { id: 'case_002', label: 'FIR/2024/1189\nDelhi Digital Arrest', group: 'case', title: 'TRAI Disconnection - Delhi | ₹22L' },
    { id: 'case_003', label: 'FIR/2024/0701\nBangalore MDMA Scam', group: 'case', title: 'Customs Parcel - Bangalore | ₹8.7L' },
    { id: 'case_004', label: 'FIR/2023/5521\nPune APK Scam', group: 'case', title: 'Electricity Bill Scam - Pune | ₹3.2L' },
    { id: 'case_005', label: 'FIR/2024/0933\nHyderabad Task Fraud', group: 'case', title: 'Telegram Task Scam - Hyderabad | ₹18L' },

    // Shared MO Tactic nodes
    { id: 'tactic_courier', label: 'Courier Drug\nParcel Pretext', group: 'tactic', title: 'Shared Tactic: Fake courier call claiming parcel contains narcotics' },
    { id: 'tactic_skype', label: 'Skype Video\nFake Station', group: 'tactic', title: 'Shared Tactic: Video call with fake police station backdrop' },
    { id: 'tactic_warrant', label: 'Forged SC\nWarrant', group: 'tactic', title: 'Shared Artifact: Fake Supreme Court arrest warrant' },
    { id: 'tactic_surveillance', label: 'Continuous\nVideo Control', group: 'tactic', title: 'Shared Tactic: Victim kept on video for hours' },
    { id: 'tactic_urgency', label: 'Panic &\nUrgency', group: 'tactic', title: 'Shared Tactic: Fear of immediate arrest/disconnection' },
    { id: 'tactic_mule', label: 'Mule Account\nRTGS Transfer', group: 'tactic', title: 'Shared Financial: RTGS to mule current accounts' },

    // Entity nodes
    { id: 'entity_cbi', label: 'CBI\nImpersonation', group: 'entity', title: 'Impersonated: Central Bureau of Investigation' },
    { id: 'entity_sc', label: 'Supreme Court\nImpersonation', group: 'entity', title: 'Impersonated: Supreme Court of India' },
    { id: 'entity_rbi', label: 'RBI\nImpersonation', group: 'entity', title: 'Impersonated: Reserve Bank of India' },

    // Suspect / Financial nodes
    { id: 'suspect_mule1', label: 'Mule Account\nXYZ Bank CP', group: 'suspect', title: 'Suspect Mule Account: XYZ Bank, Connaught Place Branch' },
    { id: 'suspect_voip', label: 'VoIP Cluster\n+91-11-XXXX', group: 'suspect', title: 'Shared VoIP Infrastructure: Delhi prefix numbers' },
  ],
  edges: [
    // Case 1 connections
    { from: 'case_001', to: 'tactic_courier', label: '0.97' },
    { from: 'case_001', to: 'tactic_skype', label: '0.95' },
    { from: 'case_001', to: 'tactic_warrant', label: '0.95' },
    { from: 'case_001', to: 'tactic_surveillance', label: '0.90' },
    { from: 'case_001', to: 'entity_cbi', label: '0.94' },
    { from: 'case_001', to: 'entity_sc', label: '0.93' },
    { from: 'case_001', to: 'suspect_mule1', label: '0.88' },

    // Case 2 connections
    { from: 'case_002', to: 'tactic_surveillance', label: '0.92' },
    { from: 'case_002', to: 'tactic_urgency', label: '0.90' },
    { from: 'case_002', to: 'tactic_mule', label: '0.85' },
    { from: 'case_002', to: 'entity_cbi', label: '0.89' },
    { from: 'case_002', to: 'suspect_voip', label: '0.82' },

    // Case 3 connections
    { from: 'case_003', to: 'tactic_courier', label: '0.96' },
    { from: 'case_003', to: 'tactic_skype', label: '0.87' },
    { from: 'case_003', to: 'tactic_warrant', label: '0.85' },
    { from: 'case_003', to: 'entity_cbi', label: '0.88' },
    { from: 'case_003', to: 'entity_sc', label: '0.84' },
    { from: 'case_003', to: 'suspect_mule1', label: '0.79' },

    // Case 4 connections
    { from: 'case_004', to: 'tactic_urgency', label: '0.72' },
    { from: 'case_004', to: 'tactic_mule', label: '0.65' },

    // Case 5 connections
    { from: 'case_005', to: 'tactic_mule', label: '0.70' },
    { from: 'case_005', to: 'tactic_urgency', label: '0.68' },
  ],
  groups: {
    case: { color: { background: '#ef4444', border: '#dc2626' }, shape: 'box', font: { color: '#fff', size: 12 } },
    tactic: { color: { background: '#06b6d4', border: '#0891b2' }, shape: 'ellipse', font: { color: '#fff', size: 11 } },
    entity: { color: { background: '#f59e0b', border: '#d97706' }, shape: 'diamond', font: { color: '#fff', size: 11 } },
    suspect: { color: { background: '#ef4444', border: '#b91c1c' }, shape: 'triangle', font: { color: '#fff', size: 11 } }
  }
};

export default mockGraph;
