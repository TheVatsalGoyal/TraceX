const mockExtraction = {
  raw_narrative: 'On 15th March 2024 at approximately 10:15 AM, the complainant Mrs. Kamala Devi (aged 67, retired school principal residing alone in Bandra West, Mumbai) received an automated phone call claiming to be from FedEx courier dispatch. The caller stated that a parcel sent in her name containing 140 grams of MDMA narcotics and five counterfeit passports had been intercepted by customs at Mumbai Airport. The complainant was immediately transferred to an accomplice masquerading as an Inspector of Mumbai Police Cyber Crime Cell, who claimed her Aadhaar card was compromised across 24 fraudulent bank accounts involved in multi-crore money laundering. Under severe duress, the call was escalated via Skype video to an individual impersonating a Deputy Inspector General (DIG) of the CBI, seated in front of a simulated police station backdrop with national emblems. The impostor screen-shared a forged Supreme Court "Digital Arrest Warrant" citing PMLA sections and issued an order of continuous 8-hour digital custody. Threatening an armed tactical breach of her residence and severe social humiliation, the fraudsters coerced the complainant into transferring ₹14,50,000 via RTGS from her savings account to a designated "RBI security verification clearing account" at XYZ Bank Connaught Place, with assurances that funds would be refunded following clearance within two hours.',
  extracted_mo: {
    category: 'Cyber Scam: Digital Arrest',
    pretext: 'Courier parcel intercepted containing MDMA narcotics, linked to victim Aadhaar',
    target_profile: 'Elderly retired professional (67F), living alone, limited tech literacy',
    contact_channel: ['VoIP Call (spoofed +91-11 prefix)', 'Skype Video Call'],
    psychological_lever: 'Extreme fear of arrest, shame of drug association, isolation from family',
    coercion_sequence: [
      'Stage 1: Fake FedEx/BlueDart call about intercepted parcel',
      'Stage 2: "Transferred" to fake Mumbai Cyber Crime officer',
      'Stage 3: Escalated to fake CBI DIG via Skype with uniform and badge',
      'Stage 4: Screen-shared fake FIR with victim name and Aadhaar',
      'Stage 5: Shown forged Supreme Court "Digital Arrest" warrant',
      'Stage 6: Ordered to transfer ₹14.5L for "bail verification deposit"',
      'Stage 7: Maintained continuous 8-hour video surveillance'
    ],
    impersonated_entities: [
      'FedEx/BlueDart Courier',
      'Mumbai Cyber Crime Cell',
      'CBI (DIG Rank)',
      'Supreme Court of India',
      'Reserve Bank of India'
    ],
    financial_instrument: 'RTGS transfer to Current Account at XYZ Bank, Connaught Place branch (suspected mule)',
    key_artifacts: [
      'Fake Supreme Court Warrant bearing number SC/ARR/2024/4471',
      'Fake CBI ID Card with badge number CBI-DIG-7823',
      'Forged FIR printout with victim Aadhaar number',
      'Skype call with pre-set police station backdrop and Indian flag'
    ],
    signature_phrases: [
      'Your Aadhaar number has been linked to a PMLA money laundering investigation',
      'A digital arrest warrant has been issued in your name by the Supreme Court',
      'You must deposit the verification amount to prove your innocence',
      'Do not disconnect this call or inform anyone, it is a matter of national security'
    ]
  },
  confidence: 0.94,
  processing_time_ms: 1847
};

export default mockExtraction;
