const getEnv = require('../config/env');
const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');
const ServiceRequest = require('../models/ServiceRequest');
const { ROLES, PRIORITIES, STATUSES } = require('./constants');

const SEED_USERS = [
  {
    name: 'Elena Vance',
    email: 'admin@servicedesk.local',
    password: 'Password123!',
    role: ROLES.ADMIN,
    isActive: true,
  },
  {
    name: 'Marcus Chen',
    email: 'marcus@servicedesk.local',
    password: 'Password123!',
    role: ROLES.EMPLOYEE,
    isActive: true,
  },
  {
    name: 'Priya Nair',
    email: 'priya@servicedesk.local',
    password: 'Password123!',
    role: ROLES.EMPLOYEE,
    isActive: true,
  },
  {
    name: 'Daniel Brooks',
    email: 'daniel@servicedesk.local',
    password: 'Password123!',
    role: ROLES.EMPLOYEE,
    isActive: true,
  },
  {
    name: 'Hannah Park',
    email: 'hannah@servicedesk.local',
    password: 'Password123!',
    role: ROLES.EMPLOYEE,
    isActive: false,
  },
];

const seedDatabase = async () => {
  const env = getEnv();
  await connectDB(env.MONGO_URI);

  const usersByEmail = {};

  for (const userData of SEED_USERS) {
    let existing = await User.findOne({ email: userData.email });
    if (!existing) {
      existing = await User.create(userData);
      // eslint-disable-next-line no-console
      console.log(`Created user: ${userData.email} (${userData.role})`);
    } else {
      // eslint-disable-next-line no-console
      console.log(`User already exists: ${userData.email}`);
    }
    usersByEmail[userData.email] = existing;
  }

  const existingRequestCount = await ServiceRequest.countDocuments();
  if (existingRequestCount === 0) {
    const admin = usersByEmail['admin@servicedesk.local'];
    const marcus = usersByEmail['marcus@servicedesk.local'];
    const priya = usersByEmail['priya@servicedesk.local'];
    const daniel = usersByEmail['daniel@servicedesk.local'];

    const sampleRequests = [
      {
        title: 'VPN access not connecting on macOS Sequoia',
        description:
          'User reports that the corporate WireGuard VPN client fails to complete the handshake after upgrading macOS. Re-importing the profile did not resolve the timeout.',
        priority: PRIORITIES.HIGH,
        status: STATUSES.IN_PROGRESS,
        assignedTo: marcus._id,
        createdBy: admin._id,
      },
      {
        title: 'Provision laptop for new Finance analyst',
        description:
          'Prepare a standard corporate laptop with encrypted disk, Office suite, ERP client, and MFA token before onboarding next Monday morning.',
        priority: PRIORITIES.MEDIUM,
        status: STATUSES.PENDING,
        assignedTo: priya._id,
        createdBy: admin._id,
      },
      {
        title: 'Replace flickering monitor in Room 3B',
        description:
          'The secondary 27-inch conference room display intermittently turns black when HDMI cables are connected from Windows laptops.',
        priority: PRIORITIES.LOW,
        status: STATUSES.PENDING,
        assignedTo: null,
        createdBy: admin._id,
      },
      {
        title: 'Quarterly database backup restoration drill',
        description:
          'Restore the latest staging snapshot to an isolated sandbox instance, verify checksum integrity, and document total recovery time.',
        priority: PRIORITIES.HIGH,
        status: STATUSES.PENDING,
        assignedTo: marcus._id,
        createdBy: admin._id,
      },
      {
        title: 'SSO SAML certificate renewal',
        description:
          'Rotate the expiring identity provider signing certificate in staging and production before the renewal deadline to avoid login interruptions.',
        priority: PRIORITIES.HIGH,
        status: STATUSES.COMPLETED,
        assignedTo: priya._id,
        createdBy: admin._id,
      },
      {
        title: 'Reset locked CRM account for sales rep',
        description:
          'Regional account manager locked out after five failed MFA attempts. Verify identity with team lead and reset MFA device binding.',
        priority: PRIORITIES.MEDIUM,
        status: STATUSES.COMPLETED,
        assignedTo: daniel._id,
        createdBy: admin._id,
      },
      {
        title: 'Upgrade office Wi-Fi firmware on Floor 4',
        description:
          'Schedule after-hours firmware rollout across all four access points on Floor 4 and confirm roaming stability.',
        priority: PRIORITIES.MEDIUM,
        status: STATUSES.IN_PROGRESS,
        assignedTo: daniel._id,
        createdBy: admin._id,
      },
      {
        title: 'Decommission legacy reporting printer',
        description:
          'Remove the old network printer queue from print server and recycle hardware asset following asset disposal checklist.',
        priority: PRIORITIES.LOW,
        status: STATUSES.CANCELLED,
        assignedTo: priya._id,
        createdBy: admin._id,
      },
      {
        title: 'Grant read-only analytics access to Ops lead',
        description:
          'Add the operations team lead to the read-only BI viewer security group and verify dashboard permissions after sync.',
        priority: PRIORITIES.LOW,
        status: STATUSES.PENDING,
        assignedTo: daniel._id,
        createdBy: admin._id,
      },
      {
        title: 'Investigate slow ERP invoice export timeouts',
        description:
          'Finance reports that exporting monthly invoice batches larger than 500 records hangs and returns a 504 gateway timeout.',
        priority: PRIORITIES.HIGH,
        status: STATUSES.PENDING,
        assignedTo: null,
        createdBy: admin._id,
      },
    ];

    await ServiceRequest.insertMany(sampleRequests);
    // eslint-disable-next-line no-console
    console.log(`Seeded ${sampleRequests.length} sample service requests`);
  } else {
    // eslint-disable-next-line no-console
    console.log(`Skipped seeding requests (${existingRequestCount} already exist)`);
  }

  await disconnectDB();
  // eslint-disable-next-line no-console
  console.log('Seed complete.');
};

seedDatabase().catch(async (err) => {
  // eslint-disable-next-line no-console
  console.error('Seed failed:', err.message);
  await disconnectDB().catch(() => {});
  process.exit(1);
});
