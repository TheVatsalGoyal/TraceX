const mockMatches = {
  query_mo: {
    category: 'Cyber Scam: Digital Arrest',
    pretext: 'Courier parcel intercepted with contraband (MDMA)',
    target_profile: 'Retired professional, 62 years, lives alone',
    contact_channel: ['VoIP Call', 'Skype Video Call'],
    psychological_lever: 'Fear of immediate arrest and public humiliation',
    coercion_sequence: [
      'Initial call from fake courier company',
      'Transferred to fake CBI officer',
      'Shown fake arrest warrant via screen share',
      'Instructed to transfer funds for bail verification',
      'Kept on continuous video surveillance for 8 hours'
    ],
    impersonated_entities: ['CBI', 'Supreme Court of India', 'RBI'],
    financial_instrument: 'RTGS to mule current account',
    key_artifacts: ['Fake Supreme Court Warrant #SC/ARR/2024/4471', 'CBI Badge #CBI-DIG-7823'],
    signature_phrases: ['Your Aadhaar has been linked to a money laundering case under PMLA', 'Digital arrest warrant has been issued']
  },
  matches: [
    {
      case_id: 'case_001',
      case_number: 'FIR/2024/0412',
      title: 'CBI Impersonation Digital Arrest - Mumbai',
      similarity_score: 0.948,
      breakdown: {
        semantic: 0.96,
        tactic_overlap: 0.92,
        artifact_match: 0.95,
        entity_match: 0.94
      },
      matched_signatures: [
        { type: 'pretext', value: 'Courier Drug Parcel Pretext', confidence: 0.97 },
        { type: 'artifact', value: 'Fake Supreme Court Warrant (same format)', confidence: 0.95 },
        { type: 'channel', value: 'Skype Video with Police Backdrop', confidence: 0.93 },
        { type: 'phrase', value: 'PMLA money laundering reference', confidence: 0.91 }
      ]
    },
    {
      case_id: 'case_003',
      case_number: 'FIR/2024/0701',
      title: 'Customs MDMA Parcel Scam - Bangalore',
      similarity_score: 0.912,
      breakdown: {
        semantic: 0.94,
        tactic_overlap: 0.90,
        artifact_match: 0.88,
        entity_match: 0.91
      },
      matched_signatures: [
        { type: 'pretext', value: 'MDMA/Contraband Parcel Narrative', confidence: 0.96 },
        { type: 'tactic', value: 'Multi-stage Impersonation Escalation', confidence: 0.90 },
        { type: 'target', value: 'Elderly Professional Living Alone', confidence: 0.88 },
        { type: 'channel', value: 'Video Call with Fake Station', confidence: 0.87 }
      ]
    },
    {
      case_id: 'case_002',
      case_number: 'FIR/2024/1189',
      title: 'TRAI Disconnection Digital Arrest - Delhi',
      similarity_score: 0.847,
      breakdown: {
        semantic: 0.88,
        tactic_overlap: 0.85,
        artifact_match: 0.78,
        entity_match: 0.87
      },
      matched_signatures: [
        { type: 'tactic', value: 'Continuous Video Surveillance Control', confidence: 0.92 },
        { type: 'entity', value: 'CBI/NCB Impersonation', confidence: 0.89 },
        { type: 'financial', value: 'RTGS to Mule Current Account', confidence: 0.85 },
        { type: 'phrase', value: 'Digital arrest terminology', confidence: 0.81 }
      ]
    },
    {
      case_id: 'case_004',
      case_number: 'FIR/2023/5521',
      title: 'Fake Bill Disconnection APK Scam - Pune',
      similarity_score: 0.523,
      breakdown: {
        semantic: 0.58,
        tactic_overlap: 0.48,
        artifact_match: 0.45,
        entity_match: 0.55
      },
      matched_signatures: [
        { type: 'category', value: 'Cyber Financial Scam', confidence: 0.72 },
        { type: 'tactic', value: 'Urgency/Fear Induction', confidence: 0.65 }
      ]
    }
  ]
};

export default mockMatches;
