const mockCases = [
  {
    id: 'case_009',
    caseNumber: 'CASE #2024-ND-8891-HSI',
    title: 'Metro Armored Depot Heist - Houston / Dallas Corridor',
    category: 'Organized Syndicate: Armored Depot Breach',
    status: 'Under Investigation',
    date: '2024-10-15',
    jurisdiction: 'Houston / Dallas, Texas (FBI / HSI Joint)',
    summary: 'A heavily disciplined, 5-man tactical syndicate breached the Metro Armored Depot vault utilizing high-output 14.8 MHz RF jamming countermeasures to disable local alarms and cell uplinks. The perpetrators cut through a 12-inch hardened molybdenum alloy door using a pyro-chemical thermite lance (72/28 barium nitrate and atomized magnesium). Operators wore Scott Safety CBRN respirators with zero verbal chatter. $14.2M in bearer bonds and cash was exfiltrated into a customized turbo-diesel flatbed later torched in a tidal salt marsh, with funds converted to Monero peel chains within 28 minutes.',
    victim_profile: 'Commercial Cash Depot & Armored Logistics Facility',
    financial_loss: '$14,200,000',
    mo: {
      pretext: 'Tactical breach with high-level electronic countermeasure spoofing',
      target_profile: 'High-volume regional cash transit depot with legacy electronic perimeter sensors',
      contact_channel: ['Tactical Infiltration', 'Bone-Conduction Haptic Signals', 'IR Directional Pointers'],
      psychological_lever: 'Complete sensory blackout and surgical zero-latency execution',
      coercion_sequence: [
        'Deployment of 14.8 MHz RF broad-spectrum jamming blanket over 650m perimeter',
        'Physical perimeter fence breach using silent hydraulic wire-cutters',
        'Application of high-thermal thermite lance to primary vault alloy hinges (~3,400°C)',
        'Entry with Scott Safety respirators and ceramic Level IV ballistic strike plates',
        'Exfiltration of bearer bonds and currency directly into modified heavy-duty flatbed',
        'Total forensic sanitization via magnesium-phosphorus arson at salt marsh site 14 miles southwest'
      ],
      impersonated_entities: ['None (Tactical Black-Op Identity)'],
      financial_instrument: 'Rapid conversion to unhosted Monero (XMR) peel-chains and Tron-based Tether (USDT)',
      key_artifacts: [
        'Thermite slag residue with 72/28 barium nitrate chemical profile',
        'Torched 2022 Ford F-450 chassis with destroyed VIN in marshland',
        '14.8 MHz frequency anomaly recorded on regional aviation band',
        'Monero sub-address cluster [0x41f..89a]'
      ],
      signature_phrases: [
        '[Audio silence protocol maintained - Zero verbal chatter recorded on internal depot CCTV]'
      ]
    },
    tags: ['Armored Robbery', 'Thermite Lance', 'RF Jamming', 'Monero Laundering', 'Vehicle Arson', 'Klaus Mercer Syndicate']
  },
  {
    id: 'case_010',
    caseNumber: 'COLD CASE #2021-TX-4102',
    title: 'Dallas Reserve Vault Robbery (Cold Case)',
    category: 'Organized Syndicate: Armored Depot Breach',
    status: 'Cold Case',
    date: '2021-12-12',
    jurisdiction: 'Dallas, Texas (FBI Dallas Field Office)',
    summary: 'Unsolved vault heist targeting the regional reserve vault. Perpetrators breached subterranean vaults using identical magnesium-ribbon thermite lances with 14.8 MHz localized communications jamming. A torched Dodge getaway truck was found 9 miles away with forensic traces of military phosphorus ignition. No arrests were made at the time; filed under unsolved syndicate archives.',
    victim_profile: 'Regional Reserve Vault Storage Facility',
    financial_loss: '$9,800,000',
    mo: {
      pretext: 'Subterranean covert infiltration',
      target_profile: 'Subterranean vault infrastructure',
      contact_channel: ['Military Hand Signals', 'Zero Radio Transmission'],
      psychological_lever: 'Speed and sensor neutralization',
      coercion_sequence: [
        'Electronic surveillance kill-switch activated on street grid',
        'Localized 14.8 MHz RF signal suppression deployed',
        'Magnesium-ribbon thermite lance burn through secondary safe doors',
        'Getaway in cloned commercial vehicle subsequently torched with phosphorus'
      ],
      impersonated_entities: ['Contract Security Uniforms'],
      financial_instrument: 'Offshore shell routing and peer-to-peer crypto mixers',
      key_artifacts: [
        'Magnesium-ribbon burn marks',
        'Phosphorus residue on torched Dodge truck chassis',
        'Radio frequency log hit on 14.8 MHz'
      ],
      signature_phrases: ['[Zero audio communication logged]']
    },
    tags: ['Cold Case', 'Vault Breach', 'Thermite Cutter', 'RF Jamming', 'Phosphorus Arson', 'Unsolved']
  },
  {
    id: 'case_001',
    caseNumber: 'FIR/2024/0412',
    title: 'CBI Impersonation Digital Arrest - Mumbai',
    category: 'Cyber Scam: Digital Arrest',
    status: 'Linked',
    date: '2024-03-15',
    jurisdiction: 'Mumbai, Maharashtra',
    summary: 'A 67-year-old retired school principal was contacted by individuals posing as international courier officials claiming a parcel containing MDMA narcotics in her name was intercepted. The call was escalated to a fake CBI officer on Skype who displayed forged Supreme Court arrest warrants and placed her under continuous 8-hour digital arrest. Under extreme duress and fear of criminal prosecution under PMLA, the victim transferred ₹14.5 lakh to a designated clearance mule account.',
    victim_profile: 'Female, 67, Retired School Principal, living alone in Bandra West',
    financial_loss: '₹14,50,000',
    mo: {
      pretext: 'Courier parcel intercepted with narcotics (MDMA) linked to victim Aadhaar',
      target_profile: 'Elderly retired professional living alone with substantial savings and low cyber literacy',
      contact_channel: ['VoIP Call (spoofed +91-11)', 'Skype Video Call'],
      psychological_lever: 'Panic over narcotics trafficking charges, shame, fear of immediate physical arrest, isolation',
      coercion_sequence: [
        'Initial robocall/operator from fake FedEx courier claiming parcel from Mumbai to Taiwan was intercepted',
        'Call transferred to fake Cyber Crime Inspector alleging Aadhaar misuse in 24 bank accounts',
        'Escalated to fake CBI DIG via Skype featuring simulated police room and Indian flag',
        'Screen sharing of forged Supreme Court non-bailable arrest warrant with victim photo and Aadhaar',
        'Strict isolation order with ban on disconnecting camera or informing family for national security',
        'Mandatory fund transfer for "RBI security verification" with promise of refund in 2 hours'
      ],
      impersonated_entities: [
        'FedEx Express',
        'Mumbai Police Cyber Cell',
        'Central Bureau of Investigation (CBI)',
        'Supreme Court of India',
        'Reserve Bank of India'
      ],
      financial_instrument: 'RTGS transfer to mule current account at XYZ Bank, Connaught Place branch',
      key_artifacts: [
        'Fake Supreme Court Arrest Warrant #SC/ARR/2024/4471',
        'Counterfeit CBI ID Badge #CBI-DIG-7823',
        'Forged RBI Verification Clearance Certificate',
        'Skype feed with staged police headquarters background'
      ],
      signature_phrases: [
        'Your Aadhaar has been linked to a money laundering case under PMLA',
        'Digital arrest warrant has been issued by Chief Justice bench',
        'Do not disconnect the video link or field teams will breach your residence',
        'This is an in-camera investigation governed by the Official Secrets Act'
      ]
    },
    tags: ['Digital Arrest', 'CBI Impersonation', 'Narcotics Pretext', 'Mule Account', 'Skype Video', 'Elderly Victim']
  },
  {
    id: 'case_002',
    caseNumber: 'FIR/2024/1189',
    title: 'TRAI Disconnection Digital Arrest - Delhi',
    category: 'Cyber Scam: Digital Arrest',
    status: 'Under Investigation',
    date: '2024-04-02',
    jurisdiction: 'New Delhi, Delhi',
    summary: 'A 59-year-old central government employee received an automated IVR call claiming all mobile numbers registered against his Aadhaar would be terminated within 2 hours due to illegal advertising and harassment complaints. He was transferred to fraudsters impersonating Delhi Police and Narcotics Control Bureau (NCB) officers over WhatsApp video. The syndicate coerced him into liquidating fixed deposits worth ₹22 lakh to avoid preventative detention.',
    victim_profile: 'Male, 59, Senior Section Officer (Central Govt), residing in Rohini',
    financial_loss: '₹22,00,000',
    mo: {
      pretext: 'TRAI SIM deactivation notice citing harassment complaints and darknet money laundering',
      target_profile: 'Approaching retirement government servant susceptible to disciplinary and criminal prosecution threats',
      contact_channel: ['IVR Automated Call', 'WhatsApp Video Call', 'Encrypted Telegram Voice'],
      psychological_lever: 'Threat to career pension, public humiliation, impending 90-day judicial remand',
      coercion_sequence: [
        'Automated TRAI notification warning of immediate 2-hour SIM disconnection',
        'Keypad transfer to fake regulatory officer who claimed a second SIM in victim name sent obscene messages',
        'Second transfer to fake NCB Special Task Force officer via WhatsApp video',
        'Display of fake letterhead of Enforcement Directorate and Ministry of Home Affairs',
        'Demand for continuous video supervision while driving to bank to break fixed deposits',
        'Transfer of liquid funds to three designated "national security verification" accounts'
      ],
      impersonated_entities: [
        'Telecom Regulatory Authority of India (TRAI)',
        'Delhi Police Special Cell',
        'Narcotics Control Bureau (NCB)',
        'Enforcement Directorate (ED)'
      ],
      financial_instrument: 'IMPS/NEFT transfers split across three mule savings accounts in rural branches',
      key_artifacts: [
        'Fake TRAI Notice with National Emblem',
        'Counterfeit NCB Arrest Notice #NCB/DEL/2024/091',
        'MHA Cyber Security Clearance Certificate'
      ],
      signature_phrases: [
        'All SIM cards linked to this identity are scheduled for termination in 120 minutes',
        'Your credentials are tied to a money mule syndicate in Cambodia',
        'Cooperate with our video interrogation under Section 43D UAPA'
      ]
    },
    tags: ['Digital Arrest', 'TRAI Pretext', 'NCB Impersonation', 'WhatsApp Video', 'Government Employee', 'Fixed Deposit']
  },
  {
    id: 'case_003',
    caseNumber: 'FIR/2024/0701',
    title: 'Customs MDMA Parcel Scam - Bangalore',
    category: 'Cyber Scam: Digital Arrest',
    status: 'Linked',
    date: '2024-02-28',
    jurisdiction: 'Bangalore, Karnataka',
    summary: 'A 71-year-old retired IISc professor was informed via WhatsApp call from an alleged DHL representative that a package dispatched to Malaysia in his name contained synthetic narcotics and 16 unauthorized credit cards. The caller routed him to impersonators in full uniform claiming to be Bangalore Police and CBI officials. Held on Zoom video for 14 hours over two days, the victim was made to transfer ₹8.7 lakh under the pretext of forensic fund tracking.',
    victim_profile: 'Male, 71, Retired Professor/Scientist, residing in Malleshwaram',
    financial_loss: '₹8,70,000',
    mo: {
      pretext: 'DHL international parcel intercepted with synthetic narcotics and cloned debit cards',
      target_profile: 'Retired academic with high social standing, sensitive to reputational damage',
      contact_channel: ['WhatsApp Voice Call', 'Zoom Video Meeting'],
      psychological_lever: 'Acute fear of public dishonor, threat of freezing international pension and passport',
      coercion_sequence: [
        'Automated IVR claiming DHL Bangalore air cargo intercepted illegal parcel',
        'Transferred to "Customs Clearance Desk" operator providing fabricated docket #DHL-BLR-9921',
        'Escalated to fake IPS officer on Zoom wearing police uniform with authentic insignia',
        'Shown counterfeit "Supreme Court Asset Freezing Order" over screen share',
        'Instructed to liquidate mutual funds and transfer to "CBI RBI-Monitored Escrow"',
        'Extensive 14-hour confinement under video observation with threats to family members'
      ],
      impersonated_entities: [
        'DHL Express Logistics',
        'Bangalore Customs Airport Division',
        'Bangalore City Police Cyber Division',
        'Central Bureau of Investigation (CBI)'
      ],
      financial_instrument: 'RTGS transfer to cooperative bank current account registered to a fake shell firm',
      key_artifacts: [
        'Counterfeit DHL Air Waybill #BLR-MY-8841',
        'Forged Supreme Court Asset Freezing Order',
        'Fake Police ID Card showing IPS badge'
      ],
      signature_phrases: [
        'Your name is flagged on Interpol Red Notice database for narcotics trafficking',
        'You are under surveillance of the magistrate court through this secure video terminal',
        'Funds must be audited by RBI certified forensic accounting software'
      ]
    },
    tags: ['Digital Arrest', 'Customs Pretext', 'Zoom Video', 'Elderly Academic', 'Mutual Fund Liquidation', 'Bangalore']
  },
  {
    id: 'case_006',
    caseNumber: 'FIR/2024/0288',
    title: 'Ghost Vendor Shell Billing Corporate Fraud - Mumbai',
    category: 'Corporate Fraud: Procurement Embezzlement',
    status: 'Linked',
    date: '2024-03-08',
    jurisdiction: 'Mumbai, Maharashtra',
    summary: 'A mid-size automotive component manufacturer in Pune/Mumbai was defrauded of ₹1.45 crore over 14 months through seven non-existent vendor accounts created in the SAP ERP system. A senior procurement manager colluded with external operators using forged GSTIN certificates, counterfeit delivery challans with fake gate passes, and fictitious freight invoices for raw aluminum ingots that were never delivered.',
    victim_profile: 'Corporate Entity (Tier-2 Auto Ancillary OEM, Annual Turnover ₹180 Cr)',
    financial_loss: '₹1,45,00,000',
    mo: {
      pretext: 'Emergency procurement of specialized raw materials below market price during supply shortages',
      target_profile: 'Manufacturing enterprises with fragmented ERP vendor onboarding and manual three-way matching overrides',
      contact_channel: ['Corporate Email Spoofing', 'Forged Physical Invoices', 'Internal Collusion'],
      psychological_lever: 'Urgency of factory line shutdown prevention, fabricated cost-saving incentives',
      coercion_sequence: [
        'Procurement manager flagged imminent raw material stockout threatening production halt',
        'Expedited vendor onboarding bypass approved under "Emergency Production Policy"',
        'Seven shell firms registered using forged MSME and GST registration certificates',
        'Fictitious purchase orders generated just below the senior director approval threshold',
        'Fabricated warehouse gate passes and weighbridge slips stamped with counterfeit security seals',
        'Payments processed via RTGS and immediately peeled into 42 retail accounts and bullion purchases'
      ],
      impersonated_entities: [
        'Apex Metal Logistics Pvt Ltd (Shell)',
        'Vanguard Industrial Supplies (Shell)',
        'Maharashtra Weighbridge Corporation (Forged seal)'
      ],
      financial_instrument: 'Corporate RTGS transfers peeled across 42 mule accounts and converted to physical gold bullion',
      key_artifacts: [
        'Forged GSTIN certificates with fabricated addresses',
        'Counterfeit weighbridge slips with duplicated vehicle numbers',
        'Altered SAP purchase order change-logs'
      ],
      signature_phrases: [
        'Emergency spot-market procurement required to avert factory shutdown penalty',
        'Vendor requires immediate 100% advance RTGS for priority freight dispatch',
        'Inspection waivers applied under production exigency protocol'
      ]
    },
    tags: ['Corporate Fraud', 'Ghost Vendor', 'Procurement Embezzlement', 'SAP Tampering', 'Bullion Laundering', 'Mumbai']
  }
];

export default mockCases;
