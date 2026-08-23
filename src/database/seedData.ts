import type { Company, HRContact, Interaction, FollowUp } from '../types';

export const SEED_COMPANIES: Company[] = [
  {
    id: 'c1',
    companyName: 'Example Company',
    industry: 'Information Technology',
    website: 'https://example.com',
    location: 'Bangalore, India',
    recruitmentStatus: 'Discussion',
    notes: 'A multinational software consulting firm interested in hiring full-stack interns.',
    createdAt: '2026-08-10T10:00:00Z',
    updatedAt: '2026-08-17T10:00:00Z'
  },
  {
    id: 'c2',
    companyName: 'ABC Technologies',
    industry: 'Software Development',
    website: 'https://abctech.io',
    location: 'Chennai, India',
    recruitmentStatus: 'Assessment Planned',
    notes: 'Planning an online programming assessment for 2027 batch in late September.',
    createdAt: '2026-08-12T10:00:00Z',
    updatedAt: '2026-08-20T10:00:00Z'
  },
  {
    id: 'c3',
    companyName: 'XYZ Solutions',
    industry: 'Management Consulting',
    website: 'https://xyzsolutions.com',
    location: 'Mumbai, India',
    recruitmentStatus: 'Contacted',
    notes: 'Initial outreach made. Looking for business analyst profiles.',
    createdAt: '2026-08-14T10:00:00Z',
    updatedAt: '2026-08-15T10:00:00Z'
  },
  {
    id: 'c4',
    companyName: 'Tech Corp',
    industry: 'Cloud Engineering',
    website: 'https://techcorp.net',
    location: 'Hyderabad, India',
    recruitmentStatus: 'Recruitment Confirmed',
    notes: 'Drive confirmed for 15th October. Targeting 20 hires in AWS/DevOps roles.',
    createdAt: '2026-08-08T10:00:00Z',
    updatedAt: '2026-08-12T10:00:00Z'
  },
  {
    id: 'c5',
    companyName: 'Global Solutions',
    industry: 'E-Commerce',
    website: 'https://globalsolutions.com',
    location: 'Pune, India',
    recruitmentStatus: 'Interested',
    notes: 'E-commerce logistics department looking for QA engineers and front-end devs.',
    createdAt: '2026-08-15T10:00:00Z',
    updatedAt: '2026-08-15T10:00:00Z'
  }
];

export const SEED_HR_CONTACTS: HRContact[] = [
  {
    id: 'hr1',
    name: 'Omathi HR',
    companyId: 'c1',
    designation: 'Talent Acquisition Partner',
    phone: '+919876543210',
    email: 'omathi@example.com',
    linkedin: 'https://linkedin.com/in/omathi-hr-example',
    location: 'Bangalore',
    preferredContactMethod: 'Phone',
    notes: 'Very professional. Prefers phone calls between 10 AM and 12 PM.',
    createdAt: '2026-08-17T11:00:00Z',
    updatedAt: '2026-08-17T11:00:00Z'
  },
  {
    id: 'hr2',
    name: 'Priya HR',
    companyId: 'c2',
    designation: 'Campus Relations Manager',
    phone: '+919876543211',
    email: 'priya.hr@abctech.io',
    linkedin: 'https://linkedin.com/in/priya-hr-abctech',
    location: 'Chennai',
    preferredContactMethod: 'WhatsApp',
    notes: 'Highly active on WhatsApp. Prefers quick text updates.',
    createdAt: '2026-08-20T10:00:00Z',
    updatedAt: '2026-08-20T10:00:00Z'
  },
  {
    id: 'hr3',
    name: 'Rahul HR',
    companyId: 'c3',
    designation: 'HR Lead',
    phone: '+919876543212',
    email: 'rahul.hr@xyzsolutions.com',
    linkedin: 'https://linkedin.com/in/rahul-hr-xyz',
    location: 'Mumbai',
    preferredContactMethod: 'Phone',
    notes: 'Often busy, call multiple times if necessary or leave voice notes.',
    createdAt: '2026-08-15T14:00:00Z',
    updatedAt: '2026-08-15T14:00:00Z'
  },
  {
    id: 'hr4',
    name: 'Siddharth HR',
    companyId: 'c4',
    designation: 'Lead Campus Recruiter',
    phone: '+919876543213',
    email: 'siddharth.hr@techcorp.net',
    linkedin: 'https://linkedin.com/in/siddharth-hr-techcorp',
    location: 'Hyderabad',
    preferredContactMethod: 'Email',
    notes: 'Prefers formal email correspondence. Quick to schedule events.',
    createdAt: '2026-08-10T09:00:00Z',
    updatedAt: '2026-08-12T16:00:00Z'
  },
  {
    id: 'hr5',
    name: 'Neha HR',
    companyId: 'c5',
    designation: 'HR Recruiter',
    phone: '+919876543214',
    email: 'neha.hr@globalsolutions.com',
    linkedin: 'https://linkedin.com/in/neha-hr-global',
    location: 'Pune',
    preferredContactMethod: 'LinkedIn',
    notes: 'Responds best to LinkedIn messaging.',
    createdAt: '2026-08-15T16:00:00Z',
    updatedAt: '2026-08-15T16:00:00Z'
  }
];

