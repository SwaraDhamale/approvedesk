import 'dotenv/config';
import { connectDB, disconnectDB } from './config/db.js';
import { User } from './models/User.js';
import { Request } from './models/Request.js';
import { syncRequestCounter } from './models/Counter.js';

function daysAgo(days, hourOffset = 10) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hourOffset, 30, 0, 0);
  return date;
}

async function seed() {
  await connectDB();

  console.log('Clearing existing Users and Requests collections...');
  await Promise.all([User.deleteMany({}), Request.deleteMany({})]);

  const managerPassword = await User.hashPassword('Manager@123');
  const employeePassword = await User.hashPassword('Employee@123');

  const users = await User.insertMany([
    {
      name: 'Swarlaxmi Dhamale',
      email: 'swarlaxmi.dhamale@approvedesk.io',
      passwordHash: managerPassword,
      role: 'manager',
      department: 'Operations',
      jobTitle: 'Operations Manager',
    },
    {
      name: 'Vikram Desai',
      email: 'vikram.desai@approvedesk.io',
      passwordHash: managerPassword,
      role: 'manager',
      department: 'Finance',
      jobTitle: 'Finance Manager',
    },
    {
      name: 'Rohan Kulkarni',
      email: 'rohan.kulkarni@approvedesk.io',
      passwordHash: employeePassword,
      role: 'employee',
      department: 'Operations',
      jobTitle: 'Operations Associate',
    },
    {
      name: 'Priya Nair',
      email: 'priya.nair@approvedesk.io',
      passwordHash: employeePassword,
      role: 'employee',
      department: 'Marketing',
      jobTitle: 'Marketing Executive',
    },
    {
      name: 'Arjun Mehta',
      email: 'arjun.mehta@approvedesk.io',
      passwordHash: employeePassword,
      role: 'employee',
      department: 'Engineering',
      jobTitle: 'Software Engineer',
    },
  ]);

  const [swarlaxmi, vikram, rohan, priya, arjun] = users;

  const rawRequests = [
    {
      requestNumber: 'APR-1001',
      title: 'Office supplies & stationery restock',
      category: 'Office Supplies',
      description:
        'Quarterly restock of A4 printer paper, whiteboard markers, sticky notes, folders, and desk organizers for the Pune office floor.',
      amount: 5000,
      priority: 'medium',
      status: 'pending',
      submittedBy: rohan,
      submittedAt: daysAgo(1, 9),
    },
    {
      requestNumber: 'APR-1002',
      title: 'Figma Organization annual seat renewal',
      category: 'Software & SaaS',
      description:
        'Renewal for 3 design collaboration seats used by the product and marketing teams for wireframing and campaign assets.',
      amount: 42000,
      priority: 'high',
      status: 'pending',
      submittedBy: priya,
      submittedAt: daysAgo(2, 11),
    },
    {
      requestNumber: 'APR-1003',
      title: 'Client onboarding travel — Bengaluru',
      category: 'Travel & Expenses',
      description:
        'Round-trip economy flights and one-night business hotel stay for the Q4 onboarding workshop with Sahyadri Logistics.',
      amount: 18500,
      priority: 'high',
      status: 'pending',
      submittedBy: arjun,
      submittedAt: daysAgo(2, 14),
    },
    {
      requestNumber: 'APR-1004',
      title: 'Ergonomic monitor arm & docking station',
      category: 'Hardware & Equipment',
      description:
        'Requesting a dual-monitor arm and USB-C dock to resolve workstation ergonomics issues and improve desk setup.',
      amount: 12400,
      priority: 'medium',
      status: 'pending',
      submittedBy: arjun,
      submittedAt: daysAgo(3, 15),
    },
    {
      requestNumber: 'APR-1005',
      title: 'LinkedIn product launch campaign budget',
      category: 'Marketing',
      description:
        'Sponsored content campaign targeting operations heads and finance leads across India ahead of the v2.0 release.',
      amount: 35000,
      priority: 'high',
      status: 'approved',
      submittedBy: priya,
      reviewedBy: swarlaxmi,
      managerComment: 'Approved for Q4 launch calendar. Please share weekly CPL metrics with Finance.',
      submittedAt: daysAgo(12, 10),
      reviewedAt: daysAgo(11, 16),
    },
    {
      requestNumber: 'APR-1006',
      title: 'Cloud staging environment upgrade',
      category: 'Software & SaaS',
      description:
        'Temporary upgrade of MongoDB Atlas staging cluster and Redis instance for pre-release load testing.',
      amount: 14800,
      priority: 'high',
      status: 'approved',
      submittedBy: arjun,
      reviewedBy: vikram,
      managerComment: 'Approved. Please downscale back to M10 tier after load testing concludes.',
      submittedAt: daysAgo(16, 12),
      reviewedAt: daysAgo(15, 11),
    },
    {
      requestNumber: 'APR-1007',
      title: 'Printer toner cartridges & binding sheets',
      category: 'Office Supplies',
      description:
        'Replacement black and color toner cartridges for the 3rd floor multifunction laser printer ahead of board pack printing.',
      amount: 6800,
      priority: 'medium',
      status: 'approved',
      submittedBy: rohan,
      reviewedBy: swarlaxmi,
      managerComment: 'Approved. Please use the registered vendor portal for GST invoicing.',
      submittedAt: daysAgo(21, 9),
      reviewedAt: daysAgo(20, 14),
    },
    {
      requestNumber: 'APR-1008',
      title: 'Executive conference pass — SaaS Summit',
      category: 'Training & Events',
      description:
        'Two-day industry summit ticket covering enterprise procurement automation and SaaS analytics sessions in Mumbai.',
      amount: 24000,
      priority: 'low',
      status: 'rejected',
      submittedBy: priya,
      reviewedBy: vikram,
      managerComment:
        'Deferred for this quarter as the L&D training budget is already fully allocated. Please resubmit for Q1.',
      submittedAt: daysAgo(27, 13),
      reviewedAt: daysAgo(25, 17),
    },
    {
      requestNumber: 'APR-1009',
      title: 'Work-from-home chair reimbursement',
      category: 'Hardware & Equipment',
      description:
        'Ergonomic mesh chair purchase for hybrid remote work days. Vendor quote attached via internal drive.',
      amount: 9500,
      priority: 'low',
      status: 'approved',
      submittedBy: rohan,
      reviewedBy: swarlaxmi,
      managerComment: 'Approved within the standard ₹10,000 employee workspace policy limit.',
      submittedAt: daysAgo(35, 11),
      reviewedAt: daysAgo(33, 15),
    },
    {
      requestNumber: 'APR-1010',
      title: 'Late-night cab vouchers for release week',
      category: 'Travel & Expenses',
      description:
        'Cab reimbursement estimate for 4 engineering team members working post-9 PM during the payment migration release.',
      amount: 4200,
      priority: 'medium',
      status: 'approved',
      submittedBy: arjun,
      reviewedBy: swarlaxmi,
      managerComment: 'Approved. Submit itemized ride receipts to Payroll by month-end.',
      submittedAt: daysAgo(44, 18),
      reviewedAt: daysAgo(43, 10),
    },
    {
      requestNumber: 'APR-1011',
      title: 'Express courier for signed vendor contracts',
      category: 'Operations',
      description:
        'Priority insured courier dispatch for original executed NDA and SLA paperwork sent to the Hyderabad branch.',
      amount: 1450,
      priority: 'high',
      status: 'approved',
      submittedBy: rohan,
      reviewedBy: vikram,
      managerComment: 'Approved for same-day pickup.',
      submittedAt: daysAgo(58, 10),
      reviewedAt: daysAgo(58, 12),
    },
    {
      requestNumber: 'APR-1012',
      title: 'Third-party analytics dashboard add-on',
      category: 'Software & SaaS',
      description:
        'Annual subscription for an external BI connector before evaluating our internal reporting module.',
      amount: 68000,
      priority: 'low',
      status: 'rejected',
      submittedBy: rohan,
      reviewedBy: vikram,
      managerComment:
        'Rejected due to overlap with existing Metabase deployment. Coordinate with Engineering before procuring new BI tools.',
      submittedAt: daysAgo(72, 14),
      reviewedAt: daysAgo(70, 16),
    },
    {
      requestNumber: 'APR-1013',
      title: 'Remote permission: Vendor payment schedule change',
      category: 'Operations',
      description:
        'Non-monetary approval request to shift recurring office cleaning invoice settlement from net-15 to net-30 terms.',
      amount: null,
      priority: 'medium',
      status: 'approved',
      submittedBy: rohan,
      reviewedBy: vikram,
      managerComment: 'Approved. Vendor has confirmed acceptance of net-30 billing terms.',
      submittedAt: daysAgo(88, 11),
      reviewedAt: daysAgo(86, 15),
    },
    {
      requestNumber: 'APR-1014',
      title: 'Team design sprint workshop catering',
      category: 'Training & Events',
      description:
        'Working lunch and coffee service for 14 participants attending the full-day product roadmap sprint.',
      amount: 7600,
      priority: 'medium',
      status: 'rejected',
      submittedBy: priya,
      reviewedBy: swarlaxmi,
      managerComment:
        'Please revise the vendor quote to fit the ₹450 per head internal workshop catering guideline and resubmit.',
      submittedAt: daysAgo(105, 9),
      reviewedAt: daysAgo(104, 13),
    },
  ];

  const requestDocs = rawRequests.map((item) => {
    const history = [
      {
        action: 'submitted',
        actor: item.submittedBy._id,
        actorName: item.submittedBy.name,
        actorRole: item.submittedBy.role,
        comment: 'Request submitted for manager review.',
        timestamp: item.submittedAt,
      },
    ];

    if (item.status !== 'pending' && item.reviewedBy) {
      history.push({
        action: item.status,
        actor: item.reviewedBy._id,
        actorName: item.reviewedBy.name,
        actorRole: item.reviewedBy.role,
        comment: item.managerComment,
        timestamp: item.reviewedAt,
      });
    }

    return {
      requestNumber: item.requestNumber,
      title: item.title,
      category: item.category,
      description: item.description,
      amount: item.amount,
      currency: 'INR',
      priority: item.priority,
      status: item.status,
      submittedBy: item.submittedBy._id,
      reviewedBy: item.reviewedBy ? item.reviewedBy._id : null,
      managerComment: item.managerComment || '',
      reviewedAt: item.reviewedAt || null,
      history,
      createdAt: item.submittedAt,
      updatedAt: item.reviewedAt || item.submittedAt,
    };
  });

  await Request.insertMany(requestDocs);
  await syncRequestCounter(1014);

  console.log(`Seeded ${users.length} users and ${requestDocs.length} requests successfully.`);
  console.log('\nDemo Accounts:');
  console.log('  Manager  : swarlaxmi.dhamale@approvedesk.io / Manager@123');
  console.log('  Manager  : vikram.desai@approvedesk.io      / Manager@123');
  console.log('  Employee : rohan.kulkarni@approvedesk.io    / Employee@123');
  console.log('  Employee : priya.nair@approvedesk.io        / Employee@123');
  console.log('  Employee : arjun.mehta@approvedesk.io       / Employee@123');

  await disconnectDB();
}

seed().catch(async (err) => {
  console.error('Seed failed:', err);
  await disconnectDB();
  process.exit(1);
});