export const SEED_INTERACTIONS: Interaction[] = [
  {
    id: 'i1',
    hrId: 'hr1',
    companyId: 'c1',
    interactionDate: '2026-08-17',
    interactionTime: '11:15',
    interactionType: 'Phone Call',
    notes: 'Spoke with the HR regarding placement opportunities. HR asked me to call again on 27-08-2026.',
    hrResponse: 'Asked to Call Later',
    importantPoints: 'Company open to 20+ internships; requires Java/React skills; need to call on 27th August.',
    nextAction: 'Call HR regarding placement discussion',
    nextFollowUpDate: '2026-08-27',
    nextFollowUpTime: '10:00',
    priority: 'High',
    createdAt: '2026-08-17T11:20:00Z'
  },
  {
    id: 'i2',
    hrId: 'hr2',
    companyId: 'c2',
    interactionDate: '2026-08-20',
    interactionTime: '14:30',
    interactionType: 'WhatsApp',
    notes: 'Discussed online programming tests. Sent them our draft placement calendar. HR replied she would review and let us know by 23rd August.',
    hrResponse: 'Interested',
    importantPoints: 'Test duration: 90 mins; Platform: HackerEarth; Need review by 23-08-2026.',
    nextAction: 'Follow up with Priya HR on test platform and schedule date.',
    nextFollowUpDate: '2026-08-23', // Today
    nextFollowUpTime: '11:00',
    priority: 'High',
    createdAt: '2026-08-20T14:40:00Z'
  },
  {
    id: 'i3',
    hrId: 'hr3',
    companyId: 'c3',
    interactionDate: '2026-08-15',
    interactionTime: '10:30',
    interactionType: 'Phone Call',
    notes: 'Spoke with Rahul HR. Pitch sent for campus drive. He asked to call back on 20th August to discuss student details and eligibility criteria.',
    hrResponse: 'Asked to Call Later',
    importantPoints: 'Needs eligibility cutoff: 65% aggregate; branches allowed: CSE, IT, ECE.',
    nextAction: 'Call Rahul HR to discuss criteria list and resume counts.',
    nextFollowUpDate: '2026-08-20', // Overdue as of Aug 23
    nextFollowUpTime: '12:00',
    priority: 'Medium',
    createdAt: '2026-08-15T10:45:00Z'
  },
  {
    id: 'i4',
    hrId: 'hr4',
    companyId: 'c4',
    interactionDate: '2026-08-10',
    interactionTime: '16:00',
    interactionType: 'Meeting',
    notes: 'In-person meeting at their corporate office. Confirmed drive for 15th October. Requested placement registration database by 12th August.',
    hrResponse: 'Successful',
    importantPoints: 'Database deadline: 12-08-2026; CTC offered: 8 LPA; JD received.',
    nextAction: 'Send placement database spreadsheet to Siddharth HR',
    nextFollowUpDate: '2026-08-12',
    nextFollowUpTime: '15:00',
    priority: 'High',
    createdAt: '2026-08-10T16:30:00Z'
  }
];

export const SEED_FOLLOW_UPS: FollowUp[] = [
  {
    id: 'f1',
    hrId: 'hr1',
    interactionId: 'i1',
    title: 'Call HR regarding placement discussion',
    description: 'Contact Omathi HR today regarding the placement discussion.',
    dueDate: '2026-08-27',
    dueTime: '10:00',
    status: 'Pending',
    priority: 'High',
    reminderEnabled: true,
    createdAt: '2026-08-17T11:20:00Z',
    updatedAt: '2026-08-17T11:20:00Z'
  },
  {
    id: 'f2',
    hrId: 'hr2',
    interactionId: 'i2',
    title: 'Priya HR - ABC Technologies Follow-up',
    description: 'WhatsApp Priya HR regarding test platform review and scheduling dates.',
    dueDate: '2026-08-23', // Today
    dueTime: '11:00',
    status: 'Due Today',
    priority: 'High',
    reminderEnabled: true,
    createdAt: '2026-08-20T14:40:00Z',
    updatedAt: '2026-08-23T09:00:00Z' // updated to due today by engine
  },
  {
    id: 'f3',
    hrId: 'hr3',
    interactionId: 'i3',
    title: 'Rahul HR - XYZ Solutions follow-up',
    description: 'Call Rahul HR to discuss eligibility criteria list and resume counts.',
    dueDate: '2026-08-20', // Overdue as of Aug 23
    dueTime: '12:00',
    status: 'Overdue',
    priority: 'Medium',
    reminderEnabled: true,
    createdAt: '2026-08-15T10:45:00Z',
    updatedAt: '2026-08-23T09:00:00Z' // updated to overdue by engine
  },
  {
    id: 'f4',
    hrId: 'hr4',
    interactionId: 'i4',
    title: 'Send placement database',
    description: 'Send placement database spreadsheet to Siddharth HR.',
    dueDate: '2026-08-12',
    dueTime: '15:00',
    status: 'Completed',
    priority: 'High',
    reminderEnabled: true,
    completedAt: '2026-08-12T14:45:00Z',
    createdAt: '2026-08-10T16:30:00Z',
    updatedAt: '2026-08-12T14:45:00Z'
  }
];
